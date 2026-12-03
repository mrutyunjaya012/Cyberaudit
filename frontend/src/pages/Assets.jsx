import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, Laptop, ShieldAlert, Plus, Edit2, Trash2, X, HardDrive
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Assets() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // CRUD Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [formData, setFormData] = useState({
    assetType: 'Desktop PC',
    assetName: '',
    quantity: 1
  });
  const [formError, setFormError] = useState(null);

  const assetTypes = [
    'Desktop PC', 'Laptop', 'Router', 'Switch', 'Printer', 'Server', 
    'WiFi Access Point', 'Other'
  ];

  const fetchData = async () => {
    try {
      const companyRes = await axios.get(`/api/companies/${id}`);
      setCompany(companyRes.data.company);

      const assetsRes = await axios.get(`/api/assets/company/${id}`);
      setAssets(assetsRes.data);
    } catch (err) {
      setError('Failed to fetch assets information.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedAssetId(null);
    setFormData({ assetType: 'Desktop PC', assetName: '', quantity: 1 });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (asset) => {
    setModalMode('edit');
    setSelectedAssetId(asset._id);
    setFormData({
      assetType: asset.assetType,
      assetName: asset.assetName,
      quantity: asset.quantity
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.assetName.trim()) {
      return setFormError('Asset Name is required.');
    }

    try {
      if (modalMode === 'add') {
        await axios.post('/api/assets', {
          companyId: id,
          ...formData
        });
      } else {
        await axios.put(`/api/assets/${selectedAssetId}`, formData);
      }
      setIsModalOpen(false);
      setLoading(true);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Server error occurred saving asset.');
    }
  };

  const handleDelete = async (assetId) => {
    if (!window.confirm('Delete this asset from registry?')) return;

    try {
      await axios.delete(`/api/assets/${assetId}`);
      setLoading(true);
      fetchData();
    } catch (err) {
      alert('Failed to delete asset.');
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner message="Auditing enterprise physical assets..." />;
  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-3xl flex items-center gap-4">
        <ShieldAlert className="w-6 h-6" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Navigation Header */}
      <div>
        <Link 
          to={`/companies/${id}`} 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-xs font-semibold uppercase tracking-wider mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to enterprise profiles</span>
        </Link>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-500">
              <Laptop className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">IT Asset Inventory</h2>
              <p className="text-slate-400 text-xs mt-0.5">Asset registers for {company?.name}</p>
            </div>
          </div>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/10 active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add IT Asset</span>
          </button>
        </div>
      </div>

      {/* Assets Grid & CRUD Panel */}
      <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
        {assets.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/30 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Asset Type</th>
                  <th className="px-6 py-4">Asset Identification</th>
                  <th className="px-6 py-4">Quantity Registered</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {assets.map((asset) => (
                  <tr key={asset._id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-800/80 border border-slate-700/50 rounded-lg text-xs">
                        🛡️ {asset.assetType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-white font-medium">{asset.assetName}</td>
                    <td className="px-6 py-4 text-slate-400">{asset.quantity}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(asset)}
                        className="p-2 bg-slate-850 hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 rounded-lg transition"
                        title="Edit asset details"
                      >
                        <Edit2 className="w-4.5 h-4.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(asset._id)}
                        className="p-2 bg-slate-850 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 rounded-lg transition"
                        title="Delete asset record"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
            <HardDrive className="w-12 h-12 text-slate-700" />
            <p className="text-sm">No hardware or IT inventory registered for scanning in profile scope.</p>
            <button 
              onClick={handleOpenAdd}
              className="text-xs font-bold text-blue-500 hover:underline hover:text-blue-400"
            >
              Add first asset to log profile
            </button>
          </div>
        )}
      </div>

      {/* CRUD MODAL FOR ASSET */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-850 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-350">
                {modalMode === 'add' ? 'Log New IT Asset' : 'Edit Asset details'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Asset Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Asset Class</label>
                <select
                  name="assetType"
                  value={formData.assetType}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                >
                  {assetTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Asset Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Asset Identification</label>
                <input
                  type="text"
                  name="assetName"
                  value={formData.assetName}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="e.g. Cisco ISR 4300, HP ProLiant DL360"
                />
              </div>

              {/* Quantity */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  value={formData.quantity}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-850 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-805 hover:bg-slate-800 text-slate-400 text-xs font-semibold rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
