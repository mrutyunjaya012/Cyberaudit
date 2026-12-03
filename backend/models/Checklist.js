import mongoose from 'mongoose';

const checklistSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    unique: true
  },
  firewallEnabled: { type: Boolean, default: false },
  antivirusInstalled: { type: Boolean, default: false },
  automaticUpdatesEnabled: { type: Boolean, default: false },
  strongPasswordPolicy: { type: Boolean, default: false },
  multiFactorAuthentication: { type: Boolean, default: false },
  backupAvailable: { type: Boolean, default: false },
  diskEncryptionEnabled: { type: Boolean, default: false },
  employeeSecurityAwarenessTraining: { type: Boolean, default: false }
}, {
  timestamps: true
});

const Checklist = mongoose.model('Checklist', checklistSchema);
export default Checklist;
