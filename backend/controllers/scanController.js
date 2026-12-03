import Company from '../models/Company.js';
import Asset from '../models/Asset.js';
import Checklist from '../models/Checklist.js';
import Scan from '../models/Scan.js';
import { executeNmapScan, parseNmapXml, isValidIP } from '../utils/nmapRunner.js';
import { calculateRiskScore, generateRecommendations } from '../utils/riskCalculator.js';
import { generateAuditReportPDF } from '../utils/pdfGenerator.js';

// Trigger Live Scan
export const runScan = async (req, res) => {
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_NETWORK_SCANNING !== 'true') {
    return res.status(503).json({ message: 'Network scanning is disabled on this deployment.' });
  }

  const { companyId } = req.body;

  try {
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const ipAddress = company.ipAddress;
    if (!isValidIP(ipAddress)) {
      return res.status(400).json({ message: `Invalid IP Address configuration for scanning: "${ipAddress}". Please set a valid IPv4 address.` });
    }

    // Run Nmap Scan (will simulate if Nmap is absent/fails)
    const { xmlData } = await executeNmapScan(ipAddress);
    const parsedData = await parseNmapXml(xmlData);

    const scan = new Scan({
      company: company._id,
      hostStatus: parsedData.hostStatus,
      os: parsedData.os,
      openPorts: parsedData.openPorts,
      rawXml: xmlData
    });

    const savedScan = await scan.save();
    res.status(201).json(savedScan);
  } catch (error) {
    res.status(500).json({ message: `Scan Execution failed: ${error.message}` });
  }
};

// Get all scans for a company
export const getScansByCompany = async (req, res) => {
  try {
    const scans = await Scan.find({ company: req.params.companyId }).sort({ createdAt: -1 });
    res.json(scans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Generate Audit PDF Report
export const downloadAuditReport = async (req, res) => {
  const { companyId } = req.params;

  try {
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const assets = await Asset.find({ company: company._id });
    const checklist = await Checklist.findOne({ company: company._id });
    const scans = await Scan.find({ company: company._id }).sort({ createdAt: -1 });
    const latestScan = scans[0] || null;

    const riskInfo = calculateRiskScore(checklist, latestScan);
    const recommendations = generateRecommendations(checklist, latestScan);

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Audit_Report_${company.name.replace(/\s+/g, '_')}.pdf"`);

    const docData = {
      company,
      assets,
      checklist,
      scan: latestScan,
      riskInfo,
      recommendations
    };

    generateAuditReportPDF(docData, res);
  } catch (error) {
    console.error('Report Generation Error:', error);
    res.status(500).json({ message: `Failed to compile PDF: ${error.message}` });
  }
};
