import React, { useEffect, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Home,
  Power,
  Camera,
  Volume2,
  CloudRain,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Fuel
} from 'lucide-react';
import { soundEngine } from '../state/soundEngine';

const CAM_LABELS = {
  RearChase: 'REAR CHASE',
  Cockpit: 'COCKPIT',
  SideTrack: 'SIDE VIEW',
  Front: 'FRONT CAM',
  Orbit: 'FREE ORBIT'
};

export default function GameplayStubHUD({
  activeBus,
  gameMode,
  selectedMap,
  selectedRoute,
  cameraMode,
  onCycleCamera,
  wipersActive,
  onToggleWipers,
  headlightsOn,
  onToggleHeadlights,
  engineOn,
  onToggleEngine,
  gear,
  onSetGear,
  telemetry,
  controlInputRef,
  onRestart,
  onReturnToMenu
}) {
  const [paused, setPaused] = useState(false);

  // Keyboard Driving Controls (WASD / Arrows + C Camera + H Horn + L Lights + ESC Pause)
  useEffect(() => {
    const keys = { w: false, s: false, a: false, d: false };
    const sync = () => {
      if (!controlInputRef?.current) return;
      controlInputRef.current.throttle = keys.w ? 1 : 0;
      controlInputRef.current.brake = keys.s ? 1 : 0;
      controlInputRef.current.steer = (keys.a ? -1 : 0) + (keys.d ? 1 : 0);
    };

    const onDown = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'escape') setPaused((p) => !p);
      if (k === 'c') onCycleCamera();
      if (k === 'h') soundEngine.playAirHorn();
      if (k === 'l') onToggleHeadlights();
      if (k === 'w' || e.key === 'ArrowUp') { keys.w = true; sync(); }
      if (k === 's' || e.key === 'ArrowDown' || e.key === ' ') { keys.s = true; sync(); }
      if (k === 'a' || e.key === 'ArrowLeft') { keys.a = true; sync(); }
      if (k === 'd' || e.key === 'ArrowRight') { keys.d = true; sync(); }
    };

    const onUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') { keys.w = false; sync(); }
      if (k === 's' || e.key === 'ArrowDown' || e.key === ' ') { keys.s = false; sync(); }
      if (k === 'a' || e.key === 'ArrowLeft') { keys.a = false; sync(); }
      if (k === 'd' || e.key === 'ArrowRight') { keys.d = false; sync(); }
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [controlInputRef, onCycleCamera, onToggleHeadlights]);

  const setInput = (field, val) => {
    if (controlInputRef?.current) controlInputRef.current[field] = val;
  };

  const holdProps = (field, activeVal) => ({
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setInput(field, activeVal);
    },
    onPointerUp: () => setInput(field, 0),
    onPointerCancel: () => setInput(field, 0),
    onPointerLeave: () => setInput(field, 0)
  });

  const rpmPct = Math.min(100, Math.round((telemetry.rpm / 3000) * 100));

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-2.5 sm:p-4 safe-area">
      {/* Top Strip: Route Info, Camera Switcher, Utility Toggles & Pause */}
      <div className="flex items-start justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => setPaused(true)}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-black text-slate-950 shadow-lg hover:bg-amber-400 active:scale-95"
          >
            <Pause className="h-4 w-4" />
            <span className="hidden sm:inline">PAUSE</span>
          </button>

          <div className="rounded-xl glass-panel px-3 py-1.5 text-xs">
            <div className="font-black text-white leading-tight">{selectedRoute?.name}</div>
            <div className="text-[10px] font-semibold text-amber-300">
              {activeBus?.name} • {selectedMap?.name} ({gameMode})
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
          <button
            onClick={onCycleCamera}
            className="flex items-center gap-1.5 rounded-xl glass-panel px-3 py-2 text-xs font-black text-sky-300 hover:bg-slate-800 active:scale-95"
          >
            <Camera className="h-4 w-4" />
            <span>{CAM_LABELS[cameraMode] || cameraMode}</span>
          </button>

          <button
            onClick={onToggleEngine}
            title="Engine Start/Stop"
            className={`rounded-xl p-2 text-xs font-black transition ${
              engineOn ? 'bg-emerald-600 text-white' : 'glass-panel text-slate-400'
            }`}
          >
            <Power className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleHeadlights}
            title="Headlights (L)"
            className={`rounded-xl p-2 text-xs transition ${
              headlightsOn ? 'bg-amber-500/30 text-amber-300 border border-amber-400/50' : 'glass-panel text-slate-400'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleWipers}
            title="Windshield Wipers"
            className={`rounded-xl p-2 text-xs transition ${
              wipersActive ? 'bg-sky-500/30 text-sky-300 border border-sky-400/50' : 'glass-panel text-slate-400'
            }`}
          >
            <CloudRain className="h-4 w-4" />
          </button>

          <button
            onClick={() => soundEngine.playAirHorn()}
            title="Bangladesh Air Horn (H)"
            className="rounded-xl glass-panel p-2 text-amber-400 hover:bg-slate-800 active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom BUSSID-Style Driving Controls & Telemetry Cluster */}
      <div className="flex items-end justify-between gap-2">
        {/* Left: Touch Steering Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            {...holdProps('steer', -1)}
            className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl glass-panel text-white active:bg-emerald-600/80 active:scale-95 transition touch-none"
          >
            <ChevronLeft className="h-9 w-9" />
          </button>
          <button
            {...holdProps('steer', 1)}
            className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl glass-panel text-white active:bg-emerald-600/80 active:scale-95 transition touch-none"
          >
            <ChevronRight className="h-9 w-9" />
          </button>
        </div>

        {/* Center: Compact Digital Speedometer, RPM & Fuel */}
        <div className="pointer-events-auto hidden sm:flex flex-col items-center rounded-2xl glass-panel px-5 py-2.5 min-w-[230px]">
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-black text-white tabular-nums">{Math.round(telemetry.speedKmh)}</span>
            <span className="text-[10px] font-bold text-slate-400">KM/H</span>
            <span className="text-xs font-bold text-amber-400 tabular-nums">{telemetry.rpm} RPM</span>
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
              <Fuel className="h-3.5 w-3.5" /> {Math.round(telemetry.fuel)}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-75"
              style={{ width: `${rpmPct}%` }}
            />
          </div>
          <div className="mt-1 text-[10px] text-slate-400">PC: WASD / Arrows • C Cam • H Horn</div>
        </div>

        {/* Right: Gear Selector + Realistic Brake & Accelerator Pedals */}
        <div className="pointer-events-auto flex items-end gap-2">
          <div className="flex flex-col gap-1 rounded-xl glass-panel p-1.5">
            {['D', 'N', 'R'].map((g) => (
              <button
                key={g}
                onClick={() => {
                  onSetGear(g);
                  soundEngine.playClick();
                }}
                className={`h-7 w-9 rounded-lg text-xs font-black transition ${
                  gear === g ? 'bg-amber-500 text-slate-950' : 'bg-slate-800/80 text-slate-400 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <button
            {...holdProps('brake', 1)}
            className="flex h-16 w-16 sm:h-20 sm:w-20 flex-col items-center justify-center rounded-2xl border border-rose-500/50 bg-rose-700/80 text-xs font-black text-white shadow-lg active:bg-rose-500 active:scale-95 transition touch-none"
          >
            <span>BRAKE</span>
          </button>

          <button
            {...holdProps('throttle', 1)}
            className="flex h-20 w-16 sm:h-24 sm:w-20 flex-col items-center justify-center rounded-2xl border border-emerald-400/50 bg-emerald-600/85 text-xs font-black text-white shadow-lg active:bg-emerald-400 active:scale-95 transition touch-none"
          >
            <span>GAS</span>
          </button>
        </div>
      </div>

      {/* Pause Modal */}
      {paused && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl glass-panel p-6 text-center space-y-3">
            <h3 className="text-2xl font-black text-amber-400">GAME PAUSED</h3>
            <p className="text-xs text-slate-300">
              {activeBus?.name} • {selectedMap?.name}
            </p>
            <button
              onClick={() => setPaused(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-black text-white hover:bg-emerald-500"
            >
              <Play className="h-4 w-4 fill-current" /> RESUME DRIVING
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
