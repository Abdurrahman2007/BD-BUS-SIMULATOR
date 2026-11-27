import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BUSES, MAPS, ROUTES } from './data/catalog';
import { createDefaultSave, getBusCustomization, loadSaveData, persistSaveData } from './state/saveManager';
import { soundEngine } from './state/soundEngine';
import BusShowcase3D from './scene/BusShowcase3D';
import SplashScreen from './components/SplashScreen';
import LoadingOverlay from './components/LoadingOverlay';
import TopHUD from './components/TopHUD';
import MainMenuPanel from './components/MainMenuPanel';
import GaragePanel from './components/GaragePanel';
import BusShopPanel from './components/BusShopPanel';
import BusCustomizationPanel from './components/BusCustomizationPanel';
import ProfilePanel from './components/ProfilePanel';
import { GameModePanel, MapSelectionPanel, RouteSelectionPanel, MissionBriefingPanel } from './components/PlayFlowPanels';
import SettingsPanel from './components/SettingsPanel';
import GameplayStubHUD from './components/GameplayStubHUD';

const WEATHERS = ['ClearSunny', 'MonsoonRain', 'FoggyMorning', 'NightHighway'];
const CAMERA_MODES = ['RearChase', 'Cockpit', 'SideTrack', 'Front', 'Orbit'];

