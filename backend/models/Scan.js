import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  hostStatus: {
    type: String,
    required: true,
    default: 'down'
  },
  os: {
    type: String,
    default: 'Unknown'
  },
  openPorts: [{
    port: { type: Number, required: true },
    protocol: { type: String, default: 'tcp' },
    state: { type: String, default: 'open' },
    service: { type: String, default: 'unknown' },
    severity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }
  }],
  rawXml: {
    type: String
  }
}, {
  timestamps: true
});

const Scan = mongoose.model('Scan', scanSchema);
export default Scan;
