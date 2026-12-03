import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Building2, Plus, Edit2, Trash2, Eye, ShieldAlert, X, ExternalLink, Network } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import RiskBadge from '../components/RiskBadge.jsx';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal / Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    employees: 1,
    website: '',
    ipAddress: ''
  });
  const [formError, setFormError] = useState(null);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get('/api/companies');
      setCompanies(response.data);
    } catch (err) {
      setError('Could not connect to backend server. Ensure backend node is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleOpenAdd = () => {
    setModalMode('add');
    setSelectedCompanyId(null);
    setFormData({ name: '', industry: '', employees: 1, website: '', ipAddress: '' });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (company) => {
    setModalMode('edit');
    setSelectedCompanyId(company._id);
    setFormData({
      name: company.name,
      industry: company.industry,
      employees: company.employees,
      website: company.website || '',
      ipAddress: company.ipAddress
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'employees' ? parseInt(value) || 1 : value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    // Basic Validation
    if (!formData.name.trim()) return setFormError('Enterprise name is required.');
    if (!formData.industry.trim()) return setFormError('Industry category is required.');
    if (!formData.ipAddress.trim()) return setFormError('Target scan IP address is required.');

    // Simple IP address regex check
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    if (!ipRegex.test(formData.ipAddress)) {
      return setFormError('Please enter a valid IPv4 address (e.g. 192.168.1.1).');
    }

    try {
      if (modalMode === 'add') {
        await axios.post('/api/companies', formData);
      } else {
        await axios.put(`/api/companies/${selectedCompanyId}`, formData);
      }
      setIsModalOpen(false);
      setLoading(true);
      fetchCompanies();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Server error occurred saving enterprise profile.');
    }
  };

  const handleDelete = async (companyId) => {
    if (!window.confirm('WARNING: Deleting this company will permanently remove all associated assets, checklists, and network scans. Continue?')) {
      return;
    }

    try {
      await axios.delete(`/api/companies/${companyId}`);
      setLoading(true);
      fetchCompanies();
    } catch (err) {
      alert('Failed to delete enterprise record.');
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner message="Auditing operational registry..." />;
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Enterprise Registry</h2>
          <p className="text-slate-400 mt-1">Register and manage small enterprise node scopes and network targets.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 active:scale-95 transition text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Enterprise</span>
        </button>
      </div>

      {/* Main Companies Table Grid */}
      <div className="glass-card rounded-3xl overflow-hidden border border-slate-800/80">
        {companies.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/30 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Company Name</th>
                  <th className="px-6 py-4">Industry Sector</th>
                  <th className="px-6 py-4">Employees</th>
                  <th className="px-6 py-4">IP Scope</th>
                  <th className="px-6 py-4">Risk Rating</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {companies.map((company) => (
                  <tr key={company._id} className="hover:bg-slate-900/20 transition-colors">
                    {/* Name & Web link */}
                    <td className="px-6 py-4 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        <span>{company.name}</span>
                        {company.website && (
                          <a 
                            href={company.website.startsWith('http') ? company.website : `https://${company.website}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-slate-500 hover:text-slate-300 transition"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    
                    {/* Industry */}
                    <td className="px-6 py-4 text-slate-300">{company.industry}</td>
                    
                    {/* Employees count */}
                    <td className="px-6 py-4 text-slate-400">{company.employees}</td>
                    
                    {/* IP scope */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-slate-300">
                        <Network className="w-3.5 h-3.5 text-slate-500" />
                        <span>{company.ipAddress}</span>
                      </div>
                    </td>
                    
                    {/* Risk Badge */}
                    <td className="px-6 py-4">
                      <RiskBadge category={company.riskCategory} score={company.riskScore} />
                    </td>
                    
                    {/* Actions Panel */}
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link
                        to={`/companies/${company._id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition"
                        title="View Profiles & Audits"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>
                      <button
                        onClick={() => handleOpenEdit(company)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-blue-600/20 hover:text-blue-400 text-slate-400 rounded-lg text-xs font-medium transition"
                        title="Edit profile details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(company._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-rose-600/20 hover:text-rose-400 text-slate-400 rounded-lg text-xs font-medium transition"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
            <Building2 className="w-12 h-12 text-slate-700" />
            <p className="text-sm">No enterprises registered in system database.</p>
            <button 
              onClick={handleOpenAdd}
              className="text-xs font-bold text-blue-500 hover:underline hover:text-blue-400 mt-1"
            >
              Register a company to initiate scanning
            </button>
          </div>
        )}
      </div>

      {/* CRUD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-850 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {modalMode === 'add' ? 'Register Enterprise Scope' : 'Update Enterprise Scope'}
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
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Company Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Enterprise Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Acme Corporation"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Industry */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Industry</label>
                  <input
                    type="text"
                    name="industry"
                    value={formData.industry}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="E-Commerce, Finance"
                  />
                </div>
                {/* Employees */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Employees</label>
                  <input
                    type="number"
                    name="employees"
                    min="1"
                    value={formData.employees}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              {/* Website */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Website Link (Optional)</label>
                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="www.acme.com"
                />
              </div>

              {/* IP Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">IP Scan Scope</label>
                <input
                  type="text"
                  name="ipAddress"
                  value={formData.ipAddress}
                  onChange={handleFormChange}
                  className="w-full px-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                  placeholder="e.g. 127.0.0.1 or 192.168.1.5"
                />
                <p className="text-[10px] text-slate-500 leading-normal">
                  IP targets outside local/private subnets will execute simulated high-fidelity scans to secure target domains.
                </p>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-850 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg shadow-md shadow-blue-600/10 transition"
                >
                  {modalMode === 'add' ? 'Register' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
