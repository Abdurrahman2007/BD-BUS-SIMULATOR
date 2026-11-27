import * as THREE from 'three';
import {
  createAsphaltTextures,
  createBuildingFacadeTexture,
  createHighwaySignTexture
} from './textures';

/**
 * Builds a rich, immersive Bangladesh Highway & Urban Corridor environment:
 * 4-lane asphalt, curbs & sidewalks, multi-story glass office towers, colorful BD shops,
 * overhead expressway gantries, tropical trees, streetlights, electric poles, and animated 3D AI traffic.
 */
export function buildBangladeshEnvironment(scene) {
  const { colorTex, roughTex } = createAsphaltTextures(false);
  const roadMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    roughnessMap: roughTex,
    roughness: 0.72,
    metalness: 0.1
  });

  // 4-Lane Highway Roadbed
  const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 260), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  scene.add(road);

  // Raised Concrete Sidewalks & Red-White Bangladesh Curbs
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.9 });
  const groundMat = new THREE.MeshStandardMaterial({ color: '#214724', roughness: 0.96 });
  [-1, 1].forEach((side) => {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 260), sidewalkMat);
    walk.position.set(side * 11.1, 0.12, 0);
    walk.receiveShadow = true;
    scene.add(walk);

    const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 260), groundMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(side * 83, -0.02, 0);
    grass.receiveShadow = true;
    scene.add(grass);
  });

  // Scrolling Roadside Scenery Pool (Seamless 28m Modular Segments)
  const sceneryGroup = new THREE.Group();
  const glassTex = createBuildingFacadeTexture('glass');
  const shopTexRed = createBuildingFacadeTexture('shop', '#b91c1c');
  const shopTexTeal = createBuildingFacadeTexture('shop', '#0f766e');
  const shopTexGold = createBuildingFacadeTexture('shop', '#b45309');

  const glassMat = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.25, metalness: 0.65 });
  const shopMats = [
    new THREE.MeshStandardMaterial({ map: shopTexRed, roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ map: shopTexTeal, roughness: 0.75 }),
    new THREE.MeshStandardMaterial({ map: shopTexGold, roughness: 0.75 })
  ];
  const awningMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.8 });
  const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.35 });
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 2.6 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.95 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#1b5e20', roughness: 0.88 });
  const foliageLightMat = new THREE.MeshStandardMaterial({ color: '#2e7d32', roughness: 0.85 });

  const SEGMENT_LEN = 28;
  for (let i = -4; i <= 4; i++) {
    const zBase = i * SEGMENT_LEN;

    // Left & Right Urban Buildings / Shops (alternating modern glass towers & colorful BD shops)
    [-1, 1].forEach((side, sIdx) => {
      const isGlass = (Math.abs(i) + sIdx) % 2 === 0;
      const bx = side * (isGlass ? 20.5 : 18.2);
      const bw = isGlass ? 11 : 9.5;
      const bh = isGlass ? 16 + (Math.abs(i * 3 + sIdx) % 3) * 5 : 7.8;
      const bd = isGlass ? 13 : 11;

      const bMesh = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, bd),
        isGlass ? glassMat : shopMats[Math.abs(i + sIdx) % shopMats.length]
      );
      bMesh.position.set(bx, bh * 0.5, zBase + (sIdx === 0 ? 4 : -4));
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      sceneryGroup.add(bMesh);

      if (!isGlass) {
        // Colorful roadside shopfront awning
        const awning = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, bd * 0.95), awningMat);
        awning.position.set(bx - side * (bw * 0.5 + 0.9), 3.1, zBase + (sIdx === 0 ? 4 : -4));
        awning.rotation.z = side * 0.25;
        sceneryGroup.add(awning);
      }

      // Streetlights along both sidewalks
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 8.2, 8), poleMat);
      pole.position.set(side * 9.8, 4.1, zBase);
      pole.castShadow = true;
      sceneryGroup.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.09, 0.09), poleMat);
      arm.position.set(side * 8.8, 8.0, zBase);
      sceneryGroup.add(arm);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.28), lampMat);
      lamp.position.set(side * 7.9, 7.92, zBase);
      sceneryGroup.add(lamp);

      // Lush multi-crown tropical trees
      const tz = zBase + 13;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.2, 7), trunkMat);
      trunk.position.set(side * 12.2, 1.6, tz);
      trunk.castShadow = true;
      sceneryGroup.add(trunk);

      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), foliageMat);
      c1.position.set(side * 12.2, 4.2, tz);
      c1.castShadow = true;
      sceneryGroup.add(c1);
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 1), foliageLightMat);
      c2.position.set(side * 11.4, 3.6, tz + 0.8);
      sceneryGroup.add(c2);
    });

    // Overhead Bangladesh Expressway Gantry Sign every 2nd segment
    if (i % 2 === 0) {
      const gantryZ = zBase - 8;
      [-9.6, 9.6].forEach((gx) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.4, 10), poleMat);
        leg.position.set(gx, 3.7, gantryZ);
        leg.castShadow = true;
        sceneryGroup.add(leg);
      });
      const beam = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.38, 0.38), poleMat);
      beam.position.set(0, 7.2, gantryZ);
      sceneryGroup.add(beam);

      const signTex = createHighwaySignTexture('DHAKA - MAWA EXPRESSWAY', 'PADMA BRIDGE  |  COX\'S BAZAR ->');
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(8.4, 2.2, 0.14),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
      );
      signBoard.position.set(0, 6.7, gantryZ);
      sceneryGroup.add(signBoard);
    }
  }
  scene.add(sceneryGroup);

  // Animated 3D AI Traffic Vehicles (Sedans & Trucks in adjacent lanes)
  const trafficVehicles = [];
  const createTrafficCar = (laneX, startZ, colorHex, speedDir, isTruck = false) => {
    const car = new THREE.Group();
    const carMat = new THREE.MeshPhysicalMaterial({ color: colorHex, metalness: 0.5, roughness: 0.22, clearcoat: 0.9 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.7 });
    const headMat = new THREE.MeshStandardMaterial({ color: '#fffbeb', emissive: '#fef08a', emissiveIntensity: 3.0 });
    const tailMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 2.5 });

    if (isTruck) {
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 4.6), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55 }));
      cargo.position.set(0, 1.55, -0.7);
      cargo.castShadow = true;
      car.add(cargo);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.7, 1.7), carMat);
      cab.position.set(0, 1.25, 2.3);
      cab.castShadow = true;
      car.add(cab);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 4.1), carMat);
      body.position.set(0, 0.58, 0);
      body.castShadow = true;
      car.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 2.1), darkMat);
      cabin.position.set(0, 1.10, -0.15);
      car.add(cabin);
    }

    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.08), headMat);
    hl.position.set(0, 0.65, isTruck ? 3.16 : 2.06);
    car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.08), tailMat);
    tl.position.set(0, 0.65, isTruck ? -3.02 : -2.06);
    car.add(tl);

    if (speedDir < 0) car.rotation.y = Math.PI;
    car.position.set(laneX, 0, startZ);
    car.userData = { speedDir, baseSpeed: isTruck ? 12 : 18 };
    scene.add(car);
    trafficVehicles.push(car);
  };

  createTrafficCar(-5.2, 34, '#e2e8f0', 1, false);
  createTrafficCar(-5.2, -42, '#0284c7', 1, true);
  createTrafficCar(4.8, 52, '#dc2626', -1, false);
  createTrafficCar(5.2, -18, '#f59e0b', -1, true);

  return { roadMat, sceneryGroup, trafficVehicles, segmentLength: SEGMENT_LEN };
}
