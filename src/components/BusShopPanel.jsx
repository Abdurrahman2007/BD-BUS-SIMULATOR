import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { BUSES } from '../data/catalog';

export default function BusShopPanel({ saveData, onPreviewBus, onBuyBus, onEquipBus }) {
  const [idx, setIdx] = useState(2); // Start showcase on Padma Express AC
  const [feedback, setFeedback] = useState('Drag 3D viewport to inspect paint, mirrors, and alloys.');

  const bus = BUSES[idx];
  const owned = saveData.ownedBusIds.includes(bus.id);
  const equipped = saveData.selectedBusId === bus.id;

  useEffect(() => {
    onPreviewBus(bus.id);
  }, [bus, onPreviewBus]);

  const step = (delta) => {
    setIdx((prev) => (prev + delta + BUSES.length) % BUSES.length);
    setFeedback('');
  };

  const handleAction = () => {
    if (owned) {
      onEquipBus(bus.id);
      setFeedback(`${bus.name} is now your active coach.`);
      return;
    }
    const ok = onBuyBus(bus);
    setFeedback(
      ok
        ? `Purchased ${bus.name} and added to your Garage.`
        : `Not enough BDT. You need BDT ${bus.priceBDT.toLocaleString()}.`
    );
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center px-3 pt-16 pb-4 sm:px-6 safe-area">
      <div className="pointer-events-auto flex w-full max-w-[360px] flex-col gap-3 rounded-2xl glass-panel p-4 max-h-[84vh] overflow-y-auto custom-scroll">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-widest text-sky-400">
            BUS SHOWROOM ({idx + 1}/{BUSES.length})
          </span>
          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-xs font-black text-amber-300">
            {owned ? 'OWNED' : `BDT ${bus.priceBDT.toLocaleString()}`}
          </span>
        </div>

        <div>
          <h2 className="text-xl font-black text-white">{bus.name}</h2>
          <p className="text-xs text-slate-400">
            {bus.manufacturer} • {bus.category} • {bus.seats} Seats
          </p>
        </div>

        <p className="text-xs leading-relaxed text-slate-300">{bus.description}</p>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-900/70 p-3 text-xs">
          <div>
            <span className="text-slate-400">Top Speed:</span>{' '}
            <strong className="text-white">{bus.topSpeedKmh} km/h</strong>
          </div>
          <div>
            <span className="text-slate-400">Power:</span>{' '}
            <strong className="text-white">{bus.horsepower} HP</strong>
          </div>
          <div>
            <span className="text-slate-400">Fuel Tank:</span>{' '}
            <strong className="text-white">{bus.fuelCapacityLiters} L</strong>
          </div>
          <div>
            <span className="text-slate-400">Climate:</span>{' '}
            <strong className="text-white">{bus.hasAC ? 'AC' : 'Non-AC'}</strong>
          </div>
        </div>

        {feedback && <p className="text-xs font-medium text-amber-300">{feedback}</p>}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => step(-1)}
            className="flex items-center justify-center gap-1 rounded-xl bg-slate-800 py-2 text-xs font-bold text-slate-100 hover:bg-slate-700"
          >
            <ChevronLeft className="h-4 w-4" /> PREV
          </button>
          <button
            onClick={() => step(1)}
            className="flex items-center justify-center gap-1 rounded-xl bg-slate-800 py-2 text-xs font-bold text-slate-100 hover:bg-slate-700"
          >
            NEXT <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={handleAction}
          disabled={equipped}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-black text-white hover:bg-emerald-500 disabled:bg-emerald-900/50 disabled:text-emerald-300"
        >
          {equipped ? <CheckCircle2 className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
          {equipped ? 'EQUIPPED' : owned ? 'EQUIP BUS' : `BUY FOR BDT ${bus.priceBDT.toLocaleString()}`}
        </button>
      </div>
    </div>
  );
}
