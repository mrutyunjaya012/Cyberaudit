import Asset from '../models/Asset.js';

// Get all assets for a company
export const getAssetsByCompany = async (req, res) => {
  try {
    const assets = await Asset.find({ company: req.params.companyId });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new asset
export const createAsset = async (req, res) => {
  const { companyId, assetType, assetName, quantity } = req.body;
  try {
    const asset = new Asset({
      company: companyId,
      assetType,
      assetName,
      quantity
    });

    const savedAsset = await asset.save();
    res.status(201).json(savedAsset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update an asset
export const updateAsset = async (req, res) => {
  const { assetType, assetName, quantity } = req.body;
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    asset.assetType = assetType || asset.assetType;
    asset.assetName = assetName || asset.assetName;
    asset.quantity = quantity !== undefined ? quantity : asset.quantity;

    const updatedAsset = await asset.save();
    res.json(updatedAsset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete an asset
export const deleteAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    await Asset.findByIdAndDelete(req.params.id);
    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
