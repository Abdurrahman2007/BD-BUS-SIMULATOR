# BD BUS SIMULATOR — Web 3D Edition (Stage 1 Dashboard Engine)

Realistic 3D Bangladesh Bus Simulation Dashboard built with **React + Vite + Tailwind CSS + Three.js** so you can preview it directly on Android Termux or PC via `npm run dev` and deploy live on **Vercel**.

## Highlights
- **Realistic Three.js PBR Graphics**: ACES Filmic tone mapping, `RoomEnvironment` Image-Based Lighting (IBL), automotive clearcoat paint (`MeshPhysicalMaterial`), reflective dark-tinted windows with visible interior seats & steering wheel, glowing LED route boards, soft shadows, procedural wet/dry asphalt highway textures, and live weather (Clear Sunny, Monsoon Rain with 3D rain particles, Foggy Morning, Night Highway).
- **Complete Stage 1 Dashboard Flow**: Splash -> Loading -> Main Menu -> Play Flow (Game Modes -> 9 Bangladesh Maps -> Routes -> Mission Briefing -> Interactive 3D Highway Preview + Pause Menu) -> Garage -> Bus Shop -> Live 3D Bus Customization -> Player Profile -> Settings.
- **Persistent Save System**: Automatic `localStorage` persistence for BDT currency, owned buses, paint/upgrades, driver profile, and graphics/audio/control settings.
- **Mobile + PC Ready**: Responsive landscape safe-area layout, touch orbit controls, keyboard `ESC` navigation, and synthesized Web Audio UI & highway air-horn SFX.

## Run Locally (Termux / PC)

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repository to `Abdurrahman2007/BD-BUS-SIMULATOR`.
2. Import the repo on [vercel.com](https://vercel.com) (Vite framework is auto-detected via `vercel.json`).
3. Click **Deploy**.
