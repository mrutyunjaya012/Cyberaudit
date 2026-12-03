import React from 'react';

export default function LoadingSpinner({ message = 'Loading audit intelligence...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="relative w-16 h-16">
        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
        {/* Spinning indicator */}
        <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
        {/* Inner pulsing shield core */}
        <div className="absolute inset-3 bg-slate-900 rounded-full flex items-center justify-center border border-slate-700/50">
          <span className="text-lg animate-pulse">🛡️</span>
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-400 animate-pulse">{message}</p>
    </div>
  );
}
