import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, ShieldAlert, Terminal, ShieldCheck, AlertTriangle, Eye
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

export default function ScanResults() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [scans, setScans] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchScans = async () => {
    try {
      const companyRes = await axios.get(`/api/companies/${id}`);
      setCompany(companyRes.data.company);

      const scansRes = await axios.get(`/api/scans/company/${id}`);
      setScans(scansRes.data);
      if (scansRes.data.length > 0) {
        setSelectedScan(scansRes.data[0]); // Default to latest scan log
      }
    } catch (err) {
      setError('Failed to fetch network scan records.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, [id]);

  if (loading) return <LoadingSpinner message="Querying enterprise network log registers..." />;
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
      {/* Header Link path */}
      <div>
        <Link 
          to={`/companies/${id}`} 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition text-xs font-semibold uppercase tracking-wider mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to enterprise profile</span>
        </Link>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Active Network Scanning</h2>
        <p className="text-slate-400 text-xs mt-0.5">Nmap port scans and OS class detection records for {company?.name}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Historical Scan Runs */}
        <div className="glass-card p-6 rounded-3xl space-y-4 h-fit">
          <h4 className="font-bold text-white text-sm uppercase tracking-wider text-slate-450 border-b border-slate-850 pb-2">Scan Run Registry</h4>
          
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {scans.length > 0 ? (
              scans.map((scan, idx) => (
                <div 
                  key={scan._id}
                  onClick={() => setSelectedScan(scan)}
                  className={`p-3 rounded-xl border cursor-pointer transition select-none flex items-center justify-between text-xs ${
                    selectedScan?._id === scan._id
                      ? 'border-blue-500 bg-blue-500/5 text-blue-400 font-semibold'
                      : 'border-slate-800 hover:border-slate-700 bg-slate-900/10 text-slate-400'
                  }`}
                >
                  <div className="space-y-1">
                    <div>Scan Run #{scans.length - idx}</div>
                    <div className="text-[10px] text-slate-500">{new Date(scan.createdAt).toLocaleString()}</div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    scan.hostStatus === 'up' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {scan.hostStatus.toUpperCase()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic py-4">No scan runs completed yet. Return to company page to start scan.</p>
            )}
          </div>
        </div>

        {/* Right Column: Selected Scan Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedScan ? (
            <>
              {/* Scan Summary Meta */}
              <div className="glass-card p-6 rounded-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400">Host Target Status</span>
                  <div className="text-sm font-bold text-emerald-400 flex items-center gap-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                    <span>ONLINE ({selectedScan.hostStatus.toUpperCase()})</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400">Target Operating System</span>
                  <div className="text-sm font-bold text-white">{selectedScan.os || 'Undetermined'}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400">Target IP Address</span>
                  <div className="text-sm font-bold text-white font-mono">{company?.ipAddress}</div>
                </div>
              </div>

              {/* Port Table */}
              <div className="glass-card rounded-3xl overflow-hidden border border-slate-850">
                <div className="px-6 py-4 border-b border-slate-850 flex items-center justify-between bg-slate-900/10">
                  <h4 className="font-bold text-white text-sm">Exposed Ports & Services Map</h4>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-slate-800 text-slate-400 rounded">
                    {selectedScan.openPorts?.length || 0} Open Ports
                  </span>
                </div>

                {selectedScan.openPorts && selectedScan.openPorts.length > 0 ? (
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-850 bg-slate-900/30 font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-3.5">Port / Connection</th>
                          <th className="px-6 py-3.5">Protocol</th>
                          <th className="px-6 py-3.5">Running Service</th>
                          <th className="px-6 py-3.5">Threat Level</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850/60">
                        {selectedScan.openPorts.map((portInfo) => (
                          <tr key={portInfo.port} className="hover:bg-slate-900/10 transition-colors text-slate-300">
                            <td className="px-6 py-4 font-mono font-bold text-white">{portInfo.port}</td>
                            <td className="px-6 py-4 uppercase font-semibold">{portInfo.protocol}</td>
                            <td className="px-6 py-4 font-semibold text-slate-200">{portInfo.service}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] border ${
                                portInfo.severity === 'High' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                portInfo.severity === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              }`}>
                                {portInfo.severity} Severity
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
                    <ShieldCheck className="w-10 h-10 text-emerald-400" />
                    <p className="font-semibold text-slate-350 text-xs mt-1">Zero open ports exposed!</p>
                    <p className="text-[10px] leading-normal text-slate-500 max-w-sm">
                      Target host network interface firewall blocks ports efficiently, limiting outer entry boundaries.
                    </p>
                  </div>
                )}
              </div>

              {/* Raw XML Dump Log */}
              {selectedScan.rawXml && (
                <div className="glass-card rounded-3xl overflow-hidden border border-slate-850">
                  <div className="px-6 py-3 border-b border-slate-850 flex items-center justify-between bg-slate-900/10">
                    <h4 className="font-bold text-white text-sm">Raw Nmap Output Log</h4>
                    <span className="text-[10px] text-slate-500 font-mono">XML Telemetry</span>
                  </div>
                  <div className="p-4 bg-slate-950 font-mono text-[10px] text-slate-400 overflow-x-auto max-h-52 overflow-y-auto">
                    <pre>{selectedScan.rawXml}</pre>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="glass-card p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
              <Terminal className="w-12 h-12 text-slate-700 animate-pulse" />
              <p className="text-sm font-semibold">No scan telemetry compiled.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
