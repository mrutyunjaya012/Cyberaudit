export function calculateRiskScore(checklist, scan) {
  let score = 100;
  
  // 1. Checklist deductions
  let checklistDeductions = 0;
  const checklistQuestions = [
    'firewallEnabled',
    'antivirusInstalled',
    'automaticUpdatesEnabled',
    'strongPasswordPolicy',
    'multiFactorAuthentication',
    'backupAvailable',
    'diskEncryptionEnabled',
    'employeeSecurityAwarenessTraining'
  ];

  if (checklist) {
    checklistQuestions.forEach((field) => {
      if (checklist[field] === false) {
        checklistDeductions += 5; // -5 points for each missing control
      }
    });
  } else {
    
    checklistDeductions = 40; 
  }
  
  score -= checklistDeductions;

  // 2. Scan findings deductions
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  if (scan && scan.openPorts) {
    scan.openPorts.forEach((portInfo) => {
      if (portInfo.severity === 'High') highCount++;
      else if (portInfo.severity === 'Medium') mediumCount++;
      else if (portInfo.severity === 'Low') lowCount++;
    });
  }

  // Cap deductions to avoid negative overflow and balance the weight
  const highDeduction = Math.min(highCount * 15, 30);
  const mediumDeduction = Math.min(mediumCount * 8, 24);
  const lowDeduction = Math.min(lowCount * 2, 6);

  score -= (highDeduction + mediumDeduction + lowDeduction);

  // Keep score within [0, 100]
  score = Math.max(0, Math.min(100, score));

  // Determine Risk Category
  let category = 'Low';
  if (score >= 85) {
    category = 'Low';
  } else if (score >= 65) {
    category = 'Medium';
  } else if (score >= 45) {
    category = 'High';
  } else {
    category = 'Critical';
  }

  return {
    score,
    category,
    deductions: {
      checklist: checklistDeductions,
      highPorts: highDeduction,
      mediumPorts: mediumDeduction,
      lowPorts: lowDeduction
    },
    counts: {
      high: highCount,
      medium: mediumCount,
      low: lowCount
    }
  };
}

export function generateRecommendations(checklist, scan) {
  const recommendations = [];

  // Checklist items recommendations
  if (checklist) {
    if (!checklist.firewallEnabled) {
      recommendations.push({
        title: 'Enable Network Firewall',
        description: 'Configure and enable a hardware or software firewall to block unauthorized inbound connections.',
        priority: 'High'
      });
    }
    if (!checklist.antivirusInstalled) {
      recommendations.push({
        title: 'Install Endpoint Antivirus/EDR',
        description: 'Deploy a reliable endpoint security solution across all company workstations and servers.',
        priority: 'High'
      });
    }
    if (!checklist.automaticUpdatesEnabled) {
      recommendations.push({
        title: 'Enable Automatic Security Updates',
        description: 'Ensure operating systems and software update automatically to patch critical vulnerabilities.',
        priority: 'Medium'
      });
    }
    if (!checklist.strongPasswordPolicy) {
      recommendations.push({
        title: 'Enforce Strong Password Policy',
        description: 'Require passwords to be at least 12 characters, including complex character groups, and prohibit recycling.',
        priority: 'Medium'
      });
    }
    if (!checklist.multiFactorAuthentication) {
      recommendations.push({
        title: 'Enforce Multi-Factor Authentication (MFA)',
        description: 'Implement MFA for email, VPN access, and all SaaS or administrative portal logins.',
        priority: 'High'
      });
    }
    if (!checklist.backupAvailable) {
      recommendations.push({
        title: 'Configure Automated Offsite Backups',
        description: 'Establish daily encrypted backups stored in an offline/immutable or cloud repository.',
        priority: 'High'
      });
    }
    if (!checklist.diskEncryptionEnabled) {
      recommendations.push({
        title: 'Enable Full Disk Encryption',
        description: 'Enforce BitLocker (Windows) or FileVault (macOS) on all portable computers/laptops.',
        priority: 'Medium'
      });
    }
    if (!checklist.employeeSecurityAwarenessTraining) {
      recommendations.push({
        title: 'Conduct Security Awareness Training',
        description: 'Train employees regularly to recognize social engineering, phishing, and bad downloads.',
        priority: 'Low'
      });
    }
  } else {
    recommendations.push({
      title: 'Complete Security Checklist',
      description: 'Fill out the enterprise security posture checklist to evaluate operational controls.',
      priority: 'High'
    });
  }

  // Scan findings recommendations
  if (scan && scan.openPorts) {
    scan.openPorts.forEach((portInfo) => {
      if (portInfo.port === 23) {
        recommendations.push({
          title: 'Disable Telnet Port 23',
          description: 'Telnet transmits data in plaintext. Disable port 23 immediately and shift to SSH (Port 22).',
          priority: 'High'
        });
      }
      if (portInfo.port === 21) {
        recommendations.push({
          title: 'Disable FTP Port 21',
          description: 'FTP is unencrypted. Disable port 21 and use SFTP (SSH File Transfer Protocol) or HTTPS instead.',
          priority: 'High'
        });
      }
      if (portInfo.port === 22 && portInfo.service === 'ssh') {
        recommendations.push({
          title: 'Secure SSH Port 22 Access',
          description: 'Ensure SSH uses key-based authentication only, disables root login, and is limited to trusted source IPs.',
          priority: 'Medium'
        });
      }
      if (portInfo.port === 80) {
        recommendations.push({
          title: 'Enforce HTTPS (Port 443)',
          description: 'Upgrade HTTP services to HTTPS and redirect all traffic to encrypt data in transit.',
          priority: 'Medium'
        });
      }
      // General recommendation for other ports
      if (portInfo.severity === 'Medium' && portInfo.port !== 22) {
        recommendations.push({
          title: `Inspect Port ${portInfo.port} (${portInfo.service})`,
          description: `An open port ${portInfo.port} was found running '${portInfo.service}'. Verify if this service is required and restrict its access.`,
          priority: 'Medium'
        });
      }
    });
  }

  return recommendations;
}
