import * as THREE from 'three';
import {
  createCoachLiveryTexture,
  createLedBoardTexture,
  createPlateTexture,
  createCockpitGaugeCanvas,
  drawCockpitGauges
} from './textures';

/**
 * Builds a sculpted, aerodynamic Bangladeshi intercity luxury coach using ExtrudeGeometry
 * curved body profiles, beveled roof/fascia, high-res wave livery PBR materials,
 * deep-dish alloy wheels with front steering pivots, and a functional 3D driver cockpit.
 */
export function buildRealisticBus(busData, customization) {
  const root = new THREE.Group();
  root.name = 'BangladeshiCoachBus';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'SuspensionBody';
  root.add(bodyGroup);

  const length = (busData?.length || 12.2) * 0.58; // ~7.08m scale
  const height = (busData?.height || 3.45) * 0.58; // ~2.0m - 2.46m
  const width = 1.84;
  const halfL = length * 0.5;
  const halfW = width * 0.5;
  const isDouble = Boolean(busData?.isDoubleDecker);
  const hasAC = Boolean(busData?.hasAC);

  const bodyHex = customization?.bodyColor || busData?.defaultBodyColor || '#0ea5d8';
  const accentHex = customization?.accentColor || busData?.defaultAccentColor || '#f5b81d';
  const headlightsOn = customization?.headlightsOn !== false;
  const ledEnabled = customization?.ledEnabled !== false;

  // High-res Bangladesh Livery Clearcoat PBR Material
  const liveryTex = createCoachLiveryTexture(bodyHex, accentHex, busData?.name || 'BD EXPRESS');

  const bodyPaintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(bodyHex),
    metalness: 0.45,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5
  });

  const liverySideMat = new THREE.MeshPhysicalMaterial({
    map: liveryTex,
    metalness: 0.35,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5
  });

  const pearlWhiteMat = new THREE.MeshPhysicalMaterial({
    color: '#f1f5f9',
    metalness: 0.25,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: '#10151e',
    metalness: 0.4,
    roughness: 0.58
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#08131f',
    metalness: 0.12,
    roughness: 0.03,
    clearcoat: 1.0,
    reflectivity: 1.0,
    transparent: true,
    opacity: 0.72,
    envMapIntensity: 2.0
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.96,
    roughness: 0.1,
    envMapIntensity: 1.8
  });

  const tireMat = new THREE.MeshStandardMaterial({ color: '#111317', roughness: 0.88, metalness: 0.04 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.6, roughness: 0.3 });

  const drlMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: headlightsOn ? '#e0f2fe' : '#000000',
    emissiveIntensity: headlightsOn ? 3.5 : 0
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: headlightsOn ? '#fffbeb' : '#64748b',
    emissive: headlightsOn ? '#fef3c7' : '#000000',
    emissiveIntensity: headlightsOn ? 4.2 : 0
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: headlightsOn ? 3.0 : 0.7
  });
  const amberLedMat = new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#f59e0b',
    emissiveIntensity: 2.2
  });

  // 1. SCULPTED AERODYNAMIC COACH SHELL (Curved Side Silhouette via ExtrudeGeometry + Bevel)
  const lowerTopY = 0.52 + height * 0.45;
  const roofY = 0.52 + height;

  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-halfL + 0.12, 0.48);
  lowerShape.lineTo(halfL - 0.18, 0.48);
  // Swept aerodynamic front bumper nose
  lowerShape.quadraticCurveTo(halfL + 0.16, 0.52, halfL + 0.12, lowerTopY);
  lowerShape.lineTo(-halfL + 0.04, lowerTopY);
  // Subtle tapered rear tail
  lowerShape.quadraticCurveTo(-halfL - 0.10, 0.85, -halfL + 0.12, 0.48);

  const extrudeSettings = {
    depth: width - 0.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 5,
    curveSegments: 14
  };
  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, extrudeSettings);
  lowerGeo.translate(0, 0, -(width - 0.16) * 0.5);
  lowerGeo.rotateY(-Math.PI / 2); // Align +X (front of shape) to +Z (forward)
  const lowerMesh = new THREE.Mesh(lowerGeo, bodyPaintMat);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  bodyGroup.add(lowerMesh);

  // Curved Livery Side Cladding Panels (Left & Right) with High-Res Wave Artwork
  const sidePanelH = height * 0.46;
  const sidePanelGeo = new THREE.PlaneGeometry(length * 0.94, sidePanelH);
  [-1, 1].forEach((side) => {
    const p = new THREE.Mesh(sidePanelGeo, liverySideMat);
    p.position.set(side * (halfW + 0.008), 0.54 + sidePanelH * 0.5, -0.02);
    p.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    p.castShadow = true;
    p.receiveShadow = true;
    bodyGroup.add(p);
  });

  // Sculpted Aerodynamic Roof Dome (Curved front brow + rear spoiler cap)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-halfL + 0.02, roofY - 0.14);
  roofShape.lineTo(halfL - 0.12, roofY - 0.14);
  roofShape.quadraticCurveTo(halfL + 0.04, roofY - 0.04, halfL - 0.24, roofY + 0.08);
  roofShape.lineTo(-halfL + 0.18, roofY + 0.08);
  roofShape.quadraticCurveTo(-halfL - 0.08, roofY + 0.05, -halfL + 0.02, roofY - 0.14);

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: width - 0.20,
    bevelEnabled: true,
    bevelThickness: 0.10,
    bevelSize: 0.08,
    bevelSegments: 5
  });
  roofGeo.translate(0, 0, -(width - 0.20) * 0.5);
  roofGeo.rotateY(-Math.PI / 2);
  const roofMesh = new THREE.Mesh(roofGeo, pearlWhiteMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  bodyGroup.add(roofMesh);

  // Sculpted Front Boomerang A-Pillars & Rear C-Pillars (signature modern coach silhouette)
  const windowH = roofY - lowerTopY - 0.08;
  const windowMidY = lowerTopY + windowH * 0.5;
  [-1, 1].forEach((side) => {
    // Sleek angled A-pillar
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.10, windowH + 0.12, 0.18), pearlWhiteMat);
    aPillar.position.set(side * (halfW - 0.04), windowMidY, halfL - 0.05);
    aPillar.rotation.x = -0.14;
    aPillar.castShadow = true;
    bodyGroup.add(aPillar);

    // Sculpted rear C-pillar
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, windowH + 0.10, 0.42), bodyPaintMat);
    cPillar.position.set(side * (halfW - 0.04), windowMidY, -halfL + 0.14);
    cPillar.castShadow = true;
    bodyGroup.add(cPillar);

    // Flush window mullions
    for (let i = 0; i < 6; i++) {
      const mz = -halfL + 0.72 + i * ((length - 1.35) / 5);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.04, windowH, 0.06), darkTrimMat);
      mullion.position.set(side * (halfW - 0.015), windowMidY, mz);
      bodyGroup.add(mullion);
    }

    // Flush Panoramic Tinted Side Glass
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, windowH * 0.96, length * 0.88), glassMat);
    sideGlass.position.set(side * (halfW - 0.025), windowMidY, 0.02);
    bodyGroup.add(sideGlass);
  });

  // Sloped Panoramic Curved-Feel Front Windshield & Rear Glass
  const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, windowH * 1.02, 0.05), glassMat);
  frontWindshield.position.set(0, windowMidY, halfL + 0.02);
  frontWindshield.rotation.x = -0.14;
  bodyGroup.add(frontWindshield);

  const rearBodyUpper = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, windowH, 0.14), pearlWhiteMat);
  rearBodyUpper.position.set(0, windowMidY, -halfL + 0.02);
  rearBodyUpper.castShadow = true;
  bodyGroup.add(rearBodyUpper);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(width * 0.82, windowH * 0.62, 0.04), glassMat);
  rearGlass.position.set(0, windowMidY + 0.08, -halfL - 0.055);
  bodyGroup.add(rearGlass);

  // Double-Decker Mid Deck Band
  if (isDouble) {
    const midBand = new THREE.Mesh(new THREE.BoxGeometry(width * 1.01, 0.15, length * 0.96), bodyPaintMat);
    midBand.position.set(0, lowerTopY + windowH * 0.48, 0);
    bodyGroup.add(midBand);
  }

  // Aerodynamic Roof AC Pod
  if (hasAC) {
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(width * 0.58, 0.22, length * 0.46), pearlWhiteMat);
    acPod.position.set(0, roofY + 0.18, 0.2);
    acPod.castShadow = true;
    bodyGroup.add(acPod);
    const acVent = new THREE.Mesh(new THREE.BoxGeometry(width * 0.46, 0.06, length * 0.36), darkTrimMat);
    acVent.position.set(0, roofY + 0.30, 0.2);
    bodyGroup.add(acVent);
  }

  // 2. FRONT & REAR REALISTIC DETAILS (Headlights, DRLs, Grille, Bumper, Doors, LED Board)
  // Front Dark Fascia Mask & Chrome Grille Bars
  const frontMask = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.38, 0.08), darkTrimMat);
  frontMask.position.set(0, 0.84, halfL + 0.14);
  bodyGroup.add(frontMask);

  for (let g = 0; g < 3; g++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.46, 0.03, 0.05), chromeMat);
    bar.position.set(0, 0.75 + g * 0.08, halfL + 0.18);
    bodyGroup.add(bar);
  }

  // Sculpted Projector Headlight Clusters + LED DRL Strips + Fog Lights
  [-1, 1].forEach((side) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.09), darkTrimMat);
    housing.position.set(side * 0.60, 0.82, halfL + 0.15);
    bodyGroup.add(housing);

    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.05), headlightMat);
    lamp.position.set(side * 0.58, 0.83, halfL + 0.18);
    bodyGroup.add(lamp);

    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.05), drlMat);
    drl.position.set(side * 0.60, 0.74, halfL + 0.185);
    bodyGroup.add(drl);

    const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 14), headlightMat);
    fog.rotation.x = Math.PI / 2;
    fog.position.set(side * 0.68, 0.58, halfL + 0.17);
    bodyGroup.add(fog);

    // Roof Corner Clearance LEDs
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.05), amberLedMat);
    marker.position.set(side * 0.74, roofY - 0.02, halfL - 0.02);
    bodyGroup.add(marker);

    // Rear Vertical C-Shape LED Taillight Cluster
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.07), taillightMat);
    tail.position.set(side * 0.74, 0.96, -halfL - 0.06);
    bodyGroup.add(tail);
    const rearInd = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.075), amberLedMat);
    rearInd.position.set(side * 0.74, 0.70, -halfL - 0.06);
    bodyGroup.add(rearInd);
  });

  // Passenger Pneumatic Entry Door Outline (Left Side — Bangladesh Left-Hand Traffic!)
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, height * 0.74, 0.62), glassMat);
  doorGlass.position.set(-halfW - 0.01, 0.56 + height * 0.40, halfL - 0.58);
  bodyGroup.add(doorGlass);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, height * 0.78, 0.68), darkTrimMat);
  doorFrame.position.set(-halfW + 0.005, 0.56 + height * 0.40, halfL - 0.58);
  bodyGroup.add(doorFrame);

  // LED Route Nameplate & BD License Plates
  const ledTex = createLedBoardTexture(busData?.routeSign, ledEnabled);
  const ledMat = new THREE.MeshStandardMaterial({
    map: ledTex,
    emissive: ledEnabled ? '#f59e0b' : '#000000',
    emissiveMap: ledTex,
    emissiveIntensity: ledEnabled ? 2.1 : 0
  });
  const ledBoard = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.16, 0.04), ledMat);
  ledBoard.position.set(0, roofY - 0.22, halfL - 0.02);
  bodyGroup.add(ledBoard);

  const plateTex = createPlateTexture(busData?.plate);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35 });
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.03), plateMat);
  frontPlate.position.set(0, 0.56, halfL + 0.185);
  bodyGroup.add(frontPlate);
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.03), plateMat);
  rearPlate.position.set(0, 0.64, -halfL - 0.08);
  bodyGroup.add(rearPlate);

  // Twin Long-Reach Coach Side Mirrors (Curved Horn-Style Arms)
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.24), darkTrimMat);
    arm.position.set(side * (halfW + 0.10), roofY - 0.34, halfL + 0.06);
    bodyGroup.add(arm);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.16), bodyPaintMat);
    shell.position.set(side * (halfW + 0.23), roofY - 0.46, halfL + 0.12);
    shell.castShadow = true;
    bodyGroup.add(shell);
    const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.12), chromeMat);
    mirrorGlass.position.set(side * (halfW + 0.22), roofY - 0.46, halfL + 0.035);
    bodyGroup.add(mirrorGlass);
  });

  // Animated Twin Windshield Wipers
  const wipers = [];
  [-0.32, 0.32].forEach((wx) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, lowerTopY + 0.04, halfL + 0.12);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.025), darkTrimMat);
    arm.position.set(0, 0.28, 0);
    pivot.add(arm);
    bodyGroup.add(pivot);
    wipers.push(pivot);
  });

  // 3. FUNCTIONAL 3D DRIVER COCKPIT & PASSENGER INTERIOR
  const floorDeck = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.90, 0.06, length * 0.92),
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 })
  );
  floorDeck.position.set(0, lowerTopY - 0.22, 0);
  bodyGroup.add(floorDeck);

  // Passenger Reclining Seats (2x2 layout with headrests)
  const seatMat = new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.85 });
  const headrestMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.9 });
  for (let row = 0; row < 7; row++) {
    const rz = -halfL + 0.95 + row * ((length - 2.3) / 6);
    [-0.56, 0.56].forEach((sx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.26), seatMat);
      seat.position.set(sx, lowerTopY + 0.12, rz);
      bodyGroup.add(seat);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.08), headrestMat);
      head.position.set(sx, lowerTopY + 0.44, rz - 0.04);
      bodyGroup.add(head);
    });
  }

  // Sculpted Driver Dashboard Console (Right-hand drive for Bangladesh!)
  const dashConsole = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.88, 0.34, 0.52),
    new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.65, metalness: 0.2 })
  );
  dashConsole.position.set(0, lowerTopY + 0.02, halfL - 0.34);
  bodyGroup.add(dashConsole);

  // Functional Live-Updated Instrument Cluster Screen
  const { canvas: gaugeCanvas, tex: gaugeTex } = createCockpitGaugeCanvas();
  drawCockpitGauges(gaugeCanvas, gaugeTex, 0, 750, 'D', headlightsOn, false);
  const gaugeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.17),
    new THREE.MeshStandardMaterial({ map: gaugeTex, emissiveMap: gaugeTex, emissive: '#ffffff', emissiveIntensity: 0.9 })
  );
  gaugeScreen.position.set(0.42, lowerTopY + 0.18, halfL - 0.58);
  gaugeScreen.rotation.y = Math.PI;
  gaugeScreen.rotation.x = -0.28;
  bodyGroup.add(gaugeScreen);

  // Rotating 3D Steering Wheel with Spokes
  const steeringPivot = new THREE.Group();
  steeringPivot.position.set(0.42, lowerTopY + 0.26, halfL - 0.72);
  steeringPivot.rotation.x = 0.48;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 12, 28), darkTrimMat);
  steeringPivot.add(wheelRim);
  const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.025), darkTrimMat);
  steeringPivot.add(spokeH);
  const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.025), darkTrimMat);
  spokeV.position.set(0, -0.08, 0);
  steeringPivot.add(spokeV);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), chromeMat);
  wheelHub.rotation.x = Math.PI / 2;
  steeringPivot.add(wheelHub);
  bodyGroup.add(steeringPivot);

  // 4. REALISTIC DEEP-DISH WHEELS, TIRES, BRAKE CALIPERS & FRONT STEERING PIVOTS
  const wheelSpins = [];
  const frontSteerPivots = [];

  const createWheel = (x, z, isFront) => {
    const steerGroup = new THREE.Group();
    steerGroup.position.set(x, 0.46, z);

    const spinGroup = new THREE.Group();
    steerGroup.add(spinGroup);

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.28, 32), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    spinGroup.add(tire);

    // Sculpted chrome outer alloy rim
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.295, 24), chromeMat);
    rim.rotation.z = Math.PI / 2;
    spinGroup.add(rim);

    // Lug nut bolts & center cap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.31, 16), darkTrimMat);
    hub.rotation.z = Math.PI / 2;
    spinGroup.add(hub);

    const sideSign = x >= 0 ? 1 : -1;
    for (let b = 0; b < 6; b++) {
      const ang = (b / 6) * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8), chromeMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(sideSign * 0.155, Math.sin(ang) * 0.17, Math.cos(ang) * 0.17);
      spinGroup.add(bolt);
    }

    // Red brake caliper visible inside rim
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.10), caliperMat);
    caliper.position.set(sideSign * 0.06, 0.14, 0.12);
    steerGroup.add(caliper);

    root.add(steerGroup);
    wheelSpins.push(spinGroup);
    if (isFront) frontSteerPivots.push(steerGroup);
  };

  const frontZ = halfL * 0.62;
  const rearZ = -halfL * 0.56;
  createWheel(-halfW + 0.08, frontZ, true);
  createWheel(halfW - 0.08, frontZ, true);
  createWheel(-halfW + 0.08, rearZ, false);
  createWheel(halfW - 0.08, rearZ, false);
  if (busData?.id === 'bus_coxs_luxury') {
    createWheel(-halfW + 0.08, rearZ - 0.98, false);
    createWheel(halfW - 0.08, rearZ - 0.98, false);
  }

  // Real Headlight SpotLights
  if (headlightsOn) {
    [-0.60, 0.60].forEach((lx) => {
      const spot = new THREE.SpotLight('#fff6dc', 26, 40, Math.PI / 4.8, 0.5, 1.3);
      spot.position.set(lx, 0.84, halfL + 0.22);
      spot.target.position.set(lx * 0.6, 0.05, halfL + 16);
      bodyGroup.add(spot);
      bodyGroup.add(spot.target);
    });
  }

  root.userData = {
    bodyGroup,
    wheelSpins,
    frontSteerPivots,
    wipers,
    steeringPivot,
    gaugeCanvas,
    gaugeTex,
    cockpitEyeY: lowerTopY + 0.64,
    cockpitEyeZ: halfL - 1.15
  };

  return root;
}
