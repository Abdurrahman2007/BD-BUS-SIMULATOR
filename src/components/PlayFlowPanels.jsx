import React, { useState } from 'react';
import { MapPin, Route, Play, ShieldAlert } from 'lucide-react';
import { GAME_MODES, MAPS, ROUTES } from '../data/catalog';

export function GameModePanel({ onSelectMode }) {
  const [notice, setNotice] = useState('');

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pt-16 pb-4 safe-area">
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl glass-panel p-5 max-h-[84vh] overflow-y-auto custom-scroll">
        <span className="text-[11px] font-bold tracking-widest text-amber-400">STEP 1 OF 4</span>
        <h2 className="text-xl font-black text-white">Select Game Mode</h2>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {GAME_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                if (!m.enabled) {
                  setNotice('Multiplayer Convoy is architected for a future release. Choose any single-player mode to continue.');
                  return;
                }
                onSelectMode(m.id);
              }}
              className={`rounded-xl border p-3.5 text-left transition ${
                m.enabled
                  ? 'border-slate-700/80 bg-slate-900/75 hover:border-emerald-500 hover:bg-slate-800/90'
                  : 'border-slate-800 bg-slate-900/40 opacity-65'
              }`}
            >
              <div className="text-sm font-black text-white">{m.title}</div>
              <p className="mt-1 text-xs text-slate-400">{m.subtitle}</p>
            </button>
          ))}
        </div>

        {notice && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function MapSelectionPanel({ selectedMapId, onSelectMap }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pt-16 pb-4 safe-area">
      <div className="pointer-events-auto w-full max-w-3xl rounded-2xl glass-panel p-5 max-h-[84vh] overflow-y-auto custom-scroll">
        <span className="text-[11px] font-bold tracking-widest text-amber-400">STEP 2 OF 4 • BANGLADESH WORLD</span>
        <h2 className="text-xl font-black text-white">Choose Map Region (9 Maps)</h2>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {MAPS.map((m) => {
            const active = m.id === selectedMapId;
            return (
              <button
                key={m.id}
                onClick={() => onSelectMap(m)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-emerald-400 bg-emerald-950/50'
                    : 'border-slate-700/80 bg-slate-900/75 hover:border-amber-400/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-sm font-black text-white">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {m.name}
                  </span>
                  <span className="text-[10px] font-bold text-amber-300">{m.weather}</span>
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-sky-300">{m.regionTag}</div>
                <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{m.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function RouteSelectionPanel({ selectedMap, onSelectRoute }) {
  const routes = ROUTES.filter((r) => r.mapId === selectedMap?.id);
  const displayRoutes = routes.length > 0 ? routes : [ROUTES[0]];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pt-16 pb-4 safe-area">
      <div className="pointer-events-auto w-full max-w-xl rounded-2xl glass-panel p-5 max-h-[84vh] overflow-y-auto custom-scroll">
        <span className="text-[11px] font-bold tracking-widest text-amber-400">
          STEP 3 OF 4 • {selectedMap?.name?.toUpperCase()}
        </span>
        <h2 className="text-xl font-black text-white">Select Route</h2>

        <div className="mt-4 space-y-3">
          {displayRoutes.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelectRoute(r)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/80 p-4 text-left hover:border-emerald-400 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black text-white">
                  <Route className="h-4 w-4 text-emerald-400" />
                  {r.name}
                </div>
                <span className="rounded-lg bg-amber-500/20 px-2 py-0.5 text-xs font-black text-amber-300">
                  BDT {r.rewardBDT.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-300">
                <span>Distance: {r.distanceKm} km</span>
                <span>Est: {r.minutes} min</span>
                <span>Stops: {r.stops}</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">{r.notes}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MissionBriefingPanel({ activeBus, gameMode, selectedMap, selectedRoute, onLaunch }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pt-16 pb-4 safe-area">
      <div className="pointer-events-auto w-full max-w-lg rounded-2xl glass-panel p-5 space-y-4">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-emerald-400">STEP 4 OF 4 • DISPATCH BRIEFING</span>
          <h2 className="text-xl font-black text-white">Ready for Departure</h2>
        </div>

        <div className="space-y-2 rounded-xl bg-slate-900/80 p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Game Mode</span>
            <strong className="text-white">{gameMode}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Assigned Coach</span>
            <strong className="text-emerald-300">{activeBus?.name}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Map Region</span>
            <strong className="text-white">{selectedMap?.name} ({selectedMap?.weather})</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Route</span>
            <strong className="text-white text-right">{selectedRoute?.name}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Distance &amp; Payout</span>
            <strong className="text-amber-300">
              {selectedRoute?.distanceKm} km • BDT {selectedRoute?.rewardBDT?.toLocaleString()}
            </strong>
          </div>
        </div>

        <p className="text-xs text-slate-300">{selectedRoute?.notes}</p>

        <button
          onClick={onLaunch}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 py-3.5 text-sm font-black text-white shadow-lg hover:from-emerald-500 hover:to-emerald-400 active:scale-[0.98] transition"
        >
          <Play className="h-5 w-5 fill-current" />
          LAUNCH 3D HIGHWAY PREVIEW
        </button>
      </div>
    </div>
  );
}
