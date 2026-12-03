import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Building2, ShieldAlert, Award, FileText, ChevronRight, Activity } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import RiskBadge from '../components/RiskBadge.jsx';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        setError('Failed to fetch dashboard intelligence summary.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner message="Consolidating dashboard security telemetry..." />;
  if (error) {
    return (
      <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl flex items-center gap-3">
        <ShieldAlert className="w-5 h-5" />
        <span>{error}</span>
      </div>
    );
  }

  // Create clean risk categories aggregation for visualization
  const getSeverityData = () => {
    if (!stats || !stats.recentAudits) return [];
    
    // Count occurrences of categories
    const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    stats.recentAudits.forEach(audit => {
      if (counts[audit.riskCategory] !== undefined) {
        counts[audit.riskCategory]++;
      }
    });

    return Object.keys(counts).map(key => ({
      name: key,
      Count: counts[key]
    }));
  };

  const chartData = getSeverityData();

  return (
    <div className="space-y-8">
      {/* Introduction Hero header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Security Command Dashboard</h2>
        <p className="text-slate-400 mt-1">Real-time cybersecurity threat posture, network audits, and compliance tracking.</p>
      </div>

      {/* Numerical Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Companies */}
        <div className="glass-card p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Companies</span>
            <h3 className="text-4xl font-extrabold text-white">{stats.totalCompanies}</h3>
            <p className="text-xs text-slate-500">Organizations in audit scope</p>
          </div>
          <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
            <Building2 className="w-8 h-8 text-blue-500" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl"></div>
        </div>

        {/* Total Audits Completed */}
        <div className="glass-card p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Assessments</span>
            <h3 className="text-4xl font-extrabold text-white">{stats.totalAudits}</h3>
            <p className="text-xs text-slate-500">Security audits conducted</p>
          </div>
          <div className="p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <Activity className="w-8 h-8 text-purple-500" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl"></div>
        </div>

        {/* Avg Risk Level */}
        <div className="glass-card p-6 rounded-2xl flex items-center justify-between relative overflow-hidden">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Security Score</span>
            <h3 className="text-4xl font-extrabold text-white">{stats.averageRiskScore}/100</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs text-slate-400">Aggregated Posture:</span>
              <RiskBadge category={stats.averageRiskScore >= 85 ? 'Low' : stats.averageRiskScore >= 65 ? 'Medium' : stats.averageRiskScore >= 45 ? 'High' : 'Critical'} />
            </div>
          </div>
          <div className="p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
            <Award className="w-8 h-8 text-emerald-500" />
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl"></div>
        </div>
      </div>

      {/* Main Grid: Graph vs Recent Audits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Audits (Left 2 columns) */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Recent Audit Registers</h3>
              <p className="text-xs text-slate-400">Latest network scan updates and threat assessments</p>
            </div>
            <Link 
              to="/companies" 
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
            >
              <span>Manage Enterprises</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-800">
            {stats.recentAudits && stats.recentAudits.length > 0 ? (
              stats.recentAudits.map((audit) => (
                <div key={audit._id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-semibold text-white text-sm hover:text-blue-400 transition">
                      <Link to={`/companies/${audit._id}`}>{audit.name}</Link>
                    </h4>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                      <span>{audit.industry}</span>
                      <span>•</span>
                      <span className="font-mono">{audit.ipAddress}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <RiskBadge category={audit.riskCategory} score={audit.riskScore} />
                    <Link
                      to={`/companies/${audit._id}`}
                      className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition text-slate-300 hover:text-white"
                      title="View Profile Detail"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm">
                No active companies logged. Click 'Manage Enterprises' to register your first target node.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Risk Graph representation */}
        <div className="glass-card p-6 rounded-3xl flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white">Risk Distribution</h3>
            <p className="text-xs text-slate-400">Vulnerability categorization profile</p>
          </div>
          
          <div className="h-60 w-full flex items-center justify-center">
            {stats.recentAudits && stats.recentAudits.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="Count" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-500 text-sm italic">Pending data...</div>
            )}
          </div>

          <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-[11px] text-slate-400 space-y-1.5">
            <p className="font-semibold text-slate-200">Assessment Methodology:</p>
            <p>Risk index scales from 100 (secure operational limit) downward based on network exposure (ports) and omitted policy directives.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
