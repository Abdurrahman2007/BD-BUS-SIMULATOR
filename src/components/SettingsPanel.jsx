import React, { useState } from 'react';
import { Check } from 'lucide-react';

const QUALITY_OPTS = ['Low', 'Medium', 'High', 'Ultra'];
const WEATHER_OPTS = ['ClearSunny', 'MonsoonRain', 'FoggyMorning', 'NightHighway'];
const CONTROL_OPTS = ['TouchButtons', 'SteeringWheel', 'TiltAccelerometer', 'KeyboardMouse'];

export default function SettingsPanel({ settings, onSaveSettings }) {
  const [draft, setDraft] = useState({ ...settings });
  const [savedMsg, setSavedMsg] = useState('');

  const update = (patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setSavedMsg('');
  };

  const handleSave = () => {
    onSaveSettings(draft);
    setSavedMsg('Settings applied live and saved.');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pt-16 pb-4 safe-area">
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl glass-panel p-5 space-y-4 max-h-[84vh] overflow-y-auto custom-scroll">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-amber-400">SYSTEM CONFIGURATION</span>
          <h2 className="text-xl font-black text-white">Graphics, Audio &amp; Controls</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-xl bg-slate-900/75 p-3.5">
            <div className="text-xs font-black tracking-wider text-emerald-400">3D GRAPHICS (PBR)</div>

            <div>
              <div className="mb-1 text-xs text-slate-300">Quality Preset</div>
              <div className="grid grid-cols-4 gap-1.5">
                {QUALITY_OPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => update({ graphicsPreset: q })}
                    className={`rounded-lg py-1.5 text-[11px] font-bold ${
                      draft.graphicsPreset === q ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 text-xs text-slate-300">Live Atmosphere / Weather</div>
              <div className="grid grid-cols-2 gap-1.5">
                {WEATHER_OPTS.map((w) => (
                  <button
                    key={w}
                    onClick={() => update({ weather: w })}
                    className={`rounded-lg py-1.5 text-[11px] font-bold ${
                      draft.weather === w ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between pt-1 text-xs text-slate-200">
              <span>Real-Time Soft Shadows</span>
              <input
                type="checkbox"
                checked={draft.shadowsEnabled}
                onChange={(e) => update({ shadowsEnabled: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
          </div>

          <div className="space-y-3 rounded-xl bg-slate-900/75 p-3.5">
            <div className="text-xs font-black tracking-wider text-amber-400">AUDIO &amp; CONTROLS</div>

            <label className="block text-xs text-slate-300">
              Master Volume: {Math.round(draft.masterVolume * 100)}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={draft.masterVolume}
                onChange={(e) => update({ masterVolume: parseFloat(e.target.value) })}
                className="mt-1 w-full accent-emerald-500"
              />
            </label>

            <label className="block text-xs text-slate-300">
              SFX &amp; Horn Volume: {Math.round(draft.sfxVolume * 100)}%
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={draft.sfxVolume}
                onChange={(e) => update({ sfxVolume: parseFloat(e.target.value) })}
                className="mt-1 w-full accent-emerald-500"
              />
            </label>

            <div>
              <div className="mb-1 text-xs text-slate-300">Control Scheme</div>
              <div className="grid grid-cols-2 gap-1.5">
                {CONTROL_OPTS.map((c) => (
                  <button
                    key={c}
                    onClick={() => update({ controlScheme: c })}
                    className={`rounded-lg py-1.5 text-[10px] font-bold ${
                      draft.controlScheme === c ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between text-xs text-slate-200">
              <span>Automatic Transmission</span>
              <input
                type="checkbox"
                checked={draft.autoTransmission}
                onChange={(e) => update({ autoTransmission: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-emerald-400">{savedMsg}</span>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-black text-white hover:bg-emerald-500"
          >
            <Check className="h-4 w-4" /> APPLY &amp; SAVE
          </button>
        </div>
      </div>
    </div>
  );
}
