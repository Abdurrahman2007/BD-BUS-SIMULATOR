import React, { useEffect, useState } from 'react';
import { GAME_VERSION } from '../data/catalog';

export default function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1800;
    let raf = 0;

    const tick = (now) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(onComplete, 220);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060a11] px-6 text-center">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1 text-xs font-semibold tracking-widest text-emerald-300">
        BANGLADESH REALISTIC DRIVING EDITION
      </div>
      <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
        BD BUS <span className="text-amber-400">SIMULATOR</span>
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        Initializing PBR 3D Highway Engine &amp; Dashboard ({GAME_VERSION})
      </p>

      <div className="mt-8 w-full max-w-md">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs font-medium text-slate-400">
          <span>Loading PBR Shaders &amp; Bangladesh Catalog...</span>
          <span className="text-amber-400">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
