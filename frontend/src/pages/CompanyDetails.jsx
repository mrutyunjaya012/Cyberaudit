import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Building2, ArrowLeft, ShieldAlert, CheckCircle2, XCircle, 
  Terminal, ShieldCheck, ClipboardCheck, PackagePlus, FileDown, 
  AlertTriangle, RefreshCw
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import RiskBadge from '../components/RiskBadge.jsx';

export default function CompanyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);

  const fetchDetails = async () => {
    try {
      const response = await axios.get(`/api/companies/${id}`);
      setData(response.data);
    } catch (err) {
      setError('Failed to fetch enterprise details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleRunScan = async () => {
    setScanning(true);
    try {
      await axios.post('/api/scans/run', { companyId: id });
      await fetchDetails();
      navigate(`/companies/${id}/scan`);
    } catch (err) {
      alert(err.response?.data?.message || 'Error occurred during network scanning.');
    } finally {
      setScanning(false);
    }
  };

  if (loading) return <LoadingSpinner message="Querying enterprise profile & security nodes..." />;
  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-3xl flex items-center gap-4">
        <ShieldAlert className="w-6 h-6" />
        <span>{error}</span>
      </div>
    );
  }

  const { company, assets, checklist, latestScan, riskInfo } = data;

  // Checklist counts
  const totalQuestions = 8;
  let passedChecks = 0;
  if (checklist) {
    const fields = [
      'firewallEnabled', 'antivirusInstalled', 'automaticUpdatesEnabled', 
      'strongPasswordPolicy', 'multiFactorAuthentication', 'backupAvailable', 
      'diskEncryptionEnabled', 'employeeSecurityAwarenessTraining'
    ];
    fields.forEach(f => { if (checklist[f]) passedChecks++; });
  }

  return (
    <div className="space-y-8">
      {/* Back to Enterprises navigation link */}
      <div>
        <Link 
          to="/companies" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-xs font-semibold uppercase tracking-wider mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Enterprises</span>
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-blue-500/10 rounded-2xl border border-blue-500/20">
              <Building2 className="w-8 h-8 text-blue-500" />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">{company.name}</h2>
              <div className="flex items-center gap-3 text-sm text-slate-400 mt-1">
                <span>{company.industry}</span>
                <span>•</span>
                <span className="font-mono text-xs">{company.ipAddress}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/companies/${company._id}/report`}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 hover:text-white text-xs font-bold rounded-lg border border-slate-700 transition"
            >
              <FileDown className="w-4 h-4" />
              <span>Security Report</span>
            </Link>
            <button
              onClick={handleRunScan}
              disabled={scanning}
              className={`flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 active:scale-95 text-white text-xs font-bold rounded-lg shadow-md shadow-blue-600/15 transition ${
                scanning ? 'cursor-not-allowed' : ''
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
              <span>{scanning ? 'Running Network Scan...' : 'Run Scan'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Info + Risk Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Company Core details Card */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-base font-bold text-white uppercase tracking-wider text-slate-400">Enterprise Metadata</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 text-sm">
            <div className="py-2.5 border-b border-slate-800 flex justify-between">
              <span className="text-slate-400">Company Name</span>
              <span className="font-semibold text-white">{company.name}</span>
            </div>
            <div className="py-2.5 border-b border-slate-800 flex justify-between">
              <span className="text-slate-400">Network IP Address</span>
              <span className="font-mono text-white">{company.ipAddress}</span>
            </div>
            <div className="py-2.5 border-b border-slate-800 flex justify-between">
              <span className="text-slate-400">Industry Category</span>
              <span className="font-semibold text-white">{company.industry}</span>
            </div>
            <div className="py-2.5 border-b border-slate-800 flex justify-between">
              <span className="text-slate-400">Enterprise Domain</span>
              <span className="font-semibold text-white text-blue-400 hover:underline">
                {company.website ? (
                  <a href={company.website.startsWith('http') ? company.website : `https://${company.website}`} target="_blank" rel="noopener noreferrer">
                    {company.website}
                  </a>
                ) : 'N/A'}
              </span>
            </div>
            <div className="py-2.5 border-b border-slate-800 flex justify-between">
              <span className="text-slate-400">Employee Scale</span>
              <span className="font-semibold text-white">{company.employees} Personnel</span>
            </div>
          </div>

          <div className="pt-2 text-slate-500 text-xs">
            Registered on {new Date(company.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Risk Gauge box */}
        <div className="glass-card p-6 rounded-3xl flex flex-col items-center justify-between text-center relative overflow-hidden">
          <div className="w-full flex items-center justify-between border-b border-slate-850 pb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Calculated Risk Index</span>
            <RiskBadge category={riskInfo.category} />
          </div>

          <div className="my-6 space-y-2">
            <div className="text-5xl font-extrabold text-white">{riskInfo.score}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Score out of 100</div>
          </div>

          <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden mb-4">
            <div 
              className={`h-full transition-all duration-500 ${
                riskInfo.category === 'Low' ? 'bg-emerald-500' :
                riskInfo.category === 'Medium' ? 'bg-amber-500' :
                riskInfo.category === 'High' ? 'bg-orange-500' : 'bg-rose-500'
              }`}
              style={{ width: `${riskInfo.score}%` }}
            ></div>
          </div>

          <div className="text-[11px] text-slate-400">
            Deductions: checklist (-{riskInfo.deductions.checklist}), High ports (-{riskInfo.deductions.highPorts}), Med ports (-{riskInfo.deductions.mediumPorts}).
          </div>
        </div>
      </div>

      {/* Secondary Dashboard Row: Controls, Assets, Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Assets Widget */}
        <div className="glass-card p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-white">IT Assets Scope</h4>
              <p className="text-xs text-slate-400">Inventory logged for network scan</p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              {assets.length} Types
            </span>
          </div>

          <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
            {assets.length > 0 ? (
              assets.slice(0, 3).map(asset => (
                <div key={asset._id} className="text-xs flex items-center justify-between bg-slate-900/40 p-2 border border-slate-800 rounded-xl">
                  <span className="text-slate-300 font-medium">{asset.assetName}</span>
                  <span className="text-slate-500 font-semibold">{asset.assetType} (x{asset.quantity})</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic py-4">No IT equipment registered in inventory.</p>
            )}
            {assets.length > 3 && (
              <p className="text-[10px] text-slate-400 text-right">+ {assets.length - 3} more items...</p>
            )}
          </div>

          <Link
            to={`/companies/${company._id}/assets`}
            className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-slate-850 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <PackagePlus className="w-4 h-4 text-slate-400" />
            <span>Manage Inventory</span>
          </Link>
        </div>

        {/* Security Checklist Widget */}
        <div className="glass-card p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-white">Security Checklist</h4>
              <p className="text-xs text-slate-400">Mandatory security controls status</p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              {passedChecks}/8 Checked
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto">
            {checklist ? (
              <>
                <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900/30 p-2 rounded-lg border border-slate-850">
                  {checklist.firewallEnabled ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-rose-500" />}
                  <span>Firewall</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900/30 p-2 rounded-lg border border-slate-850">
                  {checklist.antivirusInstalled ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-rose-500" />}
                  <span>Antivirus</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900/30 p-2 rounded-lg border border-slate-850">
                  {checklist.automaticUpdatesEnabled ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-rose-500" />}
                  <span>Auto Patch</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900/30 p-2 rounded-lg border border-slate-850">
                  {checklist.multiFactorAuthentication ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <XCircle className="w-3.5 h-3.5 text-rose-500" />}
                  <span>MFA Sec</span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 italic py-4 col-span-2">Policy checklist omitted.</p>
            )}
          </div>

          <Link
            to={`/companies/${company._id}/checklist`}
            className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-slate-850 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <ClipboardCheck className="w-4 h-4 text-slate-400" />
            <span>Complete Checklist</span>
          </Link>
        </div>

        {/* Nmap Scan Widget */}
        <div className="glass-card p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-white">Network Audit Scan</h4>
              <p className="text-xs text-slate-400">Open ports threat tracking</p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              Latest Log
            </span>
          </div>

          <div className="space-y-1 text-xs">
            {latestScan ? (
              <>
                <div className="flex justify-between py-1 border-b border-slate-850">
                  <span className="text-slate-400">OS Class</span>
                  <span className="text-slate-200 truncate max-w-[120px] font-semibold">{latestScan.os}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-850">
                  <span className="text-slate-400">Host Status</span>
                  <span className="text-emerald-400 font-semibold">{latestScan.hostStatus.toUpperCase()}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Open Ports</span>
                  <span className="text-orange-400 font-semibold font-mono">{latestScan.openPorts?.length || 0} Open</span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 italic py-4">No active scans completed on target IP address.</p>
            )}
          </div>

          <Link
            to={`/companies/${company._id}/scan`}
            className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-slate-850 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <Terminal className="w-4 h-4 text-slate-400" />
            <span>View Scan Console</span>
          </Link>
        </div>

      </div>

      {/* Recommendations & Remediation Plan */}
      <div className="glass-card p-6 rounded-3xl space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white">Enterprise Threat Remediation Advice</h3>
          <p className="text-xs text-slate-400">System generated priority action list compiled based on omitted controls and exposed network vectors.</p>
        </div>

        <div className="space-y-3">
          {latestScan || checklist ? (
            <>
              {/* Recommendations generated directly on the fly in the frontend */}
              {checklist && !checklist.firewallEnabled && (
                <div className="flex gap-3 bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl text-xs">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-200">Enable Network Firewall (Critical)</h5>
                    <p className="text-slate-400">No active network boundary firewall detected. Configure router filters or local OS software firewalls to deny inbound packets.</p>
                  </div>
                </div>
              )}
              {checklist && !checklist.multiFactorAuthentication && (
                <div className="flex gap-3 bg-amber-500/5 border border-amber-500/10 p-4 rounded-2xl text-xs">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-200">Enforce Multi-Factor Authentication (MFA)</h5>
                    <p className="text-slate-400">Implement MFA requirements for key platforms (corporate emails, servers, cloud storage panels) to neutralize credentials leak risks.</p>
                  </div>
                </div>
              )}
              {latestScan?.openPorts?.some(p => p.port === 23) && (
                <div className="flex gap-3 bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl text-xs">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-200">Close Telnet Port 23 (Critical)</h5>
                    <p className="text-slate-400">Telnet is highly vulnerable to session sniffing. Turn off the service and use encrypted SSH sessions instead.</p>
                  </div>
                </div>
              )}
              {latestScan?.openPorts?.some(p => p.port === 21) && (
                <div className="flex gap-3 bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl text-xs">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-200">Close FTP Port 21 (Critical)</h5>
                    <p className="text-slate-400">File Transfer Protocol (FTP) sends credentials in plaintext. Transition transfer protocols to SFTP (Secure FTP).</p>
                  </div>
                </div>
              )}
              {checklist && !checklist.backupAvailable && (
                <div className="flex gap-3 bg-amber-500/5 border border-amber-500/10 p-4 rounded-2xl text-xs">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-200">Enforce Data Backup Policy</h5>
                    <p className="text-slate-400">Establish automated daily file backups stored in an immutable offsite cloud or distinct offline subnet to prevent ransomware lockouts.</p>
                  </div>
                </div>
              )}
              {/* Fallback compliance statement */}
              {checklist?.firewallEnabled && checklist?.multiFactorAuthentication && checklist?.backupAvailable && (!latestScan || latestScan?.openPorts?.length === 0) && (
                <div className="flex gap-3 bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-2xl text-xs items-center">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <p className="text-slate-300 font-semibold">Core network and host policies conform to standard security baselines. No critical warnings triggered.</p>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-500 italic">Run scans and fill checklists to generate specific threat warnings.</p>
          )}
        </div>
      </div>

    </div>
  );
}