export default function App() {
  const [saveData, setSaveData] = useState(() => loadSaveData());
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState({ visible: false, label: '', progress: 0 });

  const [screenStack, setScreenStack] = useState(['MainMenu']);
  const activeScreen = screenStack[screenStack.length - 1];

  const [previewBusId, setPreviewBusId] = useState(saveData.selectedBusId);
  const [gameMode, setGameMode] = useState('Career');
  const [selectedMap, setSelectedMap] = useState(MAPS[8]); // Padma Bridge
  const [selectedRoute, setSelectedRoute] = useState(ROUTES[8]);

  // Driving Controls & Camera State
  const [cameraMode, setCameraMode] = useState('RearChase');
  const [wipersActive, setWipersActive] = useState(false);
  const [engineOn, setEngineOn] = useState(true);
  const [gear, setGear] = useState('D');
  const [telemetry, setTelemetry] = useState({ speedKmh: 0, rpm: 700, fuel: 94 });
  const controlInputRef = useRef({ throttle: 0, brake: 0, steer: 0 });

  useEffect(() => {
    persistSaveData(saveData);
    soundEngine.updateVolumes(saveData.settings.masterVolume, saveData.settings.sfxVolume);
  }, [saveData]);

  useEffect(() => {
    if (activeScreen === 'MainMenu' || activeScreen === 'Gameplay') {
      setPreviewBusId(saveData.selectedBusId);
    }
  }, [activeScreen, saveData.selectedBusId]);

  const goBack = useCallback(() => {
    soundEngine.playClick();
    setScreenStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !showSplash && activeScreen !== 'MainMenu' && activeScreen !== 'Gameplay') {
        goBack();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeScreen, showSplash, goBack]);

  const navigateTo = useCallback((nextScreen) => {
    soundEngine.playClick();
    setScreenStack((prev) => [...prev, nextScreen]);
  }, []);

  const runLoadingTransition = useCallback((label, onDone) => {
    setLoading({ visible: true, label, progress: 12 });
    let p = 12;
    const timer = setInterval(() => {
      p += 22;
      if (p >= 100) {
        clearInterval(timer);
        setLoading({ visible: true, label: 'Ready', progress: 100 });
        setTimeout(() => {
          setLoading({ visible: false, label: '', progress: 0 });
          onDone();
        }, 160);
      } else {
        setLoading({ visible: true, label, progress: p });
      }
    }, 100);
  }, []);

  const displayedBus = useMemo(
    () => BUSES.find((b) => b.id === previewBusId) || BUSES[0],
    [previewBusId]
  );

  const displayedCustomization = useMemo(
    () => getBusCustomization(saveData, displayedBus.id),
    [saveData, displayedBus.id]
  );

  const handleEquipBus = useCallback((busId) => {
    soundEngine.playClick();
    setSaveData((prev) => ({ ...prev, selectedBusId: busId }));
  }, []);

  const handleBuyBus = useCallback(
    (bus) => {
      if (saveData.ownedBusIds.includes(bus.id)) return true;
      if (saveData.currencyBDT < bus.priceBDT) {
        soundEngine.playError();
        return false;
      }
      soundEngine.playPurchase();
      setSaveData((prev) => ({
        ...prev,
        currencyBDT: prev.currencyBDT - bus.priceBDT,
        ownedBusIds: [...prev.ownedBusIds, bus.id],
        selectedBusId: bus.id
      }));
      return true;
    },
    [saveData.currencyBDT, saveData.ownedBusIds]
  );

  const handleUpdateCustom = useCallback((busId, patch) => {
    soundEngine.playClick();
    setSaveData((prev) => {
      const curr = getBusCustomization(prev, busId);
      return {
        ...prev,
        customizations: {
          ...prev.customizations,
          [busId]: { ...curr, ...patch }
        }
      };
    });
  }, []);

  const handleUpgrade = useCallback(
    (busId, part, cost) => {
      const curr = getBusCustomization(saveData, busId);
      if (curr[part] >= 5) {
        soundEngine.playError();
        return { ok: false, message: 'Already at Max Level (5/5).' };
      }
      if (saveData.currencyBDT < cost) {
        soundEngine.playError();
        return { ok: false, message: `Insufficient BDT. Need BDT ${cost.toLocaleString()}.` };
      }
      soundEngine.playPurchase();
      setSaveData((prev) => {
        const latest = getBusCustomization(prev, busId);
        return {
          ...prev,
          currencyBDT: prev.currencyBDT - cost,
          customizations: {
            ...prev.customizations,
            [busId]: { ...latest, [part]: latest[part] + 1 }
          }
        };
      });
      return { ok: true, message: `${part === 'engineLevel' ? 'Engine' : 'Brakes'} upgraded.` };
    },
    [saveData]
  );

  const handleSaveProfile = useCallback((driverName, companyName) => {
    soundEngine.playClick();
    setSaveData((prev) => ({
      ...prev,
      profile: { ...prev.profile, driverName, companyName }
    }));
  }, []);

  const handleResetSave = useCallback(() => {
    soundEngine.playClick();
    const fresh = createDefaultSave();
    setSaveData(fresh);
    setPreviewBusId(fresh.selectedBusId);
  }, []);

  const handleSaveSettings = useCallback((nextSettings) => {
    soundEngine.playClick();
    setSaveData((prev) => ({ ...prev, settings: { ...prev.settings, ...nextSettings } }));
  }, []);

  const handleCycleWeather = useCallback(() => {
    soundEngine.playClick();
    setSaveData((prev) => {
      const idx = WEATHERS.indexOf(prev.settings.weather);
      const next = WEATHERS[(idx + 1) % WEATHERS.length];
      return { ...prev, settings: { ...prev.settings, weather: next } };
    });
  }, []);

  const handleCycleCamera = useCallback(() => {
    soundEngine.playClick();
    setCameraMode((curr) => {
      const idx = CAMERA_MODES.indexOf(curr);
      return CAMERA_MODES[(idx + 1) % CAMERA_MODES.length];
    });
  }, []);

  const launchGameplayPreview = useCallback(() => {
    soundEngine.playClick();
    runLoadingTransition(`Loading ${selectedRoute?.name || 'Bangladesh Highway'}...`, () => {
      controlInputRef.current = { throttle: 0, brake: 0, steer: 0 };
      setEngineOn(true);
      setGear('D');
      setCameraMode('RearChase');
      setWipersActive(selectedMap?.weather === 'MonsoonRain');
      setSaveData((prev) => ({
        ...prev,
        settings: { ...prev.settings, weather: selectedMap?.weather || prev.settings.weather }
      }));
      setScreenStack(['MainMenu', 'Gameplay']);
    });
  }, [runLoadingTransition, selectedMap, selectedRoute]);

  const returnToMainMenu = useCallback(() => {
    runLoadingTransition('Returning to BD Bus Garage...', () => {
      controlInputRef.current = { throttle: 0, brake: 0, steer: 0 };
      setCameraMode('RearChase');
      setScreenStack(['MainMenu']);
    });
  }, [runLoadingTransition]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070b12]">
      <BusShowcase3D
        busData={displayedBus}
        customization={displayedCustomization}
        activeScreen={activeScreen}
        graphicsPreset={saveData.settings.graphicsPreset}
        shadowsEnabled={saveData.settings.shadowsEnabled}
        weather={saveData.settings.weather}
        isDriving={activeScreen === 'Gameplay'}
        cameraMode={cameraMode}
        wipersActive={wipersActive}
        engineOn={engineOn}
        gear={gear}
        controlInputRef={controlInputRef}
        onTelemetry={setTelemetry}
      />

      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      <LoadingOverlay visible={loading.visible} label={loading.label} progress={loading.progress} />

      {!showSplash && activeScreen !== 'Gameplay' && (
        <TopHUD
          saveData={saveData}
          activeScreen={activeScreen}
          onBack={goBack}
          onCycleWeather={handleCycleWeather}
        />
      )}

      {!showSplash && activeScreen === 'MainMenu' && (
        <MainMenuPanel
          activeBus={BUSES.find((b) => b.id === saveData.selectedBusId) || BUSES[0]}
          onNavigate={navigateTo}
          onResetDemo={() => setShowSplash(true)}
        />
      )}

      {!showSplash && activeScreen === 'Garage' && (
        <GaragePanel
          saveData={saveData}
          onPreviewBus={setPreviewBusId}
          onEquipBus={handleEquipBus}
          onNavigate={navigateTo}
        />
      )}

      {!showSplash && activeScreen === 'BusShop' && (
        <BusShopPanel
          saveData={saveData}
          onPreviewBus={setPreviewBusId}
          onBuyBus={handleBuyBus}
          onEquipBus={handleEquipBus}
        />
      )}

      {!showSplash && activeScreen === 'BusCustomization' && (
        <BusCustomizationPanel
          activeBus={displayedBus}
          customization={displayedCustomization}
          onUpdateCustom={handleUpdateCustom}
          onUpgrade={handleUpgrade}
        />
      )}

      {!showSplash && activeScreen === 'PlayerProfile' && (
        <ProfilePanel
          saveData={saveData}
          onSaveProfile={handleSaveProfile}
          onResetSave={handleResetSave}
        />
      )}

      {!showSplash && activeScreen === 'GameModes' && (
        <GameModePanel
          onSelectMode={(mode) => {
            setGameMode(mode);
            navigateTo('MapSelection');
          }}
        />
      )}

      {!showSplash && activeScreen === 'MapSelection' && (
        <MapSelectionPanel
          selectedMapId={selectedMap?.id}
          onSelectMap={(map) => {
            setSelectedMap(map);
            const firstRoute = ROUTES.find((r) => r.mapId === map.id) || ROUTES[0];
            setSelectedRoute(firstRoute);
            navigateTo('RouteSelection');
          }}
        />
      )}

      {!showSplash && activeScreen === 'RouteSelection' && (
        <RouteSelectionPanel
          selectedMap={selectedMap}
          onSelectRoute={(route) => {
            setSelectedRoute(route);
            navigateTo('MissionBriefing');
          }}
        />
      )}

      {!showSplash && activeScreen === 'MissionBriefing' && (
        <MissionBriefingPanel
          activeBus={BUSES.find((b) => b.id === saveData.selectedBusId) || BUSES[0]}
          gameMode={gameMode}
          selectedMap={selectedMap}
          selectedRoute={selectedRoute}
          onLaunch={launchGameplayPreview}
        />
      )}

      {!showSplash && activeScreen === 'Settings' && (
        <SettingsPanel settings={saveData.settings} onSaveSettings={handleSaveSettings} />
      )}

      {!showSplash && activeScreen === 'Gameplay' && (
        <GameplayStubHUD
          activeBus={displayedBus}
          gameMode={gameMode}
          selectedMap={selectedMap}
          selectedRoute={selectedRoute}
          cameraMode={cameraMode}
          onCycleCamera={handleCycleCamera}
          wipersActive={wipersActive}
          onToggleWipers={() => setWipersActive((v) => !v)}
          headlightsOn={displayedCustomization.headlightsOn}
          onToggleHeadlights={() =>
            handleUpdateCustom(displayedBus.id, { headlightsOn: !displayedCustomization.headlightsOn })
          }
          engineOn={engineOn}
          onToggleEngine={() => setEngineOn((e) => !e)}
          gear={gear}
          onSetGear={setGear}
          telemetry={telemetry}
          controlInputRef={controlInputRef}
          onRestart={launchGameplayPreview}
          onReturnToMenu={returnToMainMenu}
        />
      )}
    </div>
  );
}
