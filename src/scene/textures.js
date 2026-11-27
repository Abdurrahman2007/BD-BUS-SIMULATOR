import * as THREE from 'three';

/**
 * Generates realistic multi-lane Bangladesh highway asphalt (albedo, bump, roughness)
 * with worn wheel tracks, dashed lane lines, zebra crosswalks, and wet rain puddles.
 */
export function createAsphaltTextures(isWet = false) {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = isWet ? '#1a1f27' : '#2c313a';
  ctx.fillRect(0, 0, size, size);

  // Subtle asphalt aggregate noise
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 30;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle longitudinal tire wear grooves across 4 lanes
  const laneCenters = [150, 380, 644, 874];
  ctx.fillStyle = isWet ? 'rgba(8, 12, 18, 0.35)' : 'rgba(14, 17, 22, 0.22)';
  laneCenters.forEach((cx) => {
    ctx.fillRect(cx - 48, 0, 26, size);
    ctx.fillRect(cx + 22, 0, 26, size);
  });

  // Solid outer shoulder lines
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.fillRect(28, 0, 14, size);
  ctx.fillRect(size - 42, 0, 14, size);

  // Double amber center divider
  ctx.fillStyle = 'rgba(245, 184, 29, 0.90)';
  ctx.fillRect(size / 2 - 14, 0, 10, size);
  ctx.fillRect(size / 2 + 4, 0, 10, size);

  // Dashed lane separators
  ctx.fillStyle = 'rgba(236, 242, 248, 0.82)';
  for (let y = 0; y < size; y += 140) {
    ctx.fillRect(265, y + 18, 10, 74);
    ctx.fillRect(749, y + 18, 10, 74);
  }

  // Periodic crosswalk bars at top of tile
  ctx.fillStyle = 'rgba(236, 242, 248, 0.72)';
  for (let x = 68; x < size - 68; x += 48) {
    if (Math.abs(x - size / 2) > 22) {
      ctx.fillRect(x, 24, 26, 92);
    }
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(1, 16);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  // Wet puddle roughness map (dark = glossy mirror-like water, light = dry matte asphalt)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rctx = roughCanvas.getContext('2d');
  rctx.fillStyle = isWet ? '#4a4a4a' : '#d2d2d2';
  rctx.fillRect(0, 0, 512, 512);
  const puddleCount = isWet ? 70 : 18;
  for (let i = 0; i < puddleCount; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rx = 20 + Math.random() * 75;
    const ry = 35 + Math.random() * 110;
    const grad = rctx.createRadialGradient(x, y, 4, x, y, Math.max(rx, ry));
    grad.addColorStop(0, isWet ? 'rgba(8,8,8,0.92)' : 'rgba(175,175,175,0.4)');
    grad.addColorStop(1, 'rgba(180,180,180,0)');
    rctx.fillStyle = grad;
    rctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  }
  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(1, 16);

  return { colorTex, roughTex };
}

/**
 * Generates a high-resolution Bangladeshi luxury intercity coach side livery texture
 * with sweeping curved aero ribbons, luggage bay seams, metallic accents, and clean BD branding.
 */
export function createCoachLiveryTexture(bodyHex, accentHex, busName = 'BD EXPRESS') {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Base metallic pearl white upper + primary body lower blend
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#f4f7fb');
  baseGrad.addColorStop(0.32, '#e8eef5');
  baseGrad.addColorStop(0.35, bodyHex);
  baseGrad.addColorStop(1, bodyHex);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Sweeping dynamic wave swoosh #1 (dark navy contrast)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.52);
  ctx.bezierCurveTo(w * 0.28, h * 0.32, w * 0.62, h * 0.88, w, h * 0.56);
  ctx.lineTo(w, h * 0.74);
  ctx.bezierCurveTo(w * 0.60, h * 0.98, w * 0.25, h * 0.48, 0, h * 0.68);
  ctx.closePath();
  ctx.fill();

  // Sweeping dynamic wave swoosh #2 (accent gold/red/white ribbon)
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  ctx.bezierCurveTo(w * 0.30, h * 0.42, w * 0.64, h * 0.94, w, h * 0.64);
  ctx.lineTo(w, h * 0.72);
  ctx.bezierCurveTo(w * 0.62, h * 1.0, w * 0.28, h * 0.54, 0, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Secondary pearl highlight ribbon
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.54);
  ctx.bezierCurveTo(w * 0.35, h * 0.36, w * 0.68, h * 0.80, w * 0.96, h * 0.50);
  ctx.lineTo(w * 0.96, h * 0.54);
  ctx.bezierCurveTo(w * 0.68, h * 0.84, w * 0.35, h * 0.41, w * 0.08, h * 0.58);
  ctx.closePath();
  ctx.fill();

  // Luggage compartment panel seams & chrome latch handles
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = 3;
  [0.24, 0.42, 0.60, 0.76].forEach((xFrac) => {
    const x = w * xFrac;
    ctx.beginPath();
    ctx.moveTo(x, h * 0.58);
    ctx.lineTo(x, h * 0.95);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 12, h * 0.82, 22, 7);
  });

  // Rear engine intake louvers
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(w * 0.04, h * 0.66 + i * 16, 95, 8);
  }

  // Coach brand typography
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 8;
  ctx.font = '900 34px sans-serif';
  ctx.fillText(busName.toUpperCase(), w * 0.34, h * 0.49);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = accentHex;
  ctx.fillText('BANGLADESH LUXURY INTERCITY', w * 0.34, h * 0.54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createLedBoardTexture(text, enabled = true) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#07090e';
  ctx.fillRect(0, 0, 512, 96);

  if (enabled) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text || 'DHAKA - PADMA BRIDGE', 256, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlateTexture(plateText) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 58);
  ctx.fillStyle = '#0e7a52';
  ctx.fillRect(6, 6, 26, 52);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText || 'DHAKA METRO-BA 15-8821', 142, 33);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates realistic Dhaka glass office tower or colorful Bangladesh commercial shop facades.
 */
