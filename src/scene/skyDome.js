import * as THREE from 'three';

/**
 * Custom GLSL Atmospheric Skybox Dome with Rayleigh gradient, glowing Sun Disc,
 * and animated procedural volumetric clouds (replaces flat empty blue sky).
 */
export function createAtmosphericSkyDome() {
  const uniforms = {
    uTopColor: { value: new THREE.Color('#1d4f91') },
    uHorizonColor: { value: new THREE.Color('#a6d1f2') },
    uGroundColor: { value: new THREE.Color('#283a2c') },
    uSunColor: { value: new THREE.Color('#fff4d6') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.36, 0.81).normalize() },
    uCloudCover: { value: 0.48 },
    uCloudColor: { value: new THREE.Color('#ffffff') },
    uTime: { value: 0 }
  };

  const vertexShader = `
    varying vec3 vWorldDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fragmentShader = `
    uniform vec3 uTopColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uGroundColor;
    uniform vec3 uSunColor;
    uniform vec3 uSunDir;
    uniform float uCloudCover;
    uniform vec3 uCloudColor;
    uniform float uTime;
    varying vec3 vWorldDir;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.05;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 d = normalize(vWorldDir);
      float h = clamp(d.y, 0.0, 1.0);
      vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.55));
      if (d.y < 0.0) {
        sky = mix(uHorizonColor, uGroundColor, clamp(-d.y * 4.0, 0.0, 1.0));
      }

      // Sun disc & atmospheric halo
      float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
      sky += uSunColor * pow(sunAmt, 14.0) * 0.35;
      sky += uSunColor * pow(sunAmt, 380.0) * 1.3;

      // Layered sky clouds above horizon
      if (d.y > 0.02) {
        vec2 uv = d.xz / (d.y + 0.18) * 1.45 + vec2(uTime * 0.015, uTime * 0.008);
        float c = fbm(uv);
        float cloudMask = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.32, c);
        cloudMask *= smoothstep(0.02, 0.22, d.y);
        sky = mix(sky, uCloudColor, cloudMask * 0.82);
      }

      gl_FragColor = vec4(sky, 1.0);
    }
  `;

  const geo = new THREE.SphereGeometry(180, 32, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'AtmosphericSkyDome';
  return { mesh, uniforms };
}
