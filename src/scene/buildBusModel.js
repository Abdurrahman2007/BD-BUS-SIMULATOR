import * as THREE from 'three';
import { createLedBoardTexture, createPlateTexture } from './textures';

/**
 * Constructs a detailed PBR realistic 3D coach/local/double-decker bus using
 * MeshPhysicalMaterial clearcoat automotive paint, reflective tinted glass,
 * multi-spoke chrome rims, interior seats/cockpit, mirrors, wipers, and glowing LED lights.
 */
export function buildRealisticBus(busData, customization) {
  const root = new THREE.Group();
  root.name = 'RealisticBusRoot';

  const length = (busData?.length || 12.0) * 0.56; // ~6.7 units
  const height = (busData?.height || 3.4) * 0.56;  // ~1.9 - 2.38 units
  const width = 1.72;
  const isDouble = Boolean(busData?.isDoubleDecker);
  const hasAC = Boolean(busData?.hasAC);

  const bodyColor = new THREE.Color(customization?.bodyColor || busData?.defaultBodyColor || '#0ea5d8');
  const accentColor = new THREE.Color(customization?.accentColor || busData?.defaultAccentColor || '#f5b81d');
  const headlightsOn = customization?.headlightsOn !== false;
  const ledEnabled = customization?.ledEnabled !== false;

  // Realistic PBR Materials
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    metalness: 0.42,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.4
  });

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: accentColor,
    metalness: 0.25,
    roughness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1
  });

  const darkChassisMat = new THREE.MeshStandardMaterial({
    color: '#11161f',
    metalness: 0.35,
    roughness: 0.72
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#071019',
    metalness: 0.15,
    roughness: 0.04,
    clearcoat: 1.0,
    reflectivity: 1.0,
    transparent: true,
    opacity: 0.82,
    envMapIntensity: 1.8
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.94,
    roughness: 0.12,
    envMapIntensity: 1.6
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: '#121316',
    metalness: 0.05,
    roughness: 0.86
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: headlightsOn ? '#fffbeb' : '#64748b',
    emissive: headlightsOn ? '#fef3c7' : '#000000',
    emissiveIntensity: headlightsOn ? 3.2 : 0,
    roughness: 0.1
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: headlightsOn ? 2.4 : 0.6,
    roughness: 0.15
  });

  const indicatorMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#f59e0b',
    emissiveIntensity: 1.4,
    roughness: 0.2
  });

  const addBox = (w, h, d, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  // 1. Undercarriage & Front/Rear Bumpers
  addBox(width * 0.96, 0.26, length * 0.98, darkChassisMat, 0, 0.44, 0);
  addBox(width * 1.02, 0.34, 0.28, paintMat, 0, 0.62, length * 0.505);
  addBox(width * 1.02, 0.32, 0.24, darkChassisMat, 0, 0.58, -length * 0.50);

  // 2. Lower Body & Luggage Bays
  const lowerH = height * 0.46;
  addBox(width, lowerH, length, paintMat, 0, 0.56 + lowerH * 0.5, 0);

  // Sculpted Luggage Bay Seams
  for (let i = -1; i <= 1; i++) {
    addBox(0.02, lowerH * 0.72, 0.03, darkChassisMat, width * 0.502, 0.56 + lowerH * 0.48, i * (length * 0.22), false);
    addBox(0.02, lowerH * 0.72, 0.03, darkChassisMat, -width * 0.502, 0.56 + lowerH * 0.48, i * (length * 0.22), false);
  }

  // 3. Upper Window Pillars & Interior Cabin Shell (visible through tinted glass)
  const upperBaseY = 0.56 + lowerH;
  const upperH = height * 0.52;
  addBox(width * 0.86, upperH * 0.85, length * 0.88, new THREE.MeshStandardMaterial({ color: '#1b2230', roughness: 0.9 }), 0, upperBaseY + upperH * 0.44, -0.05, false);

  // Visible Interior Coach Seats & Driver Steering Wheel
  const seatMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 });
  for (let s = 0; s < 6; s++) {
    const sz = -length * 0.34 + s * (length * 0.12);
    addBox(0.45, 0.42, 0.22, seatMat, -0.45, upperBaseY + 0.14, sz, false);
    addBox(0.45, 0.42, 0.22, seatMat, 0.45, upperBaseY + 0.14, sz, false);
  }
  // Driver Dashboard & Steering Wheel
  addBox(width * 0.84, 0.28, 0.36, darkChassisMat, 0, upperBaseY + 0.05, length * 0.41, false);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 10, 24), darkChassisMat);
  steerWheel.position.set(0.42, upperBaseY + 0.22, length * 0.36);
  steerWheel.rotation.x = Math.PI * 0.35;
  root.add(steerWheel);

  // 4. Reflective Panoramic Windshield & Side Windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, upperH * 0.94, 0.05), glassMat);
  windshield.position.set(0, upperBaseY + upperH * 0.46, length * 0.495);
  windshield.rotation.x = -0.08;
  root.add(windshield);

  addBox(0.04, upperH * 0.86, length * 0.92, glassMat, width * 0.492, upperBaseY + upperH * 0.46, -0.02, false);
  addBox(0.04, upperH * 0.86, length * 0.92, glassMat, -width * 0.492, upperBaseY + upperH * 0.46, -0.02, false);
  addBox(width * 0.9, upperH * 0.7, 0.04, glassMat, 0, upperBaseY + upperH * 0.48, -length * 0.498, false);

  // Window Mullion Pillars
  const pillarCount = 6;
  for (let p = 0; p <= pillarCount; p++) {
    const pz = -length * 0.46 + (p / pillarCount) * (length * 0.90);
    addBox(0.05, upperH * 0.92, 0.08, darkChassisMat, width * 0.498, upperBaseY + upperH * 0.46, pz, false);
    addBox(0.05, upperH * 0.92, 0.08, darkChassisMat, -width * 0.498, upperBaseY + upperH * 0.46, pz, false);
  }

  // Double-Decker Mid Divider Strip
  if (isDouble) {
    addBox(width * 1.01, 0.16, length * 0.99, paintMat, 0, upperBaseY + upperH * 0.46, 0);
  }

  // 5. Aerodynamic Roof Cap & AC Condenser Unit
  const roofY = upperBaseY + upperH;
  addBox(width * 0.98, 0.16, length * 0.99, paintMat, 0, roofY + 0.06, 0);
  const roofBevel = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.48, width * 0.48, length * 0.96, 16, 1, false, 0, Math.PI),
    paintMat
  );
  roofBevel.rotation.z = Math.PI / 2;
  roofBevel.rotation.y = Math.PI / 2;
  roofBevel.scale.set(0.18, 1, 1);
  roofBevel.position.set(0, roofY + 0.12, 0);
  roofBevel.castShadow = true;
  root.add(roofBevel);

  if (hasAC) {
    const acPod = addBox(width * 0.62, 0.22, length * 0.44, new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.25, roughness: 0.3 }), 0, roofY + 0.24, 0.15);
    addBox(width * 0.52, 0.05, length * 0.36, darkChassisMat, 0, roofY + 0.35, 0.15, false);
    acPod.castShadow = true;
  }

  // 6. Signature Livery Accent Stripes
  addBox(0.025, 0.18, length * 0.95, accentMat, width * 0.504, 0.94, 0, false);
  addBox(0.025, 0.18, length * 0.95, accentMat, -width * 0.504, 0.94, 0, false);
  addBox(width * 0.96, 0.14, 0.03, accentMat, 0, 0.94, length * 0.506, false);

  // 7. LED Route Nameplate & License Plate
  const ledTex = createLedBoardTexture(busData?.routeSign, ledEnabled);
  const ledMat = new THREE.MeshStandardMaterial({
    map: ledTex,
    emissive: ledEnabled ? '#f59e0b' : '#000000',
    emissiveMap: ledTex,
    emissiveIntensity: ledEnabled ? 1.8 : 0
  });
  addBox(width * 0.72, 0.16, 0.03, ledMat, 0, roofY - 0.12, length * 0.495, false);

  const plateTex = createPlateTexture(busData?.plate);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35 });
  addBox(0.46, 0.12, 0.02, plateMat, 0, 0.56, length * 0.65 - length * 0.135, false);
  addBox(0.46, 0.12, 0.02, plateMat, 0, 0.62, -length * 0.515, false);

  // 8. Front Chrome Grille, Headlights, Taillights & Roof Marker LEDs
  for (let g = 0; g < 3; g++) {
    addBox(width * 0.48, 0.035, 0.04, chromeMat, 0, 0.70 + g * 0.075, length * 0.51, false);
  }
  addBox(0.32, 0.14, 0.06, headlightMat, -width * 0.34, 0.74, length * 0.508, false);
  addBox(0.32, 0.14, 0.06, headlightMat, width * 0.34, 0.74, length * 0.508, false);
  addBox(0.14, 0.06, 0.05, indicatorMat, -width * 0.44, 0.74, length * 0.506, false);
  addBox(0.14, 0.06, 0.05, indicatorMat, width * 0.44, 0.74, length * 0.506, false);

  // Rear Taillights
  addBox(0.18, 0.34, 0.05, taillightMat, -width * 0.40, 0.92, -length * 0.505, false);
  addBox(0.18, 0.34, 0.05, taillightMat, width * 0.40, 0.92, -length * 0.505, false);

  // Roof Corner Marker Lights
  addBox(0.10, 0.05, 0.05, indicatorMat, -width * 0.42, roofY + 0.08, length * 0.49, false);
  addBox(0.10, 0.05, 0.05, indicatorMat, width * 0.42, roofY + 0.08, length * 0.49, false);

  // 9. Twin Aerodynamic Side Mirrors & Windshield Wipers
  [-1, 1].forEach((side) => {
    addBox(0.24, 0.04, 0.18, darkChassisMat, side * (width * 0.56), upperBaseY + upperH * 0.65, length * 0.46, false);
    addBox(0.08, 0.30, 0.14, paintMat, side * (width * 0.66), upperBaseY + upperH * 0.54, length * 0.50, true);
    addBox(0.02, 0.24, 0.10, chromeMat, side * (width * 0.65), upperBaseY + upperH * 0.54, length * 0.425, false);
  });

  const wipers = [];
  [-0.28, 0.28].forEach((wx) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, upperBaseY + 0.06, length * 0.515);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 0.02), darkChassisMat);
    arm.position.set(0, 0.24, 0);
    pivot.add(arm);
    root.add(pivot);
    wipers.push(pivot);
  });

  // 10. Multi-Spoke Wheels with Tires & Chrome Alloy Rims
  const wheels = [];
  const createWheel = (x, z) => {
    const wg = new THREE.Group();
    wg.position.set(x, 0.43, z);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.26, 28), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    wg.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.275, 20), chromeMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.29, 14), darkChassisMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    root.add(wg);
    wheels.push(wg);
  };

  const frontZ = length * 0.31;
  const rearZ = -length * 0.28;
  createWheel(-width * 0.47, frontZ);
  createWheel(width * 0.47, frontZ);
  createWheel(-width * 0.47, rearZ);
  createWheel(width * 0.47, rearZ);
  if (busData?.id === 'bus_coxs_luxury') {
    createWheel(-width * 0.47, rearZ - 0.95);
    createWheel(width * 0.47, rearZ - 0.95);
  }

  // Real Headlight SpotLights (visible in Night & Rain)
  const headLights = [];
  if (headlightsOn) {
    [-0.58, 0.58].forEach((lx) => {
      const spot = new THREE.SpotLight('#fff4d6', 18, 28, Math.PI / 5.2, 0.45, 1.4);
      spot.position.set(lx, 0.78, length * 0.52);
      spot.target.position.set(lx * 0.8, 0.1, length * 0.52 + 12);
      root.add(spot);
      root.add(spot.target);
      headLights.push(spot);
    });
  }

  root.userData = { wheels, wipers, headLights };
  return root;
}
