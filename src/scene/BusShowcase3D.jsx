import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRealisticBus } from './buildBusModel';
import { createAtmosphericSkyDome } from './skyDome';
import { buildBangladeshEnvironment } from './buildEnvironment';
import { createAsphaltTextures, drawCockpitGauges } from './textures';

const MENU_CAMERA_PRESETS = {
  MainMenu: { pos: [5.9, 2.35, 6.8], target: [-0.9, 1.35, 0.1] },
  Garage: { pos: [6.4, 2.45, 5.6], target: [-1.1, 1.35, 0.0] },
  BusShop: { pos: [6.2, 2.5, 6.0], target: [-1.0, 1.35, 0.0] },
  BusCustomization: { pos: [4.8, 2.05, 5.2], target: [-0.9, 1.25, 0.2] }
};

export default function BusShowcase3D({
  busData,
  customization,
  activeScreen,
  graphicsPreset = 'High',
  shadowsEnabled = true,
  weather = 'ClearSunny',
  isDriving = false,
  cameraMode = 'RearChase',
  wipersActive = false,
  engineOn = true,
  gear = 'D',
  controlInputRef,
  onTelemetry
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({});
  const telemetryCbRef = useRef(onTelemetry);
  telemetryCbRef.current = onTelemetry;

  // Initialize Three.js WebGLRenderer, ACES Filmic, RoomEnvironment IBL, SkyDome, and Bangladesh Environment
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(44, container.clientWidth / container.clientHeight, 0.1, 280);
    camera.position.set(5.9, 2.35, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Realistic PBR Image-Based Lighting (IBL)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Procedural Atmospheric Cloud Skybox Dome
    const sky = createAtmosphericSkyDome();
    scene.add(sky.mesh);

    // Smooth OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.4;
    controls.maxDistance = 15.0;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.16;
    controls.target.set(-0.9, 1.35, 0.1);

    // Sun Key + Hemisphere + Cool Sky Rim Lighting
    const hemiLight = new THREE.HemisphereLight('#d4ecff', '#2a372a', 0.92);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff4db', 2.8);
    sunLight.position.set(20, 26, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 90;
    const d = 22;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 0.85);
    rimLight.position.set(-16, 10, -14);
    scene.add(rimLight);

    // Rich Bangladesh Urban & Highway Corridor
    const env = buildBangladeshEnvironment(scene);

    // 3D Monsoon Rain Particle System
    const rainCount = 1200;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 40;
      rainPos[i * 3 + 1] = Math.random() * 16;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({ color: '#dbeafe', size: 0.085, transparent: true, opacity: 0.65 });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);

    // Bus Root Holder (placed cleanly in left Bangladesh lane)
    const busHolder = new THREE.Group();
    busHolder.position.set(-1.9, 0, 0);
    scene.add(busHolder);

    const st = {
      scene,
      camera,
      renderer,
      controls,
      sky,
      sunLight,
      hemiLight,
      env,
      rainPoints,
      busHolder,
      targetCamPos: new THREE.Vector3(5.9, 2.35, 6.8),
      targetLookAt: new THREE.Vector3(-0.9, 1.35, 0.1),
      lerpingCamera: false,
      userInteracting: false,
      isDriving: false,
      cameraMode: 'RearChase',
      wipersActive: false,
      engineOn: true,
      gear: 'D',
      headlightsOn: true,
      topSpeedKmh: 120,
      // Real-time vehicle physics state
      speedKmh: 0,
      laneX: -1.9,
      steerAngle: 0,
      bodyRoll: 0,
      bodyPitch: 0,
      fuel: 94.0,
      gaugeAccum: 0
    };
    stateRef.current = st;

    controls.addEventListener('start', () => {
      st.userInteracting = true;
      st.lerpingCamera = false;
    });
    controls.addEventListener('end', () => {
      st.userInteracting = false;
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

      sky.uniforms.uTime.value = elapsed;

      const busObj = busHolder.children[0];
      const input = controlInputRef?.current || { throttle: 0, brake: 0, steer: 0 };

      if (st.isDriving) {
        // Real longitudinal acceleration, braking, coasting drag & reverse gear
        const maxFwd = st.topSpeedKmh;
        const maxRev = -24;
        let accel = 0;
        if (st.engineOn) {
          if (st.gear === 'D' && input.throttle > 0) accel += 26 * input.throttle;
          if (st.gear === 'R' && input.throttle > 0) accel -= 16 * input.throttle;
        }
        if (input.brake > 0) {
          if (Math.abs(st.speedKmh) < 1.5) {
            st.speedKmh = 0;
          } else {
            accel -= Math.sign(st.speedKmh) * 44 * input.brake;
          }
        }
        // Aerodynamic & rolling drag
        accel -= st.speedKmh * 0.18;
        st.speedKmh = THREE.MathUtils.clamp(st.speedKmh + accel * dt, maxRev, maxFwd);
        if (Math.abs(st.speedKmh) < 0.2 && input.throttle === 0) st.speedKmh = 0;

        // Smooth steering response & lane positioning across 4-lane highway
        const targetSteer = THREE.MathUtils.clamp(input.steer, -1, 1);
        st.steerAngle = THREE.MathUtils.lerp(st.steerAngle, targetSteer, dt * 7.5);

        const speedFactor = Math.min(1, Math.abs(st.speedKmh) / 28);
        const dirSign = st.speedKmh >= 0 ? 1 : -1;
        st.laneX = THREE.MathUtils.clamp(st.laneX - st.steerAngle * speedFactor * dirSign * 5.2 * dt, -6.4, 6.4);
        busHolder.position.x = st.laneX;
        busHolder.rotation.y = THREE.MathUtils.lerp(busHolder.rotation.y, -st.steerAngle * 0.11 * speedFactor * dirSign, dt * 8);

        // Suspension body roll & brake/accel pitch
        const targetRoll = -st.steerAngle * speedFactor * 0.045;
        const targetPitch = THREE.MathUtils.clamp(-accel * 0.0008, -0.028, 0.028);
        st.bodyRoll = THREE.MathUtils.lerp(st.bodyRoll, targetRoll, dt * 7);
        st.bodyPitch = THREE.MathUtils.lerp(st.bodyPitch, targetPitch, dt * 7);

        if (busObj?.userData?.bodyGroup) {
          const roadBounce = Math.abs(st.speedKmh) > 2 ? Math.sin(elapsed * 16) * 0.008 * speedFactor : 0;
          busObj.userData.bodyGroup.rotation.z = st.bodyRoll;
          busObj.userData.bodyGroup.rotation.x = st.bodyPitch;
          busObj.userData.bodyGroup.position.y = roadBounce;
        }

        // Front wheel steering pivot + realistic wheel spin + cockpit steering wheel turn
        const metersPerSec = st.speedKmh / 3.6;
        if (busObj?.userData?.wheelSpins) {
          busObj.userData.wheelSpins.forEach((w) => {
            w.rotation.x += dt * metersPerSec * 2.15;
          });
        }
        if (busObj?.userData?.frontSteerPivots) {
          busObj.userData.frontSteerPivots.forEach((p) => {
            p.rotation.y = -st.steerAngle * 0.42;
          });
        }
        if (busObj?.userData?.steeringPivot) {
          busObj.userData.steeringPivot.rotation.z = st.steerAngle * 1.65;
        }

        // Scroll highway asphalt & roadside buildings seamlessly
        if (env.roadMat.map) env.roadMat.map.offset.y -= dt * metersPerSec * 0.062;
        if (env.roadMat.roughnessMap) env.roadMat.roughnessMap.offset.y -= dt * metersPerSec * 0.062;
        env.sceneryGroup.position.z -= dt * metersPerSec;
        if (env.sceneryGroup.position.z < -env.segmentLength) env.sceneryGroup.position.z += env.segmentLength;
        if (env.sceneryGroup.position.z > env.segmentLength) env.sceneryGroup.position.z -= env.segmentLength;

        // Fuel consumption
        if (st.engineOn) {
          st.fuel = Math.max(5, st.fuel - (0.015 + Math.abs(st.speedKmh) * 0.0004) * dt);
        }

        // Dynamic 5-Camera Driving Positioning
        const bx = busHolder.position.x;
        const speedFovBoost = Math.min(10, Math.abs(st.speedKmh) * 0.08);
        if (st.cameraMode === 'Cockpit' && busObj?.userData) {
          controls.enabled = false;
          camera.fov = THREE.MathUtils.lerp(camera.fov, 62 + speedFovBoost * 0.4, dt * 6);
          camera.updateProjectionMatrix();
          camera.position.set(bx + 0.42, busObj.userData.cockpitEyeY, busObj.userData.cockpitEyeZ);
          camera.lookAt(bx + 0.35 - st.steerAngle * 2.2, busObj.userData.cockpitEyeY - 0.14, 24);
        } else if (st.cameraMode === 'RearChase') {
          controls.enabled = false;
          camera.fov = THREE.MathUtils.lerp(camera.fov, 46 + speedFovBoost, dt * 5);
          camera.updateProjectionMatrix();
          st.targetCamPos.set(bx - st.steerAngle * 1.1, 3.2, -9.2);
          st.targetLookAt.set(bx, 1.55, 6.0);
          camera.position.lerp(st.targetCamPos, dt * 6);
          controls.target.lerp(st.targetLookAt, dt * 8);
          controls.update();
        } else if (st.cameraMode === 'SideTrack') {
          controls.enabled = false;
          camera.fov = THREE.MathUtils.lerp(camera.fov, 44, dt * 5);
          camera.updateProjectionMatrix();
          st.targetCamPos.set(bx + 6.4, 2.25, 3.6);
          st.targetLookAt.set(bx, 1.35, 0.2);
          camera.position.lerp(st.targetCamPos, dt * 6);
          controls.target.lerp(st.targetLookAt, dt * 8);
          controls.update();
        } else if (st.cameraMode === 'Front') {
          controls.enabled = false;
          camera.fov = THREE.MathUtils.lerp(camera.fov, 48, dt * 5);
          camera.updateProjectionMatrix();
          st.targetCamPos.set(bx + 2.8, 2.1, 8.8);
          st.targetLookAt.set(bx, 1.2, 0);
          camera.position.lerp(st.targetCamPos, dt * 6);
          controls.target.lerp(st.targetLookAt, dt * 8);
          controls.update();
        } else {
          // Orbit Free Camera
          controls.enabled = true;
          controls.target.lerp(new THREE.Vector3(bx, 1.4, 0), dt * 6);
          controls.update();
        }

        // Update 3D Cockpit Instrument Cluster & React HUD Telemetry (~15Hz)
        st.gaugeAccum += dt;
        if (st.gaugeAccum >= 0.065) {
          st.gaugeAccum = 0;
          const rpm = st.engineOn ? Math.round(700 + (Math.abs(st.speedKmh) / st.topSpeedKmh) * 2150) : 0;
          if (busObj?.userData?.gaugeCanvas) {
            drawCockpitGauges(
              busObj.userData.gaugeCanvas,
              busObj.userData.gaugeTex,
              Math.abs(st.speedKmh),
              rpm,
              st.gear,
              st.headlightsOn,
              st.wipersActive
            );
          }
          if (telemetryCbRef.current) {
            telemetryCbRef.current({ speedKmh: Math.abs(st.speedKmh), rpm, fuel: st.fuel });
          }
        }
      } else {
        // Showcase / Garage Mode
        controls.enabled = true;
        st.speedKmh = 0;
        busHolder.position.x = THREE.MathUtils.lerp(busHolder.position.x, 0, dt * 5);
        if (!st.userInteracting) {
          busHolder.rotation.y += dt * 0.13;
        }
        if (st.lerpingCamera && !st.userInteracting) {
          camera.position.lerp(st.targetCamPos, dt * 4.2);
          controls.target.lerp(st.targetLookAt, dt * 4.2);
          if (camera.position.distanceTo(st.targetCamPos) < 0.05) st.lerpingCamera = false;
        }
        controls.update();
      }

      // Animate 3D AI Traffic Vehicles continuously
      const busSpeedMs = st.isDriving ? st.speedKmh / 3.6 : 0;
      env.trafficVehicles.forEach((v) => {
        const relVel = v.userData.speedDir * v.userData.baseSpeed - busSpeedMs;
        v.position.z += relVel * dt;
        if (v.position.z > 110) v.position.z = -110;
        if (v.position.z < -110) v.position.z = 110;
      });

      // Animate Windshield Wipers
      if (busObj?.userData?.wipers) {
        const ang = st.wipersActive ? Math.sin(elapsed * 5.8) * 0.74 : -0.62;
        busObj.userData.wipers.forEach((wp) => {
          wp.rotation.z = THREE.MathUtils.lerp(wp.rotation.z, ang, dt * 10);
        });
      }

      // Animate Monsoon Rain
      if (rainPoints.visible) {
        const arr = rainPoints.geometry.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= dt * 21;
          if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 16;
        }
        rainPoints.geometry.attributes.position.needsUpdate = true;
      }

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
  }, [controlInputRef]);

  // Sync live props into animation state
  useEffect(() => {
    const st = stateRef.current;
    st.isDriving = isDriving;
    st.cameraMode = cameraMode;
    st.wipersActive = wipersActive;
    st.engineOn = engineOn;
    st.gear = gear;
    st.headlightsOn = customization?.headlightsOn !== false;
    st.topSpeedKmh = busData?.topSpeedKmh || 120;
    if (!isDriving) {
      st.speedKmh = 0;
      st.laneX = -1.9;
    }
  }, [isDriving, cameraMode, wipersActive, engineOn, gear, customization, busData]);

  // Rebuild sculpted 3D Bangladeshi Coach on bus or paint change
  useEffect(() => {
    const st = stateRef.current;
    if (!st.busHolder || !busData) return;
    while (st.busHolder.children.length > 0) {
      st.busHolder.remove(st.busHolder.children[0]);
    }
    const coach = buildRealisticBus(busData, customization);
    st.busHolder.add(coach);
  }, [busData, customization]);

  // Menu Camera Presets
  useEffect(() => {
    const st = stateRef.current;
    if (!st.targetCamPos || isDriving) return;
    const preset = MENU_CAMERA_PRESETS[activeScreen] || MENU_CAMERA_PRESETS.MainMenu;
    st.targetCamPos.set(...preset.pos);
    st.targetLookAt.set(...preset.target);
    st.lerpingCamera = true;
  }, [activeScreen, isDriving]);

  // Live Graphics Preset & Shadows
  useEffect(() => {
    const st = stateRef.current;
    if (!st.renderer || !st.sunLight) return;
    const dprCap = graphicsPreset === 'Low' ? 1 : graphicsPreset === 'Medium' ? 1.35 : graphicsPreset === 'High' ? 1.75 : 2;
    st.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    st.renderer.shadowMap.enabled = shadowsEnabled;
    st.sunLight.castShadow = shadowsEnabled;
  }, [graphicsPreset, shadowsEnabled]);

  // Live Skybox Clouds, Wet Road & Atmospheric Fog per Weather
  useEffect(() => {
    const st = stateRef.current;
    if (!st.scene || !st.sky) return;

    const isWet = weather === 'MonsoonRain';
    const { colorTex, roughTex } = createAsphaltTextures(isWet);
    if (st.env.roadMat.map) st.env.roadMat.map.dispose();
    if (st.env.roadMat.roughnessMap) st.env.roadMat.roughnessMap.dispose();
    st.env.roadMat.map = colorTex;
    st.env.roadMat.roughnessMap = roughTex;
    st.env.roadMat.roughness = isWet ? 0.18 : 0.72;
    st.env.roadMat.metalness = isWet ? 0.35 : 0.08;
    st.env.roadMat.needsUpdate = true;

    st.rainPoints.visible = isWet;
    const u = st.sky.uniforms;

    if (weather === 'NightHighway') {
      u.uTopColor.value.set('#020617');
      u.uHorizonColor.value.set('#0f172a');
      u.uCloudColor.value.set('#1e293b');
      u.uCloudCover.value = 0.32;
      u.uSunColor.value.set('#38bdf8');
      st.scene.fog = new THREE.FogExp2('#070d1b', 0.018);
      st.sunLight.intensity = 0.32;
      st.sunLight.color.set('#60a5fa');
      st.hemiLight.intensity = 0.30;
      st.renderer.toneMappingExposure = 1.05;
    } else if (weather === 'MonsoonRain') {
      u.uTopColor.value.set('#334155');
      u.uHorizonColor.value.set('#64748b');
      u.uCloudColor.value.set('#94a3b8');
      u.uCloudCover.value = 0.78;
      u.uSunColor.value.set('#cbd5e1');
      st.scene.fog = new THREE.FogExp2('#4b596a', 0.022);
      st.sunLight.intensity = 1.15;
      st.sunLight.color.set('#e2e8f0');
      st.hemiLight.intensity = 0.78;
      st.renderer.toneMappingExposure = 1.06;
    } else if (weather === 'FoggyMorning') {
      u.uTopColor.value.set('#64748b');
      u.uHorizonColor.value.set('#cbd5e1');
      u.uCloudColor.value.set('#f1f5f9');
      u.uCloudCover.value = 0.65;
      u.uSunColor.value.set('#fef08a');
      st.scene.fog = new THREE.FogExp2('#b8c7d4', 0.028);
      st.sunLight.intensity = 1.65;
      st.sunLight.color.set('#fef3c7');
      st.hemiLight.intensity = 0.90;
      st.renderer.toneMappingExposure = 1.12;
    } else {
      // ClearSunny Bangladesh sunlit highway with fluffy cumulus clouds
      u.uTopColor.value.set('#1d5da8');
      u.uHorizonColor.value.set('#a8d4f5');
      u.uCloudColor.value.set('#ffffff');
      u.uCloudCover.value = 0.50;
      u.uSunColor.value.set('#fff4d6');
      st.scene.fog = new THREE.FogExp2('#9bc6e6', 0.0085);
      st.sunLight.intensity = 2.8;
      st.sunLight.color.set('#fff4db');
      st.hemiLight.intensity = 0.95;
      st.renderer.toneMappingExposure = 1.18;
    }
  }, [weather]);

  return <div ref={containerRef} className="fixed inset-0 w-full h-full z-0" />;
}
