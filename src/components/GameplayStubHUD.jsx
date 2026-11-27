import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Home, Power, Eye, Volume2, CloudRain, Lightbulb } from 'lucide-react';
import { soundEngine } from '../state/soundEngine';

export default function GameplayStubHUD({
  activeBus,
  gameMode,
  selectedMap,
  selectedRoute,
  cockpitView,
  onToggleCockpit,
  wipersActive,
  onToggleWipers,
  headlightsOn,
  onToggleHeadlights,
  driveSpeedKmh,
  onSetDriveSpeed,
  onRestart,
  onReturnToMenu
}) {
  const [paused, setPaused] = useState(false);
  const [engineOn, setEngineOn] = useState(true);
  const [gear, setGear] = useState('D');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setPaused((p) => !p);
      if (e.key.toLowerCase() === 'h') soundEngine.playAirHorn();
      if (e.key.toLowerCase() === 'c') onToggleCockpit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onToggleCockpit]);

  const toggleEngine = () => {
    const next = !engineOn;
    setEngineOn(next);
    if (!next) onSetDriveSpeed(0);
    soundEngine.playClick();
  };

  const adjustSpeed = (delta) => {
    if (!engineOn) return;
    const maxSpd = activeBus?.topSpeedKmh || 120;
    onSetDriveSpeed(Math.max(0, Math.min(maxSpd, driveSpeedKmh + delta)));
  };

  const rpm = engineOn ? Math.round(700 + (driveSpeedKmh / (activeBus?.topSpeedKmh || 120)) * 2100) : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5 safe-area">
      {/* Top Route Strip & Pause Button */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto rounded-2xl glass-panel px-4 py-2.5 text-xs">
          <div className="font-black text-amber-400">
            STAGE 1 GAMEPLAY PREVIEW • {gameMode.toUpperCase()}
          </div>
          <div className="font-bold text-white">{selectedRoute?.name}</div>
          <div className="text-[11px] text-slate-300">
            {activeBus?.name} • {selectedMap?.name}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onToggleCockpit}
            className="flex items-center gap-1.5 rounded-xl glass-panel px-3 py-2 text-xs font-bold text-sky-300 hover:bg-slate-800"
          >
            <Eye className="h-4 w-4" />
            {cockpitView ? 'EXTERIOR' : 'COCKPIT'}
          </button>
          <button
            onClick={() => setPaused(true)}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-400"
          >
            <Pause className="h-4 w-4" />
            PAUSE
          </button>
        </div>
      </div>

      {/* Bottom Interactive Bus Dashboard Controls */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {/* Left Switch Cluster */}
        <div className="pointer-events-auto flex flex-wrap gap-2 rounded-2xl glass-panel p-3">
          <button
            onClick={toggleEngine}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black ${
              engineOn ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Power className="h-4 w-4" /> {engineOn ? 'ENGINE ON' : 'START'}
          </button>
          <button
            onClick={onToggleHeadlights}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              headlightsOn ? 'bg-amber-500/25 text-amber-300 border border-amber-400/40' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Lightbulb className="h-4 w-4" /> LIGHTS
          </button>
          <button
            onClick={onToggleWipers}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              wipersActive ? 'bg-sky-500/25 text-sky-300 border border-sky-400/40' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <CloudRain className="h-4 w-4" /> WIPERS
          </button>
          <button
            onClick={() => soundEngine.playAirHorn()}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-white hover:bg-slate-700 active:scale-95"
          >
            <Volume2 className="h-4 w-4 text-amber-400" /> AIR HORN
          </button>
        </div>

        {/* Center Speedometer & RPM Cluster */}
        <div className="pointer-events-auto flex items-center gap-4 rounded-2xl glass-panel px-5 py-3">
          <div className="text-center">
            <div className="text-3xl font-black leading-none text-white">{Math.round(driveSpeedKmh)}</div>
            <div className="text-[10px] font-bold text-slate-400">KM/H</div>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div className="text-center">
            <div className="text-lg font-black leading-none text-amber-400">{rpm}</div>
            <div className="text-[10px] font-bold text-slate-400">RPM</div>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <button
            onClick={() => setGear((g) => (g === 'D' ? 'N' : g === 'N' ? 'R' : 'D'))}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-black text-emerald-400"
          >
            {gear}
          </button>
        </div>

        {/* Right Throttle / Brake Preview Pedals */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl glass-panel p-3">
          <button
            onClick={() => adjustSpeed(-20)}
            className="rounded-xl bg-rose-600/90 px-4 py-3 text-xs font-black text-white hover:bg-rose-500 active:scale-95"
          >
            BRAKE
          </button>
          <button
            onClick={() => adjustSpeed(20)}
            className="rounded-xl bg-emerald-600 px-4 py-3 text-xs font-black text-white hover:bg-emerald-500 active:scale-95"
          >
            ACCEL +
          </button>
        </div>
      </div>

      {/* Pause Overlay Modal */}
      {paused && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl glass-panel p-6 text-center space-y-3">
            <h3 className="text-2xl font-black text-amber-400">GAME PAUSED</h3>
            <p className="text-xs text-slate-400">Stage 2 will add full road steering physics &amp; AI traffic here.</p>
            <button
              onClick={() => setPaused(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-black text-white hover:bg-emerald-500"
            >
              <Play className="h-4 w-4 fill-current" /> RESUME
            </button>
            <button
              onClick={() => {
                setPaused(false);
                onRestart();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 py-3 text-sm font-bold text-white hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" /> RESTART ROUTE
            </button>
            <button
              onClick={() => {
                setPaused(false);
                onReturnToMenu();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 py-3 text-sm font-black text-white hover:bg-rose-600"
            >
              <Home className="h-4 w-4" /> RETURN TO MAIN MENU
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
