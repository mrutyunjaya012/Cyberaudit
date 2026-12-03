import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, FileDown, ShieldAlert, Award, ClipboardCheck, 
  Terminal, ShieldAlert as HazardIcon, Printer, Check, X
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import RiskBadge from '../components/RiskBadge.jsx';

export default function Report() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadError, setDownloadError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const response = await axios.get(`/api/companies/${id}`);
        setData(response.data);
      } catch (err) {
        setError('Failed to fetch cybersecurity report metrics.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [id]);

  if (loading) return <LoadingSpinner message="Compiling executive report telemetry..." />;
  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-3xl flex items-center gap-4">
        <ShieldAlert className="w-6 h-6" />
        <span>{error}</span>
      </div>
    );
  }

  const { company, assets, checklist, latestScan, riskInfo } = data;

  const handleDownload = async () => {
    setDownloadError('');
    setDownloading(true);
    try {
      const response = await axios.get(`/api/scans/report/${id}`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${company.name.replace(/[^a-z0-9-_]/gi, '_')}-audit-report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (downloadFailure) {
      setDownloadError(downloadFailure.response?.data?.message || 'Unable to download the PDF report.');
    } finally {
      setDownloading(false);
    }
  };

  // Recommendations calculated directly
  const recommendationsList = [];
  if (checklist) {
    if (!checklist.firewallEnabled) recommendationsList.push({ title: 'Enable Network Firewall', desc: 'Mandatory network entry protection configuration.', level: 'High' });
    if (!checklist.antivirusInstalled) recommendationsList.push({ title: 'Deploy Endpoint Antivirus', desc: 'Secure host workstations and prevent executable infections.', level: 'High' });
    if (!checklist.multiFactorAuthentication) recommendationsList.push({ title: 'Enforce MFA', desc: 'Adds layers of verification above simple user passwords.', level: 'High' });
    if (!checklist.backupAvailable) recommendationsList.push({ title: 'Configure Cloud Backups', desc: 'Encrypt backups daily to safeguard against ransomware attacks.', level: 'High' });
    if (!checklist.automaticUpdatesEnabled) recommendationsList.push({ title: 'Enable Auto Patching', desc: 'Apply firmware and security releases instantly.', level: 'Medium' });
    if (!checklist.strongPasswordPolicy) recommendationsList.push({ title: 'Enforce Complex Passwords', desc: 'Prohibit short passwords or standard word matching.', level: 'Medium' });
    if (!checklist.diskEncryptionEnabled) recommendationsList.push({ title: 'Enable Disk Encryption', desc: 'Encrypt laptops to defend local folders when physical devices go missing.', level: 'Medium' });
    if (!checklist.employeeSecurityAwarenessTraining) recommendationsList.push({ title: 'Train Employees', desc: 'Conduct phishing testing exercises to train users on vectors.', level: 'Low' });
  }
  if (latestScan?.openPorts) {
    latestScan.openPorts.forEach(portInfo => {
      if (portInfo.port === 23) recommendationsList.push({ title: 'Disable Telnet Port 23', desc: 'Unencrypted communication. Move remote configuration to SSH.', level: 'High' });
      if (portInfo.port === 21) recommendationsList.push({ title: 'Disable FTP Port 21', desc: 'Plaintext transfers. Transition local data uploads to SFTP.', level: 'High' });
    });
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Page Header */}
      <div>
        <Link 
          to={`/companies/${id}`} 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-xs font-semibold uppercase tracking-wider mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to enterprise profile</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Cybersecurity Assessment Audit</h2>
            <p className="text-slate-400 text-xs mt-0.5">Comprehensive audit evaluation report summary for {company?.name}</p>
          </div>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/25 transition disabled:cursor-wait disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloading ? 'Preparing report…' : 'Download PDF Report'}</span>
          </button>
        </div>
        {downloadError && <p role="alert" className="mt-3 text-xs text-rose-400">{downloadError}</p>}
      </div>

      {/* Main Grid: Info + Risk summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Core Metadata preview */}
        <div className="md:col-span-2 glass-card p-6 rounded-3xl space-y-4">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">Enterprise Summary</h4>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-500">Name</span>
              <p className="font-semibold text-slate-200 mt-0.5">{company.name}</p>
            </div>
            <div>
              <span className="text-slate-500">Industry</span>
              <p className="font-semibold text-slate-200 mt-0.5">{company.industry}</p>
            </div>
            <div>
              <span className="text-slate-500">Target IP Scope</span>
              <p className="font-mono text-slate-200 mt-0.5">{company.ipAddress}</p>
            </div>
            <div>
              <span className="text-slate-500">Employee Scale</span>
              <p className="font-semibold text-slate-200 mt-0.5">{company.employees} staff</p>
            </div>
          </div>
        </div>

        {/* Security Gauge summary */}
        <div className="glass-card p-6 rounded-3xl flex flex-col justify-between items-center text-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Risk Level</span>
          <div className="my-3">
            <RiskBadge category={riskInfo.category} />
            <h3 className="text-3xl font-extrabold text-white mt-2">{riskInfo.score}/100</h3>
          </div>
          <span className="text-[10px] text-slate-500">Evaluated on {new Date().toLocaleDateString()}</span>
        </div>

      </div>

      {/* Checklist, Scans, & Recommendations Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Checklist matrix */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-450 border-b border-slate-850 pb-2">Administrative Controls Matrix</h4>
          
          <div className="divide-y divide-slate-850">
            {checklist ? (
              [
                { label: 'Network Boundary Firewall', val: checklist.firewallEnabled },
                { label: 'Endpoint Antivirus Protection', val: checklist.antivirusInstalled },
                { label: 'System Automatic Updates', val: checklist.automaticUpdatesEnabled },
                { label: 'Security Password Policy', val: checklist.strongPasswordPolicy },
                { label: 'Multi Factor Authentication (MFA)', val: checklist.multiFactorAuthentication },
                { label: 'Encrypted Offline Data Backups', val: checklist.backupAvailable },
                { label: 'Workstation Disk Encryption', val: checklist.diskEncryptionEnabled },
                { label: 'Staff Awareness Education', val: checklist.employeeSecurityAwarenessTraining }
              ].map((item) => (
                <div key={item.label} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="text-slate-350">{item.label}</span>
                  <span className={`flex items-center gap-1 font-bold ${item.val ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {item.val ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    <span>{item.val ? 'Active' : 'Missing'}</span>
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic py-4">No checklist metrics compiled yet.</p>
            )}
          </div>
        </div>

        {/* Network Open Ports */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-455 border-b border-slate-850 pb-2">Exposed Port Telemetry</h4>
          
          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {latestScan && latestScan.openPorts && latestScan.openPorts.length > 0 ? (
              latestScan.openPorts.map((portInfo) => (
                <div key={portInfo.port} className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <div className="font-mono font-bold text-white">Port {portInfo.port}/{portInfo.protocol.toUpperCase()}</div>
                    <div className="text-slate-400 text-[10px]">Service: {portInfo.service}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    portInfo.severity === 'High' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' :
                    portInfo.severity === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25' :
                    'bg-blue-500/10 text-blue-400 border border-blue-500/25'
                  }`}>
                    {portInfo.severity} Risk
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-500 italic text-xs">
                {latestScan ? 'Clean record. Zero exposed ports detected.' : 'No port scans executed on scope target IP.'}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Recommendations details */}
      <div className="glass-card p-6 rounded-3xl space-y-4">
        <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">Actionable Remediation Roadmap</h4>
        
        <div className="space-y-3">
          {recommendationsList.length > 0 ? (
            recommendationsList.map((rec) => (
              <div 
                key={rec.title}
                className={`p-4 border rounded-2xl flex items-start gap-3.5 text-xs ${
                  rec.level === 'High' ? 'bg-rose-500/[0.02] border-rose-500/10' :
                  rec.level === 'Medium' ? 'bg-amber-500/[0.02] border-amber-500/10' :
                  'bg-blue-500/[0.02] border-blue-500/10'
                }`}
              >
                <HazardIcon className={`w-5 h-5 shrink-0 mt-0.5 ${
                  rec.level === 'High' ? 'text-rose-500' :
                  rec.level === 'Medium' ? 'text-amber-500' :
                  'text-blue-500'
                }`} />
                <div className="space-y-1">
                  <h5 className="font-bold text-slate-200">{rec.title} ({rec.level} Priority)</h5>
                  <p className="text-slate-400 leading-normal">{rec.desc}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 italic text-center py-6">Compliance checks passing. Secure operational benchmarks reached.</p>
          )}
        </div>
      </div>
    </div>
  );
}
