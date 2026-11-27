import { BUSES } from '../data/catalog';

const STORAGE_KEY = 'bd_bus_simulator_save_v1';

export function createDefaultSave() {
  const isMobile = typeof window !== 'undefined' && (window.innerWidth < 900 || 'ontouchstart' in window);
  return {
    version: 1,
    currencyBDT: 50000,
    selectedBusId: 'bus_dhaka_local',
    ownedBusIds: ['bus_dhaka_local'],
    customizations: {},
    profile: {
      driverName: 'Captain BD',
      companyName: 'Bengal Express Lines',
      level: 1,
      xp: 0,
      completedTrips: 0,
      totalDistanceKm: 0,
      passengersCarried: 0
    },
    settings: {
      graphicsPreset: isMobile ? 'Medium' : 'High',
      targetFps: 60,
      shadowsEnabled: true,
      weather: 'ClearSunny',
      masterVolume: 0.8,
      musicVolume: 0.5,
      sfxVolume: 0.85,
      controlScheme: isMobile ? 'TouchButtons' : 'KeyboardMouse',
      steeringSensitivity: 1.0,
      autoTransmission: true
    }
  };
}

export function loadSaveData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultSave();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      customizations: parsed.customizations || {}
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function getBusCustomization(saveData, busId) {
  const bus = BUSES.find((b) => b.id === busId) || BUSES[0];
  const existing = saveData.customizations?.[bus.id];
  return {
    bodyColor: existing?.bodyColor || bus.defaultBodyColor,
    accentColor: existing?.accentColor || bus.defaultAccentColor,
    ledEnabled: existing?.ledEnabled !== undefined ? existing.ledEnabled : true,
    headlightsOn: existing?.headlightsOn !== undefined ? existing.headlightsOn : true,
    engineLevel: existing?.engineLevel || 1,
    brakeLevel: existing?.brakeLevel || 1
  };
}
