import React, { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';

export default function ProfilePanel({ saveData, onSaveProfile, onResetSave }) {
  const [driverName, setDriverName] = useState(saveData.profile.driverName);
  const [companyName, setCompanyName] = useState(saveData.profile.companyName);
  const [feedback, setFeedback] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile(driverName.trim() || 'Captain BD', companyName.trim() || 'Bengal Express Lines');
    setFeedback('Profile saved locally.');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-3 pt-16 pb-4 safe-area">
      <form
        onSubmit={handleSave}
        className="pointer-events-auto w-full max-w-lg rounded-2xl glass-panel p-5 space-y-4 max-h-[84vh] overflow-y-auto custom-scroll"
      >
        <div>
          <span className="text-[11px] font-bold tracking-widest text-amber-400">DRIVER LICENSE</span>
          <h2 className="text-xl font-black text-white">Player Profile &amp; Career Stats</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-bold text-slate-300">Driver Name</span>
            <input
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
              maxLength={28}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-slate-300">Transport Company</span>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              maxLength={32}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-900/75 p-3.5 text-xs sm:grid-cols-3">
          <div>
            <div className="text-slate-400">Driver Level</div>
            <div className="text-base font-black text-white">LVL {saveData.profile.level}</div>
          </div>
          <div>
            <div className="text-slate-400">Owned Buses</div>
            <div className="text-base font-black text-emerald-400">{saveData.ownedBusIds.length} / 5</div>
          </div>
          <div>
            <div className="text-slate-400">Balance</div>
            <div className="text-base font-black text-amber-400">BDT {saveData.currencyBDT.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-slate-400">Trips Completed</div>
            <div className="text-base font-black text-white">{saveData.profile.completedTrips}</div>
          </div>
          <div>
            <div className="text-slate-400">Total Distance</div>
            <div className="text-base font-black text-white">{saveData.profile.totalDistanceKm.toFixed(1)} km</div>
          </div>
          <div>
            <div className="text-slate-400">Passengers</div>
            <div className="text-base font-black text-white">{saveData.profile.passengersCarried}</div>
          </div>
        </div>

        {feedback && <div className="text-xs font-semibold text-emerald-400">{feedback}</div>}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-black text-white hover:bg-emerald-500"
          >
            <Save className="h-4 w-4" /> SAVE PROFILE
          </button>
          <button
            type="button"
            onClick={() => {
              onResetSave();
              setDriverName('Captain BD');
              setCompanyName('Bengal Express Lines');
              setFeedback('Save data reset to defaults.');
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-900/60"
          >
            <Trash2 className="h-4 w-4" /> RESET SAVE
          </button>
        </div>
      </form>
    </div>
  );
}
