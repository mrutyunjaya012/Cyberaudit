import Company from '../models/Company.js';
import Asset from '../models/Asset.js';
import Checklist from '../models/Checklist.js';
import Scan from '../models/Scan.js';
import { calculateRiskScore } from '../utils/riskCalculator.js';

// Get all companies
export const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    
    // Enrich companies with their latest risk categories/scores
    const enrichedCompanies = await Promise.all(
      companies.map(async (company) => {
        const checklist = await Checklist.findOne({ company: company._id });
        const latestScan = await Scan.findOne({ company: company._id }).sort({ createdAt: -1 });
        const risk = calculateRiskScore(checklist, latestScan);
        return {
          ...company.toObject(),
          riskScore: risk.score,
          riskCategory: risk.category
        };
      })
    );

    res.json(enrichedCompanies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get a single company with related records
export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const assets = await Asset.find({ company: company._id });
    const checklist = await Checklist.findOne({ company: company._id });
    const scans = await Scan.find({ company: company._id }).sort({ createdAt: -1 });
    const latestScan = scans[0] || null;

    const risk = calculateRiskScore(checklist, latestScan);

    res.json({
      company,
      assets,
      checklist,
      scans,
      latestScan,
      riskInfo: risk
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new company
export const createCompany = async (req, res) => {
  const { name, industry, employees, website, ipAddress } = req.body;
  try {
    const company = new Company({
      name,
      industry,
      employees,
      website,
      ipAddress
    });

    const savedCompany = await company.save();
    
    // Auto-create a blank checklist for the company to initialize risk calculations
    const blankChecklist = new Checklist({
      company: savedCompany._id
    });
    await blankChecklist.save();

    res.status(201).json(savedCompany);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update a company
export const updateCompany = async (req, res) => {
  const { name, industry, employees, website, ipAddress } = req.body;
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    company.name = name || company.name;
    company.industry = industry || company.industry;
    company.employees = employees || company.employees;
    company.website = website !== undefined ? website : company.website;
    company.ipAddress = ipAddress || company.ipAddress;

    const updatedCompany = await company.save();
    res.json(updatedCompany);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a company and all cascade references
export const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Cascade delete associated assets, checklists, scans
    await Asset.deleteMany({ company: company._id });
    await Checklist.deleteMany({ company: company._id });
    await Scan.deleteMany({ company: company._id });
    
    await Company.findByIdAndDelete(req.params.id);

    res.json({ message: 'Company and all associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Fetch Dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const totalCompanies = await Company.countDocuments();
    
    const checklists = await Checklist.find();
    const companies = await Company.find();
    
    let totalRiskScoreSum = 0;
    let countedAudits = 0;
    const recentAudits = [];

    for (const comp of companies) {
      const checklist = checklists.find(c => c.company.toString() === comp._id.toString());
      const latestScan = await Scan.findOne({ company: comp._id }).sort({ createdAt: -1 });
      
      const risk = calculateRiskScore(checklist, latestScan);
      
      totalRiskScoreSum += risk.score;
      countedAudits++;

      recentAudits.push({
        _id: comp._id,
        name: comp.name,
        industry: comp.industry,
        ipAddress: comp.ipAddress,
        riskScore: risk.score,
        riskCategory: risk.category,
        lastScanDate: latestScan ? latestScan.createdAt : null
      });
    }

    const averageRiskScore = countedAudits > 0 ? Math.round(totalRiskScoreSum / countedAudits) : 100;

    // Sort recent audits by date of creation or last scan, select top 5
    recentAudits.sort((a, b) => {
      const dateA = a.lastScanDate ? new Date(a.lastScanDate) : new Date(0);
      const dateB = b.lastScanDate ? new Date(b.lastScanDate) : new Date(0);
      return dateB - dateA;
    });

    res.json({
      totalCompanies,
      totalAudits: countedAudits, // Count audits by companies analyzed
      averageRiskScore,
      recentAudits: recentAudits.slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
