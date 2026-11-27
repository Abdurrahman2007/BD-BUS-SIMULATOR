import * as THREE from 'three';

export function createAsphaltTextures(isWet = false) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  // Deep realistic asphalt base
  ctx.fillStyle = isWet ? '#141820' : '#232830';
  ctx.fillRect(0, 0, size, size);

  // Fine mineral aggregate noise
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 26;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle tire wear tracks & highway markings
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.fillRect(110, 0, 70, size);
  ctx.fillRect(332, 0, 70, size);

  // Crisp Bangladesh highway white edge lines & dashed center line
  ctx.fillStyle = 'rgba(235, 240, 245, 0.78)';
  ctx.fillRect(24, 0, 10, size);
  ctx.fillRect(size - 34, 0, 10, size);

  ctx.fillStyle = 'rgba(245, 184, 29, 0.85)';
  for (let y = 0; y < size; y += 96) {
    ctx.fillRect(size / 2 - 5, y + 12, 10, 52);
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(3, 18);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  // Roughness map (wet road has glossy dark puddles)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rctx = roughCanvas.getContext('2d');
  rctx.fillStyle = isWet ? '#2d2d2d' : '#c4c4c4';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 14 + Math.random() * 38;
    const grad = rctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, isWet ? 'rgba(15,15,15,0.85)' : 'rgba(150,150,150,0.4)');
    grad.addColorStop(1, 'rgba(180,180,180,0)');
    rctx.fillStyle = grad;
    rctx.fillRect(0, 0, 256, 256);
  }
  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(3, 18);

  return { colorTex, roughTex };
}

export function createLedBoardTexture(text, enabled = true) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#080a0f';
  ctx.fillRect(0, 0, 512, 96);

  if (enabled) {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text || 'BD BUS SIMULATOR', 256, 48);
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
  ctx.fillRect(6, 6, 24, 52);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText || 'DHAKA METRO-BA 15-8821', 142, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
