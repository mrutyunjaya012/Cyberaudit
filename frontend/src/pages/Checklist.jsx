import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ShieldAlert, ShieldCheck, Save } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function Checklist() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [checklistData, setChecklistData] = useState({
    firewallEnabled: false,
    antivirusInstalled: false,
    automaticUpdatesEnabled: false,
    strongPasswordPolicy: false,
    multiFactorAuthentication: false,
    backupAvailable: false,
    diskEncryptionEnabled: false,
    employeeSecurityAwarenessTraining: false
  });

  const checklistItems = [
    { key: 'firewallEnabled', label: 'Network Firewall Enabled', desc: 'Is there a network or host-based firewall configured to block unsolicited inbound connections?' },
    { key: 'antivirusInstalled', label: 'Endpoint Antivirus Installed', desc: 'Are all employee workstations and core server hosts running updated antivirus or endpoint detection software?' },
    { key: 'automaticUpdatesEnabled', label: 'Automatic Patch Updates Enabled', desc: 'Are operating systems and critical software scheduled to install security updates automatically?' },
    { key: 'strongPasswordPolicy', label: 'Strong Password Enforcement', desc: 'Are passwords forced to meet complexity benchmarks (12+ characters, symbols, numbers) and checked for leaks?' },
    { key: 'multiFactorAuthentication', label: 'Multi Factor Authentication (MFA)', desc: 'Is MFA enforced globally for user logins, email portals, VPN access, and server consoles?' },
    { key: 'backupAvailable', label: 'Encrypted Offline Backup Plan', desc: 'Are business-critical files and databases backed up daily to an offsite cloud or offline network vault?' },
    { key: 'diskEncryptionEnabled', label: 'Full Disk Encryption Enabled', desc: 'Are all corporate laptop hard drives encrypted (BitLocker, FileVault) to secure data in case of loss or theft?' },
    { key: 'employeeSecurityAwarenessTraining', label: 'Employee Awareness Training', desc: 'Do staff members undergo recurrent security training addressing email phishing and social engineering?' }
  ];

  useEffect(() => {
    const fetchChecklist = async () => {
      try {
        const companyRes = await axios.get(`/api/companies/${id}`);
        setCompany(companyRes.data.company);

        const checklistRes = await axios.get(`/api/checklists/company/${id}`);
        if (checklistRes.data) {
          setChecklistData({
            firewallEnabled: checklistRes.data.firewallEnabled,
            antivirusInstalled: checklistRes.data.antivirusInstalled,
            automaticUpdatesEnabled: checklistRes.data.automaticUpdatesEnabled,
            strongPasswordPolicy: checklistRes.data.strongPasswordPolicy,
            multiFactorAuthentication: checklistRes.data.multiFactorAuthentication,
            backupAvailable: checklistRes.data.backupAvailable,
            diskEncryptionEnabled: checklistRes.data.diskEncryptionEnabled,
            employeeSecurityAwarenessTraining: checklistRes.data.employeeSecurityAwarenessTraining
          });
        }
      } catch (err) {
        setError('Failed to fetch security checklist settings.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChecklist();
  }, [id]);

  const handleToggle = (key) => {
    setChecklistData((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`/api/checklists/company/${id}`, checklistData);
      navigate(`/companies/${id}`);
    } catch (err) {
      alert('Failed to save checklist state.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Querying enterprise operational security policy..." />;
  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-3xl flex items-center gap-4">
        <ShieldAlert className="w-6 h-6" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header link */}
      <div>
        <Link 
          to={`/companies/${id}`} 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-xs font-semibold uppercase tracking-wider mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to enterprise profile</span>
        </Link>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Enterprise Operational Audit</h2>
        <p className="text-slate-400 text-xs mt-0.5">Define policy and administrative compliance for {company?.name}</p>
      </div>

      {/* Checklist options */}
      <div className="space-y-4">
        {checklistItems.map((item) => (
          <div 
            key={item.key} 
            onClick={() => handleToggle(item.key)}
            className={`glass-card p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-4 select-none ${
              checklistData[item.key] 
                ? 'border-emerald-500/30 bg-emerald-500/[0.02] hover:border-emerald-500/40' 
                : 'border-slate-800/80 hover:border-slate-700/80'
            }`}
          >
            {/* Toggle State Box */}
            <div className="mt-1">
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                checklistData[item.key]
                  ? 'bg-emerald-500 border-emerald-400 text-white'
                  : 'bg-slate-950 border-slate-700 text-transparent hover:border-slate-500'
              }`}>
                {checklistData[item.key] && (
                  <svg className="w-4 h-4 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>

            {/* Info details */}
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-white text-sm tracking-tight">{item.label}</h4>
                {checklistData[item.key] ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">PASSED</span>
                ) : (
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-850 px-2 py-0.5 rounded border border-slate-800">FAILED / OMITTED</span>
                )}
              </div>
              <p className="text-slate-400 text-xs leading-normal">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Save Action */}
      <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-850">
        <Link
          to={`/companies/${id}`}
          className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold rounded-lg transition"
        >
          Cancel
        </Link>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:bg-emerald-800 text-white text-xs font-bold rounded-lg transition shadow-lg shadow-emerald-600/10"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving compliance matrix...' : 'Save Audit Compliance'}</span>
        </button>
      </div>
    </div>
  );
}
