# BD BUS SIMULATOR

Realistic 3D Bangladesh Bus Driving Simulation Game built in **Unity 3D (URP)** with C# for **Android (Landscape)** and **Windows PC**.

## Current Milestone: Stage 1 — Dashboard Engine (Complete)

Stage 1 delivers the full, functional Dashboard Engine, project architecture, save system, 3D bus showcase stage, and cross-platform responsive UI without fake buttons or broken navigation.

### Included Systems
- **Startup & Loading Flow**: `00_Splash` -> persistent async `LoadingScreenController` -> `01_MainMenu` -> `02_GameplayStub`
- **3D Main Menu & Garage Showcase**: URP PBR studio stage with rotating turntable, smooth camera presets, mouse/touch drag orbit, and live paint/accent/LED customization preview
- **Full Navigation Stack**: `UINavigationManager` with back-stack history and `ESC` / Android Back key support across all 10 panels:
  1. Main Menu (Play, Garage, Bus Shop, Profile, Settings, Exit)
  2. Garage (Owned bus carousel, specs, Equip, Customize, Shop)
  3. Bus Shop (5 Bangladesh bus classes with real BDT purchase & equip)
  4. Bus Customization (Live 3D body paint, accent stripes, LED nameplate, Engine & Brake upgrades)
  5. Player Profile (Editable Driver Name & Company Name, Career stats, Reset Save)
  6. Game Modes (Career, Free Drive, Passenger Transport, Time Challenge, Multiplayer architecture stub)
  7. Map Selection (All 9 Bangladesh regions: Dhaka, Chittagong, Sylhet, Cox's Bazar, Rajshahi, Khulna, Rural Bangladesh, National Highways, Padma Bridge)
  8. Route Selection (Dedicated routes per map with terminals, distance, rewards, and briefing notes)
  9. Mission Briefing (Full pre-drive summary + Launch Gameplay)
  10. Settings (URP Graphics Preset, FPS, Shadows, PC Resolution/Fullscreen, Master/Music/SFX volume, Control Scheme, Sensitivity, Auto Gear)
- **Pause Menu**: Working pause overlay in `02_GameplayStub` (Resume, Restart Route, Return to Main Menu)
- **Save & Load System**: Atomic JSON persistence in `Application.persistentDataPath/bd_bus_sim_save.json`
- **Android + PC Responsive Interface**: `SafeAreaFitter` for mobile notches + `PlatformUIAdapter` + `CanvasScaler` (1920x1080 landscape reference)
- **Stage 2 Ready**: `IBusController` interface contract pre-defined for full bus physics, cockpit gauges, wipers, lights, doors, and fuel.

## Quick Start (Unity 2022.3 LTS or Unity 6 — URP)

1. Extract this archive into your cloned `Abdurrahman2007/BD-BUS-SIMULATOR` repository folder.
2. Open Unity Hub -> **Add project from disk** -> select `BD-BUS-SIMULATOR` (or create a fresh **3D (URP)** project and copy `Assets/` and `.gitignore` into it).
3. Wait for Unity to compile the C# scripts.
4. In the Unity top menu bar, click:
   **`BD Bus Simulator -> Build Stage 1 Dashboard Scenes`**
5. Press **Play** in `00_Splash.unity` to test the entire Dashboard Engine end-to-end.

See `ARCHITECTURE_AND_SETUP.md` for full architecture details, URP realistic graphics configuration, Git push commands, and the Missing Assets & Dependencies checklist.
