import React from 'react';
import { Coins, User, CloudSun, ArrowLeft } from 'lucide-react';

export default function TopHUD({ saveData, activeScreen, onBack, onCycleWeather }) {
  const showBack = activeScreen !== 'MainMenu' && activeScreen !== 'Gameplay';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 safe-area">
      <div className="mx-3 mt-2 flex items-center justify-between gap-2 rounded-2xl glass-panel px-4 py-2.5 pointer-events-auto sm:mx-5 sm:mt-3">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-xl bg-slate-800/90 px-3 py-1.5 text-xs font-bold text-slate-100 hover:bg-slate-700 active:scale-95 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">BACK</span>
            </button>
          )}
          <div>
            <div className="text-base font-black tracking-tight text-white sm:text-xl leading-none">
              BD BUS <span className="text-amber-400">SIMULATOR</span>
            </div>
            <div className="text-[10px] font-semibold tracking-wider text-slate-400">
              {saveData.profile.companyName.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onCycleWeather}
            title="Switch Live 3D Weather"
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/70 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-700 transition"
          >
            <CloudSun className="h-4 w-4" />
            <span className="hidden md:inline">{saveData.settings.weather}</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 rounded-xl bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200">
            <User className="h-3.5 w-3.5 text-emerald-400" />
            <span>{saveData.profile.driverName}</span>
            <span className="text-slate-400">LVL {saveData.profile.level}</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 text-xs font-black text-amber-300 sm:text-sm">
            <Coins className="h-4 w-4 text-amber-400" />
            <span>BDT {saveData.currencyBDT.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
