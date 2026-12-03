import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  assetType: {
    type: String,
    required: true,
    enum: ['Desktop PC', 'Laptop', 'Router', 'Switch', 'Printer', 'Server', 'WiFi Access Point', 'Other'],
    default: 'Other'
  },
  assetName: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
}, {
  timestamps: true
});

const Asset = mongoose.model('Asset', assetSchema);
export default Asset;
