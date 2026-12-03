import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Login from './pages/Login.jsx';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import LoadingSpinner from './components/LoadingSpinner.jsx';

// Pages
import Dashboard from './pages/Dashboard.jsx';
import Companies from './pages/Companies.jsx';
import CompanyDetails from './pages/CompanyDetails.jsx';
import Assets from './pages/Assets.jsx';
import Checklist from './pages/Checklist.jsx';
import ScanResults from './pages/ScanResults.jsx';
import Report from './pages/Report.jsx';

function AuthenticatedApp() {
  const { user, loading, logout } = useAuth();

  if (loading) return <LoadingSpinner message="Securing your session..." />;
  if (!user) return <Navigate to="/login" replace />;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Could not revoke the server-side session during sign out.', error);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Header Bar */}
          <header className="h-16 border-b border-slate-800 bg-slate-900/40 backdrop-blur flex items-center px-8 justify-between sticky top-0 z-30">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Audit Console Online</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 font-medium">{user.name}</span>
              <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-bold text-xs text-blue-400">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <button
                aria-label="Sign out"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-slate-800 hover:text-white"
                onClick={handleLogout}
                type="button"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </header>

          {/* Page Container */}
          <div className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/companies/:id" element={<CompanyDetails />} />
              <Route path="/companies/:id/assets" element={<Assets />} />
              <Route path="/companies/:id/checklist" element={<Checklist />} />
              <Route path="/companies/:id/scan" element={<ScanResults />} />
              <Route path="/companies/:id/report" element={<Report />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<AuthenticatedApp />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
