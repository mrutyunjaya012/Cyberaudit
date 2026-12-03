import PDFDocument from 'pdfkit';

export function generateAuditReportPDF(data, stream) {
  const { company, assets, checklist, scan, riskInfo, recommendations } = data;
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Pipe to response/writable stream
  doc.pipe(stream);

  // Define color palette
  const primaryColor = '#1e293b';   // Dark blue gray
  const secondaryColor = '#0f172a'; // Deep slate
  const accentColor = '#3b82f6';    // Indigo blue
  const textDark = '#334155';       // Charcoal
  
  // Risk colors
  const riskColors = {
    'Low': '#10b981',      // Green
    'Medium': '#f59e0b',   // Amber
    'High': '#f97316',     // Orange
    'Critical': '#ef4444'  // Red
  };

  const riskColor = riskColors[riskInfo.category] || textDark;

  // --- HEADER SECTION ---
  doc.rect(0, 0, 595.28, 120).fill(primaryColor);
  
  doc.fillColor('#ffffff')
     .fontSize(22)
     .font('Helvetica-Bold')
     .text('CYBERSECURITY AUDIT REPORT', 50, 40)
     .fontSize(11)
     .font('Helvetica')
     .text('Small & Medium Enterprise Risk Assessment', 50, 68);

  doc.fillColor('#94a3b8')
     .fontSize(9)
     .text(`Generated on: ${new Date().toLocaleDateString()}`, 400, 70, { align: 'right', width: 145 });

  // Move down after header banner
  doc.y = 150;

  // --- COMPANY INFORMATION ---
  doc.fillColor(secondaryColor).fontSize(14).font('Helvetica-Bold').text('1. Enterprise Profile', 50, doc.y);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  const leftColX = 50;
  const rightColX = 300;
  const rowHeight = 18;

  doc.fillColor(textDark).fontSize(10).font('Helvetica');
  doc.text(`Company Name: ${company.name}`, leftColX, doc.y);
  doc.text(`IP Address: ${company.ipAddress}`, rightColX, doc.y);
  doc.y += rowHeight;

  doc.text(`Industry Sector: ${company.industry}`, leftColX, doc.y);
  doc.text(`Website: ${company.website || 'N/A'}`, rightColX, doc.y);
  doc.y += rowHeight;

  doc.text(`Employee Count: ${company.employees}`, leftColX, doc.y);
  doc.y += 30;

  // --- RISK ASSESSMENT OVERVIEW ---
  doc.fillColor(secondaryColor).fontSize(14).font('Helvetica-Bold').text('2. Security Posture & Risk Score', 50, doc.y);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  // Draw Risk Gauge Box
  const boxY = doc.y;
  doc.rect(50, boxY, 495, 60).fill('#f8fafc');
  
  doc.fillColor(textDark).fontSize(10).font('Helvetica-Bold').text('Security Score:', 70, boxY + 23);
  doc.fillColor(riskColor).fontSize(24).font('Helvetica-Bold').text(`${riskInfo.score}/100`, 160, boxY + 15);

  doc.fillColor(textDark).fontSize(10).font('Helvetica-Bold').text('Risk Level:', 300, boxY + 23);
  doc.fillColor(riskColor).fontSize(18).font('Helvetica-Bold').text(riskInfo.category.toUpperCase(), 370, boxY + 18);
  
  doc.y = boxY + 80;

  // --- ASSETS INVENTORY ---
  doc.fillColor(secondaryColor).fontSize(14).font('Helvetica-Bold').text('3. Enterprise Assets Inventory', 50, doc.y);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  if (!assets || assets.length === 0) {
    doc.fillColor(textDark).fontSize(10).font('Helvetica-Oblique').text('No assets logged for this company.', 50, doc.y);
    doc.y += 20;
  } else {
    // Draw table header
    doc.fillColor(secondaryColor).fontSize(10).font('Helvetica-Bold');
    doc.text('Asset Type', 60, doc.y);
    doc.text('Asset Name', 220, doc.y);
    doc.text('Qty', 480, doc.y);
    doc.strokeColor('#cbd5e1').lineWidth(1).moveTo(50, doc.y + 12).lineTo(545, doc.y + 12).stroke();
    doc.y += 18;

    doc.font('Helvetica').fillColor(textDark);
    assets.forEach((asset) => {
      // Check page overflow
      if (doc.y > 730) {
        doc.addPage();
        doc.y = 50;
      }
      doc.text(asset.assetType, 60, doc.y);
      doc.text(asset.assetName, 220, doc.y);
      doc.text(asset.quantity.toString(), 480, doc.y);
      doc.y += rowHeight;
    });
    doc.y += 15;
  }

  // --- CHECKLIST SUMMARY ---
  if (doc.y > 600) {
    doc.addPage();
    doc.y = 50;
  }

  doc.fillColor(secondaryColor).fontSize(14).font('Helvetica-Bold').text('4. Operational Security Checklist', 50, doc.y);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  const checklistFields = [
    { label: 'Firewall Enabled', key: 'firewallEnabled' },
    { label: 'Antivirus Installed', key: 'antivirusInstalled' },
    { label: 'Automatic Updates Enabled', key: 'automaticUpdatesEnabled' },
    { label: 'Strong Password Policy', key: 'strongPasswordPolicy' },
    { label: 'Multi-Factor Authentication (MFA)', key: 'multiFactorAuthentication' },
    { label: 'Data Backup Configured', key: 'backupAvailable' },
    { label: 'Full Disk Encryption Enabled', key: 'diskEncryptionEnabled' },
    { label: 'Employee Security Awareness Training', key: 'employeeSecurityAwarenessTraining' }
  ];

  doc.fontSize(10);
  checklistFields.forEach((item) => {
    if (doc.y > 730) {
      doc.addPage();
      doc.y = 50;
    }
    const val = checklist && checklist[item.key] ? 'YES' : 'NO';
    const valColor = val === 'YES' ? '#10b981' : '#ef4444';

    doc.fillColor(textDark).font('Helvetica').text(item.label, 60, doc.y);
    doc.fillColor(valColor).font('Helvetica-Bold').text(val, 480, doc.y, { align: 'right', width: 50 });
    doc.y += rowHeight;
  });
  doc.y += 15;

  // --- NMAP NETWORK FINDINGS ---
  if (doc.y > 550) {
    doc.addPage();
    doc.y = 50;
  }

  doc.fillColor(secondaryColor).fontSize(14).font('Helvetica-Bold').text('5. Active Network Vulnerability Scan', 50, doc.y);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  if (!scan || scan.hostStatus === 'down') {
    doc.fillColor(textDark).fontSize(10).font('Helvetica-Oblique').text('No active scan results or target host down.', 50, doc.y);
    doc.y += 20;
  } else {
    doc.fillColor(textDark).fontSize(10).font('Helvetica');
    doc.text(`Detected Operating System: ${scan.os || 'Unknown'}`, 60, doc.y);
    doc.text(`Host Status: ${scan.hostStatus.toUpperCase()}`, 300, doc.y);
    doc.y += 25;

    if (!scan.openPorts || scan.openPorts.length === 0) {
      doc.fillColor('#10b981').font('Helvetica-Bold').text('No open ports found or service scanner detected zero exposures.', 60, doc.y);
      doc.y += 20;
    } else {
      // Draw Ports Table
      doc.fillColor(secondaryColor).fontSize(10).font('Helvetica-Bold');
      doc.text('Port', 60, doc.y);
      doc.text('Protocol', 130, doc.y);
      doc.text('Service', 220, doc.y);
      doc.text('Severity', 420, doc.y);
      doc.strokeColor('#cbd5e1').lineWidth(1).moveTo(50, doc.y + 12).lineTo(545, doc.y + 12).stroke();
      doc.y += 18;

      doc.font('Helvetica');
      scan.openPorts.forEach((portInfo) => {
        if (doc.y > 730) {
          doc.addPage();
          doc.y = 50;
        }
        
        let pColor = textDark;
        if (portInfo.severity === 'High') pColor = '#ef4444';
        else if (portInfo.severity === 'Medium') pColor = '#f59e0b';
        else if (portInfo.severity === 'Low') pColor = '#3b82f6';

        doc.fillColor(textDark).text(portInfo.port.toString(), 60, doc.y);
        doc.text(portInfo.protocol.toUpperCase(), 130, doc.y);
        doc.text(portInfo.service, 220, doc.y);
        
        doc.fillColor(pColor).font('Helvetica-Bold').text(portInfo.severity, 420, doc.y);
        doc.font('Helvetica').fillColor(textDark);
        doc.y += rowHeight;
      });
      doc.y += 15;
    }
  }

  // --- RECOMMENDATIONS & REMEDIATION PLAN ---
  if (doc.y > 550) {
    doc.addPage();
    doc.y = 50;
  }

  doc.fillColor(secondaryColor).fontSize(14).font('Helvetica-Bold').text('6. Recommended Remediation Plan', 50, doc.y);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y + 5).lineTo(545, doc.y + 5).stroke();
  doc.y += 15;

  if (!recommendations || recommendations.length === 0) {
    doc.fillColor('#10b981').fontSize(10).font('Helvetica').text('Compliance levels are high! No critical recommendations triggered.', 50, doc.y);
    doc.y += 20;
  } else {
    recommendations.forEach((rec, idx) => {
      if (doc.y > 700) {
        doc.addPage();
        doc.y = 50;
      }
      
      let pColor = '#3b82f6';
      if (rec.priority === 'High') pColor = '#ef4444';
      else if (rec.priority === 'Medium') pColor = '#f59e0b';

      doc.fillColor(pColor).fontSize(10).font('Helvetica-Bold').text(`[${rec.priority}] ${rec.title}`, 60, doc.y);
      doc.fillColor(textDark).font('Helvetica').fontSize(9).text(rec.description, 75, doc.y + 12, { width: 450 });
      doc.y += 30;
    });
  }

  // Page numbering footer
  const pages = doc._bufferedPages;
  for (let i = 0; i < pages.length; i++) {
    doc.switchToPage(i);
    doc.fillColor('#94a3b8')
       .fontSize(8)
       .text(`Page ${i + 1} of ${pages.length}`, 50, 780, { align: 'center', width: 495 });
  }

  // End and finalize the PDF
  doc.end();
}
