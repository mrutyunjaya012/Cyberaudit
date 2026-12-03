import React from 'react';

export default function RiskBadge({ category, score }) {
  const getBadgeStyles = () => {
    switch (category) {
      case 'Low':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          text: 'Low Risk',
          dot: 'bg-emerald-400'
        };
      case 'Medium':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          text: 'Medium Risk',
          dot: 'bg-amber-400'
        };
      case 'High':
        return {
          bg: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
          text: 'High Risk',
          dot: 'bg-orange-400'
        };
      case 'Critical':
        return {
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
          text: 'Critical Risk',
          dot: 'bg-rose-400'
        };
      default:
        return {
          bg: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
          text: 'Unrated',
          dot: 'bg-slate-400'
        };
    }
  };

  const styles = getBadgeStyles();

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}></span>
      <span>{styles.text}</span>
      {score !== undefined && <span className="ml-1 opacity-80">({score}/100)</span>}
    </span>
  );
}
