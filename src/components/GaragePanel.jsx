import React, { useMemo, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Paintbrush, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { BUSES } from '../data/catalog';

function StatBar({ label, value, max, unit = '' }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="flex justify-between text-[11px] font-semibold text-slate-300">
        <span>{label}</span>
        <span className="text-white">
          {value}
          {unit}
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function GaragePanel({ saveData, onPreviewBus, onEquipBus, onNavigate }) {
  const ownedBuses = useMemo(
    () => BUSES.filter((b) => saveData.ownedBusIds.includes(b.id)),
    [saveData.ownedBusIds]
  );

  const initialIdx = Math.max(
    0,
    ownedBuses.findIndex((b) => b.id === saveData.selectedBusId)
  );
  const [idx, setIdx] = useState(initialIdx);

  const currentBus = ownedBuses[idx] || ownedBuses[0];
  const isEquipped = currentBus?.id === saveData.selectedBusId;

  useEffect(() => {
    if (currentBus) onPreviewBus(currentBus.id);
  }, [currentBus, onPreviewBus]);

  const step = (delta) => {
    if (ownedBuses.length <= 1) return;
    setIdx((prev) => (prev + delta + ownedBuses.length) % ownedBuses.length);
  };

  if (!currentBus) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center px-3 pt-16 pb-4 sm:px-6 safe-area">
      <div className="pointer-events-auto flex w-full max-w-[360px] flex-col gap-3 rounded-2xl glass-panel p-4 max-h-[84vh] overflow-y-auto custom-scroll">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-widest text-amber-400">
            MY GARAGE ({idx + 1}/{ownedBuses.length})
          </span>
          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
            {currentBus.hasAC ? 'AC' : 'NON-AC'}
          </span>
        </div>

        <div>
          <h2 className="text-xl font-black text-white">{currentBus.name}</h2>
          <p className="text-xs text-slate-400">
            {currentBus.manufacturer} • {currentBus.category}
          </p>
        </div>

        <p className="text-xs leading-relaxed text-slate-300">{currentBus.description}</p>

        <div className="space-y-2 rounded-xl bg-slate-900/70 p-3">
          <StatBar label="Top Speed" value={currentBus.topSpeedKmh} max={150} unit=" km/h" />
          <StatBar label="Engine Power" value={currentBus.horsepower} max={460} unit=" HP" />
          <StatBar label="Handling" value={currentBus.handling} max={10} unit="/10" />
          <StatBar label="Braking" value={currentBus.braking} max={10} unit="/10" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => step(-1)}
            disabled={ownedBuses.length <= 1}
            className="flex items-center justify-center gap-1 rounded-xl bg-slate-800 py-2 text-xs font-bold text-slate-100 hover:bg-slate-700 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> PREV
          </button>
          <button
            onClick={() => step(1)}
            disabled={ownedBuses.length <= 1}
            className="flex items-center justify-center gap-1 rounded-xl bg-slate-800 py-2 text-xs font-bold text-slate-100 hover:bg-slate-700 disabled:opacity-40"
          >
            NEXT <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onEquipBus(currentBus.id)}
            disabled={isEquipped}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-black text-white hover:bg-emerald-500 disabled:bg-emerald-900/50 disabled:text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isEquipped ? 'EQUIPPED' : 'EQUIP BUS'}
          </button>
          <button
            onClick={() => {
              onEquipBus(currentBus.id);
              onNavigate('BusCustomization');
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-400"
          >
            <Paintbrush className="h-4 w-4" />
            CUSTOMIZE
          </button>
        </div>

        <button
          onClick={() => onNavigate('BusShop')}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 py-2 text-xs font-bold text-sky-300 hover:bg-slate-700"
        >
          <ShoppingBag className="h-4 w-4" />
          BUY MORE COACHES IN BUS SHOP
        </button>
      </div>
    </div>
  );
}
