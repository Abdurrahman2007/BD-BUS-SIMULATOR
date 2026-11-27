import React, { useMemo } from 'react';
import { LOADING_TIPS } from '../data/catalog';

export default function LoadingOverlay({ visible, label, progress }) {
  const tip = useMemo(() => LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)], [visible]);
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05080f]/95 px-6 text-center backdrop-blur-md">
      <h2 className="text-2xl font-black tracking-wide text-white sm:text-4xl">
        BD BUS <span className="text-amber-400">SIMULATOR</span>
      </h2>
      <p className="mt-2 text-sm font-medium text-amber-300">{label || 'Preparing Environment...'}</p>

      <div className="mt-6 w-full max-w-md">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-150"
            style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
          />
        </div>
        <div className="mt-2 text-right text-xs font-bold text-slate-300">{Math.round(progress)}%</div>
      </div>

      <p className="mt-8 max-w-lg text-xs italic text-slate-400">{tip}</p>
    </div>
  );
}
