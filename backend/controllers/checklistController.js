import Checklist from '../models/Checklist.js';

// Get checklist for a company
export const getChecklistByCompany = async (req, res) => {
  try {
    let checklist = await Checklist.findOne({ company: req.params.companyId });
    if (!checklist) {
      // Fallback: create if missing
      checklist = new Checklist({ company: req.params.companyId });
      await checklist.save();
    }
    res.json(checklist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update checklist for a company
export const updateChecklist = async (req, res) => {
  const {
    firewallEnabled,
    antivirusInstalled,
    automaticUpdatesEnabled,
    strongPasswordPolicy,
    multiFactorAuthentication,
    backupAvailable,
    diskEncryptionEnabled,
    employeeSecurityAwarenessTraining
  } = req.body;

  try {
    let checklist = await Checklist.findOne({ company: req.params.companyId });
    if (!checklist) {
      checklist = new Checklist({ company: req.params.companyId });
    }

    checklist.firewallEnabled = firewallEnabled !== undefined ? firewallEnabled : checklist.firewallEnabled;
    checklist.antivirusInstalled = antivirusInstalled !== undefined ? antivirusInstalled : checklist.antivirusInstalled;
    checklist.automaticUpdatesEnabled = automaticUpdatesEnabled !== undefined ? automaticUpdatesEnabled : checklist.automaticUpdatesEnabled;
    checklist.strongPasswordPolicy = strongPasswordPolicy !== undefined ? strongPasswordPolicy : checklist.strongPasswordPolicy;
    checklist.multiFactorAuthentication = multiFactorAuthentication !== undefined ? multiFactorAuthentication : checklist.multiFactorAuthentication;
    checklist.backupAvailable = backupAvailable !== undefined ? backupAvailable : checklist.backupAvailable;
    checklist.diskEncryptionEnabled = diskEncryptionEnabled !== undefined ? diskEncryptionEnabled : checklist.diskEncryptionEnabled;
    checklist.employeeSecurityAwarenessTraining = employeeSecurityAwarenessTraining !== undefined ? employeeSecurityAwarenessTraining : checklist.employeeSecurityAwarenessTraining;

    const savedChecklist = await checklist.save();
    res.json(savedChecklist);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
