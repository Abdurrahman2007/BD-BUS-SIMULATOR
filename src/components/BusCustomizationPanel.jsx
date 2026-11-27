import React, { useState } from 'react';
import { Wrench, Lightbulb } from 'lucide-react';
import { ACCENT_SWATCHES, BODY_PAINT_SWATCHES } from '../data/catalog';

const UPGRADE_COST = 8000;

export default function BusCustomizationPanel({ activeBus, customization, onUpdateCustom, onUpgrade }) {
  const [status, setStatus] = useState('');

  const handleUpgrade = (part) => {
    const res = onUpgrade(activeBus.id, part, UPGRADE_COST);
    setStatus(res.message);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center px-3 pt-16 pb-4 sm:px-6 safe-area">
      <div className="pointer-events-auto flex w-full max-w-[360px] flex-col gap-3 rounded-2xl glass-panel p-4 max-h-[84vh] overflow-y-auto custom-scroll">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-amber-400">LIVE 3D WORKSHOP</span>
          <h2 className="text-lg font-black text-white">{activeBus.name}</h2>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-bold text-slate-300">Metallic Clearcoat Body Paint</div>
          <div className="grid grid-cols-6 gap-2">
            {BODY_PAINT_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                title={sw.name}
                onClick={() => onUpdateCustom(activeBus.id, { bodyColor: sw.hex })}
                className={`h-8 rounded-lg border-2 transition ${
                  customization.bodyColor === sw.hex ? 'border-amber-400 scale-110' : 'border-slate-700'
                }`}
                style={{ backgroundColor: sw.hex }}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-bold text-slate-300">Livery Accent Stripe</div>
          <div className="grid grid-cols-4 gap-2">
            {ACCENT_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                title={sw.name}
                onClick={() => onUpdateCustom(activeBus.id, { accentColor: sw.hex })}
                className={`h-8 rounded-lg border-2 transition ${
                  customization.accentColor === sw.hex ? 'border-amber-400 scale-105' : 'border-slate-700'
                }`}
                style={{ backgroundColor: sw.hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onUpdateCustom(activeBus.id, { ledEnabled: !customization.ledEnabled })}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border ${
              customization.ledEnabled
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                : 'border-slate-700 bg-slate-800/80 text-slate-400'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            LED Sign: {customization.ledEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => onUpdateCustom(activeBus.id, { headlightsOn: !customization.headlightsOn })}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border ${
              customization.headlightsOn
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-300'
                : 'border-slate-700 bg-slate-800/80 text-slate-400'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            Lights: {customization.headlightsOn ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="rounded-xl bg-slate-900/75 p-3 space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-300">
            <span>Engine Lv.{customization.engineLevel}/5</span>
            <span>Brakes Lv.{customization.brakeLevel}/5</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleUpgrade('engineLevel')}
              className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-[11px] font-black text-white hover:bg-emerald-500"
            >
              <Wrench className="h-3.5 w-3.5" /> ENGINE (8k)
            </button>
            <button
              onClick={() => handleUpgrade('brakeLevel')}
              className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-[11px] font-black text-white hover:bg-emerald-500"
            >
              <Wrench className="h-3.5 w-3.5" /> BRAKES (8k)
            </button>
          </div>
          {status && <p className="text-[11px] text-amber-300">{status}</p>}
        </div>
      </div>
    </div>
  );
}
