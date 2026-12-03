import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, ShieldCheck, HelpCircle } from 'lucide-react';

export default function Sidebar() {
  const links = [
    { to: '/', name: 'Dashboard', icon: LayoutDashboard },
    { to: '/companies', name: 'Enterprises', icon: Building2 },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      {/* Branding Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-3 bg-slate-950/30">
        <div className="bg-blue-500/10 p-2 rounded-lg border border-blue-500/20">
          <ShieldCheck className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight text-white uppercase">CyberAudit</h1>
          <span className="text-[10px] text-slate-400 font-semibold tracking-wider">MCA MINI PROJECT</span>
        </div>
      </div>

      {/* Navigation Options */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 border border-blue-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Meta */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20 text-xs text-slate-500 flex flex-col gap-1">
        <p className="font-semibold text-slate-400">Cybersecurity Audit</p>
        <p>Enterprise Risk Shield v1.0</p>
        <p>© 2026 Audit Suite</p>
      </div>
    </aside>
  );
}
