
import React from 'react';
import { VeritasClaim, VeritasStatus } from '../types';

interface Props {
  data: VeritasClaim;
}

const statusStyles = {
  [VeritasStatus.RED]: {
    bg: 'bg-red-100',
    border: 'border-red-600',
    text: 'text-red-950',
    badge: 'bg-red-800',
    label: 'FACTUAL ERROR'
  },
  [VeritasStatus.YELLOW]: {
    bg: 'bg-amber-100',
    border: 'border-amber-600',
    text: 'text-amber-950',
    badge: 'bg-amber-700',
    label: 'UNVERIFIED'
  },
  [VeritasStatus.PURPLE]: {
    bg: 'bg-purple-100',
    border: 'border-purple-600',
    text: 'text-purple-950',
    badge: 'bg-purple-800',
    label: 'SUBJECTIVE'
  },
  [VeritasStatus.BLUE]: {
    bg: 'bg-blue-100',
    border: 'border-blue-600',
    text: 'text-blue-950',
    badge: 'bg-blue-800',
    label: 'CITATION'
  }
};

export const ClaimCard: React.FC<Props> = ({ data }) => {
  const styles = statusStyles[data.status];

  return (
    <div className={`rounded-2xl border-2 shadow-lg transition-all ${styles.bg} ${styles.border} overflow-hidden`}>
      <div className="p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className={`text-[12px] font-black tracking-widest px-4 py-1.5 rounded-full text-white shadow-md ${styles.badge}`}>
            {styles.label}
          </span>
        </div>

        <div className="space-y-3">
          <div className="bg-white/50 p-3 rounded-lg border border-black/10">
            <h4 className="text-[10px] font-black text-slate-600 uppercase mb-1">Identified Claim:</h4>
            <p className="text-base font-bold text-slate-900 leading-snug">
              "{data.claim}"
            </p>
          </div>
          
          <div className="space-y-1">
            <h4 className="text-[10px] font-black text-slate-600 uppercase">Analysis:</h4>
            <p className={`text-sm font-bold leading-relaxed ${styles.text}`}>
              {data.verdict}
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border-2 border-slate-200/50 shadow-inner space-y-3">
          <div>
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-tighter mb-2">Verified Data Points:</h4>
            <ul className="list-disc list-inside text-sm text-slate-900 space-y-2 font-bold">
              {data.evidence.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t-2 border-slate-100">
            <h4 className="text-[10px] font-black text-indigo-700 uppercase mb-2 underline decoration-2 underline-offset-4">Precise Correction:</h4>
            <p className="text-sm text-slate-950 font-black leading-relaxed">
              {data.suggestion}
            </p>
          </div>
        </div>

        {data.sources.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {data.sources.map((url, i) => (
              <a 
                key={i} 
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[11px] font-black bg-slate-900 text-white hover:bg-indigo-700 px-3 py-2 rounded-lg transition-all truncate max-w-[200px] shadow-sm"
              >
                Verification Source {i + 1}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
