import React from 'react';
import { Play, Warehouse, ShoppingBag, UserCircle, Settings, RotateCcw } from 'lucide-react';
import { GAME_VERSION } from '../data/catalog';

export default function MainMenuPanel({ activeBus, onNavigate, onResetDemo }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-between px-3 pt-16 pb-4 sm:px-6 safe-area">
      <div className="pointer-events-auto flex w-full max-w-[300px] sm:max-w-[340px] flex-col gap-2.5 rounded-2xl glass-panel p-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-3 py-2">
          <div className="text-[10px] font-bold tracking-widest text-emerald-300">ACTIVE COACH</div>
          <div className="text-sm font-black text-white">{activeBus?.name}</div>
          <div className="text-[11px] text-slate-300">
            {activeBus?.category} • {activeBus?.hasAC ? 'AC' : 'Non-AC'} • {activeBus?.seats} Seats
          </div>
        </div>

        <button
          onClick={() => onNavigate('GameModes')}
          className="flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3.5 text-base font-black text-white shadow-lg shadow-emerald-950/50 hover:from-emerald-500 hover:to-emerald-400 active:scale-[0.98] transition"
        >
          <Play className="h-5 w-5 fill-current" />
          PLAY GAME
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onNavigate('Garage')}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/90 px-3 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700 active:scale-95 transition"
          >
            <Warehouse className="h-4 w-4 text-amber-400" />
            GARAGE
          </button>
          <button
            onClick={() => onNavigate('BusShop')}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/90 px-3 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700 active:scale-95 transition"
          >
            <ShoppingBag className="h-4 w-4 text-sky-400" />
            BUS SHOP
          </button>
          <button
            onClick={() => onNavigate('PlayerProfile')}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/90 px-3 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700 active:scale-95 transition"
          >
            <UserCircle className="h-4 w-4 text-emerald-400" />
            PROFILE
          </button>
          <button
            onClick={() => onNavigate('Settings')}
            className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/90 px-3 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-700 active:scale-95 transition"
          >
            <Settings className="h-4 w-4 text-slate-300" />
            SETTINGS
          </button>
        </div>

        <button
          onClick={onResetDemo}
          className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-900/50 active:scale-95 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          EXIT TO SPLASH
        </button>

        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
          <span>{GAME_VERSION}</span>
          <span>Drag 3D view to orbit</span>
        </div>
      </div>
    </div>
  );
}