export function createBuildingFacadeTexture(style = 'glass', baseColor = '#0f766e') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (style === 'glass') {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#1e3a5f');
    g.addColorStop(1, '#0f2942');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 16; y < 500; y += 54) {
      for (let x = 14; x < 500; x += 62) {
        const lit = Math.random() > 0.35;
        ctx.fillStyle = lit ? 'rgba(147, 197, 253, 0.55)' : 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(x, y, 48, 38);
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, y + 42, 512, 8);
    }
  } else {
    // Colorful South Asian roadside commercial building with windows & shopfront
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);
    // Trim bands
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 238, 512, 16);
    // Upper windows
    for (let x = 36; x < 460; x += 116) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 60, 74, 128);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 6;
      ctx.strokeRect(x, 60, 74, 128);
    }
    // Ground floor shopfront signboard
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(18, 268, 476, 62);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BENGAL HIGHWAY PLAZA & MOTORS', 256, 308);
    // Shop shutters
    ctx.fillStyle = '#334155';
    ctx.fillRect(28, 348, 210, 152);
    ctx.fillRect(274, 348, 210, 152);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHighwaySignTexture(topLine, bottomLine) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(topLine || 'DHAKA - MAWA EXPRESSWAY', 256, 68);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(bottomLine || 'PADMA BRIDGE 14 KM  >>>', 256, 118);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Functional live-updated 3D Cockpit Instrument Cluster (Speedometer, RPM, Fuel, Gear).
 */
export function createCockpitGaugeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, tex };
}

export function drawCockpitGauges(canvas, tex, speedKmh, rpm, gear, headlightsOn, wipersOn) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#070b12';
  ctx.fillRect(0, 0, 512, 192);

  const drawDial = (cx, cy, r, frac, label, valStr, accent) => {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * Math.min(1, Math.max(0, frac)));
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(valStr, cx, cy + 8);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(label, cx, cy + 32);
  };

  drawDial(104, 104, 62, speedKmh / 140, 'KM/H', `${Math.round(speedKmh)}`, '#10b981');
  drawDial(408, 104, 62, rpm / 3000, 'RPM', `${Math.round(rpm)}`, '#f59e0b');

  // Center digital multifunction display
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(194, 24, 124, 144);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(194, 24, 124, 144);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BD COACH', 256, 48);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 40px monospace';
  ctx.fillText(gear || 'D', 256, 98);

  ctx.fillStyle = headlightsOn ? '#38bdf8' : '#334155';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('LIGHTS', 224, 134);
  ctx.fillStyle = wipersOn ? '#10b981' : '#334155';
  ctx.fillText('WIPER', 288, 134);

  // Fuel bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(212, 148, 88, 10);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(212, 148, 72, 10);

  tex.needsUpdate = true;
}
