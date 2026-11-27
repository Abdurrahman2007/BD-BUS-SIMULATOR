import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRealisticBus } from './buildBusModel';
import { createAsphaltTextures } from './textures';

const CAMERA_PRESETS = {
  MainMenu: { pos: [5.4, 2.25, 6.4], target: [-0.8, 1.25, 0.1] },
  Garage: { pos: [6.0, 2.35, 5.4], target: [-1.1, 1.25, 0.0] },
  BusShop: { pos: [5.8, 2.45, 5.8], target: [-1.0, 1.25, 0.0] },
  BusCustomization: { pos: [4.6, 2.0, 4.9], target: [-0.9, 1.2, 0.2] },
  Gameplay: { pos: [0.0, 2.9, -7.8], target: [0.0, 1.35, 4.5] },
  Cockpit: { pos: [0.42, 1.88, 2.15], target: [0.32, 1.68, 12.0] }
};

export default function BusShowcase3D({
  busData,
  customization,
  activeScreen,
  graphicsPreset = 'High',
  shadowsEnabled = true,
  weather = 'ClearSunny',
  isDriving = false,
  cockpitView = false,
  wipersActive = false,
  driveSpeedKmh = 0
}) {
  const containerRef = useRef(null);
  const sceneStateRef = useRef({});

  // Initialize Three.js WebGLRenderer, ACES Tonemapping, IBL RoomEnvironment, Highway Environment
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 220);
    camera.position.set(5.4, 2.25, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Realistic PBR Image-Based Lighting (IBL)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Orbit Controls for 360 degree mouse + touch inspection
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.18;
    controls.target.set(-0.8, 1.25, 0.1);

    // Lighting Rig (Sun Key + Sky Hemisphere + Rim)
    const hemiLight = new THREE.HemisphereLight('#c8e6ff', '#2b3328', 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff5e0', 2.6);
    sunLight.position.set(16, 22, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 65;
    const d = 14;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 0.9);
    rimLight.position.set(-14, 9, -12);
    scene.add(rimLight);

    // Realistic Bangladesh Highway Asphalt + Lush Green Paddy Shoulders
    const { colorTex, roughTex } = createAsphaltTextures(false);
    const roadMat = new THREE.MeshStandardMaterial({
      map: colorTex,
      roughnessMap: roughTex,
      roughness: 0.78,
      metalness: 0.08
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 180), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);

    // Lush Bangladesh green terrain shoulders
    const grassMat = new THREE.MeshStandardMaterial({ color: '#1f4422', roughness: 0.95 });
    [-1, 1].forEach((side) => {
      const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 180), grassMat);
      grass.rotation.x = -Math.PI / 2;
      grass.position.set(side * 47, -0.03, 0);
      grass.receiveShadow = true;
      scene.add(grass);
    });

    // Metallic Highway Guardrails & Streetlight Poles (scroll during drive mode!)
    const sceneryGroup = new THREE.Group();
    const railMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.75, roughness: 0.35 });
    const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.65, roughness: 0.4 });
    const lampMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 2.2 });
    const treeFoliageMat = new THREE.MeshStandardMaterial({ color: '#1d5628', roughness: 0.9 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: '#4a3222', roughness: 0.95 });

    for (let z = -70; z <= 70; z += 14) {
      [-7.2, 7.2].forEach((x) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.12), poleMat);
        post.position.set(x, 0.37, z);
        sceneryGroup.add(post);
      });
      // Streetlamp on right shoulder
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 7.2, 8), poleMat);
      pole.position.set(8.2, 3.6, z);
      pole.castShadow = true;
      sceneryGroup.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), poleMat);
      arm.position.set(7.4, 7.1, z);
      sceneryGroup.add(arm);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.24), lampMat);
      lamp.position.set(6.6, 7.04, z);
      sceneryGroup.add(lamp);

      // Bangladesh roadside trees
      [-12.5, 13.5].forEach((tx, idx) => {
        const tz = z + idx * 5;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.4, 7), treeTrunkMat);
        trunk.position.set(tx, 1.2, tz);
        sceneryGroup.add(trunk);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), treeFoliageMat);
        crown.position.set(tx, 3.3, tz);
        crown.castShadow = true;
        sceneryGroup.add(crown);
      });
    }
    [-7.15, 7.15].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 180), railMat);
      rail.position.set(x, 0.62, 0);
      scene.add(rail);
    });
    scene.add(sceneryGroup);

    // 3D Monsoon Rain Particle System
    const rainCount = 900;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 32;
      rainPos[i * 3 + 1] = Math.random() * 14;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: '#cbd5e1',
      size: 0.08,
      transparent: true,
      opacity: 0.65
    });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);

    // Bus Holder
    const busHolder = new THREE.Group();
    scene.add(busHolder);

    const state = {
      scene,
      camera,
      renderer,
      controls,
      sunLight,
      hemiLight,
      rimLight,
      roadMat,
      sceneryGroup,
      rainPoints,
      busHolder,
      targetCamPos: new THREE.Vector3(5.4, 2.25, 6.4),
      targetLookAt: new THREE.Vector3(-0.8, 1.25, 0.1),
      lerpingCamera: false,
      userInteracting: false,
      isDriving: false,
      wipersActive: false,
      driveSpeedKmh: 0
    };
    sceneStateRef.current = state;

    controls.addEventListener('start', () => {
      state.userInteracting = true;
      state.lerpingCamera = false;
    });
    controls.addEventListener('end', () => {
      state.userInteracting = false;
    });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (state.lerpingCamera && !state.userInteracting) {
        camera.position.lerp(state.targetCamPos, dt * 3.8);
        controls.target.lerp(state.targetLookAt, dt * 3.8);
        if (camera.position.distanceTo(state.targetCamPos) < 0.04) {
          state.lerpingCamera = false;
        }
      }

      // Gentle idle showcase rotation in MainMenu
      if (!state.isDriving && !state.userInteracting) {
        busHolder.rotation.y += dt * 0.14;
      } else if (state.isDriving) {
        busHolder.rotation.y = THREE.MathUtils.lerp(busHolder.rotation.y, 0, dt * 6);
      }

      // Driving motion: wheel rotation + scrolling highway asphalt & poles
      const busObj = busHolder.children[0];
      if (state.isDriving && state.driveSpeedKmh > 0.5) {
        const metersPerSec = state.driveSpeedKmh / 3.6;
        if (roadMat.map) roadMat.map.offset.y -= dt * metersPerSec * 0.11;
        if (roadMat.roughnessMap) roadMat.roughnessMap.offset.y -= dt * metersPerSec * 0.11;
        sceneryGroup.position.z -= dt * metersPerSec * 0.45;
        if (sceneryGroup.position.z < -14) sceneryGroup.position.z += 14;

        if (busObj?.userData?.wheels) {
          busObj.userData.wheels.forEach((w) => {
            w.rotation.x += dt * metersPerSec * 0.9;
          });
        }
      }

      // Animated windshield wipers
      if (busObj?.userData?.wipers) {
        const angle = state.wipersActive ? Math.sin(elapsed * 5.5) * 0.72 : -0.58;
        busObj.userData.wipers.forEach((wp) => {
          wp.rotation.z = THREE.MathUtils.lerp(wp.rotation.z, angle, dt * 10);
        });
      }

      // Animated monsoon rain particles
      if (rainPoints.visible) {
        const arr = rainPoints.geometry.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= dt * 18;
          if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 14;
        }
        rainPoints.geometry.attributes.position.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync live driving flags
  useEffect(() => {
    const s = sceneStateRef.current;
    s.isDriving = isDriving;
    s.wipersActive = wipersActive;
    s.driveSpeedKmh = driveSpeedKmh;
  }, [isDriving, wipersActive, driveSpeedKmh]);

  // Rebuild 3D Bus when bus model or customization changes
  useEffect(() => {
    const s = sceneStateRef.current;
    if (!s.busHolder || !busData) return;
    while (s.busHolder.children.length > 0) {
      s.busHolder.remove(s.busHolder.children[0]);
    }
    const model = buildRealisticBus(busData, customization);
    s.busHolder.add(model);
  }, [busData, customization]);

  // Update Camera Framing per active panel
  useEffect(() => {
    const s = sceneStateRef.current;
    if (!s.targetCamPos) return;
    const key = isDriving ? (cockpitView ? 'Cockpit' : 'Gameplay') : (CAMERA_PRESETS[activeScreen] ? activeScreen : 'MainMenu');
    const preset = CAMERA_PRESETS[key];
    s.targetCamPos.set(...preset.pos);
    s.targetLookAt.set(...preset.target);
    s.lerpingCamera = true;
    if (s.controls) {
      s.controls.enabled = !cockpitView;
    }
  }, [activeScreen, isDriving, cockpitView]);

  // Live Graphics Preset & Shadow Quality Updates
  useEffect(() => {
    const s = sceneStateRef.current;
    if (!s.renderer || !s.sunLight) return;

    const dprCap = graphicsPreset === 'Low' ? 1 : graphicsPreset === 'Medium' ? 1.35 : graphicsPreset === 'High' ? 1.75 : 2;
    s.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    s.renderer.shadowMap.enabled = shadowsEnabled;
    s.sunLight.castShadow = shadowsEnabled;
  }, [graphicsPreset, shadowsEnabled]);

  // Live Weather & Atmosphere Lighting (Clear Sunny, Monsoon Rain, Foggy Morning, Night Highway)
  useEffect(() => {
    const s = sceneStateRef.current;
    if (!s.scene || !s.sunLight) return;

    const isWet = weather === 'MonsoonRain';
    const { colorTex, roughTex } = createAsphaltTextures(isWet);
    if (s.roadMat.map) s.roadMat.map.dispose();
    if (s.roadMat.roughnessMap) s.roadMat.roughnessMap.dispose();
    s.roadMat.map = colorTex;
    s.roadMat.roughnessMap = roughTex;
    s.roadMat.roughness = isWet ? 0.25 : 0.78;
    s.roadMat.needsUpdate = true;

    s.rainPoints.visible = weather === 'MonsoonRain';

    if (weather === 'NightHighway') {
      s.scene.background = new THREE.Color('#050914');
      s.scene.fog = new THREE.FogExp2('#050914', 0.022);
      s.sunLight.intensity = 0.28;
      s.sunLight.color.set('#60a5fa');
      s.hemiLight.intensity = 0.25;
      s.renderer.toneMappingExposure = 1.05;
    } else if (weather === 'MonsoonRain') {
      s.scene.background = new THREE.Color('#3b4858');
      s.scene.fog = new THREE.FogExp2('#3b4858', 0.028);
      s.sunLight.intensity = 1.05;
      s.sunLight.color.set('#cbd5e1');
      s.hemiLight.intensity = 0.72;
      s.renderer.toneMappingExposure = 1.05;
    } else if (weather === 'FoggyMorning') {
      s.scene.background = new THREE.Color('#9fb3c4');
      s.scene.fog = new THREE.FogExp2('#9fb3c4', 0.036);
      s.sunLight.intensity = 1.45;
      s.sunLight.color.set('#fde68a');
      s.hemiLight.intensity = 0.85;
      s.renderer.toneMappingExposure = 1.1;
    } else {
      // ClearSunny golden-hour highway sky
      s.scene.background = new THREE.Color('#4a8bc2');
      s.scene.fog = new THREE.FogExp2('#7cb2dc', 0.011);
      s.sunLight.intensity = 2.65;
      s.sunLight.color.set('#fff5e0');
      s.hemiLight.intensity = 0.88;
      s.renderer.toneMappingExposure = 1.18;
    }
  }, [weather]);

  return <div ref={containerRef} className="fixed inset-0 w-full h-full z-0" />;
}
