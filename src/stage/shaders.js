/* Sky dome, reflective floor and the soft halo around the light strips. */
import { Color } from 'three';

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
    return v;
  }
`;

export const skyShader = {
  uniforms: {
    uHorizon: { value: new Color() },
    uTop: { value: new Color() },
    uCloud: { value: new Color() },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uHorizon, uTop, uCloud;
    uniform float uTime;
    varying vec3 vDir;
    ${NOISE}
    void main() {
      vec3 d = normalize(vDir);
      float h = max(d.y, 0.0);
      vec3 sky = mix(uHorizon, uTop, smoothstep(0.02, 0.34, h));
      vec2 p = d.xz / (h + 0.16) * 0.9 + vec2(uTime * 0.008, uTime * 0.004);
      float n = fbm(p + fbm(p * 1.7) * 0.8);
      float cover = smoothstep(0.46, 0.78, n) * smoothstep(0.05, 0.2, h);
      sky = mix(sky, uCloud, cover * 0.75);
      gl_FragColor = vec4(sky, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

/* Passed to three's Reflector, which fills tDiffuse and textureMatrix. */
export const floorShader = {
  name: 'PlazaFloor',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uFloor: { value: new Color() },
    uMirror: { value: new Color() },
    uFog: { value: new Color() },
    uDensity: { value: 0.01 },
    uStripes: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uFloor, uMirror, uFog;
    uniform float uDensity, uStripes;
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec3 vWorld;
    float joint(float v, float size) {
      float f = abs(fract(v / size) - 0.5) * size;
      float w = fwidth(v) * 1.2 + 0.012;
      return (1.0 - smoothstep(0.0, w, size * 0.5 - f)) * min(1.0, 0.05 / w);
    }
    void main() {
      vec3 toEye = cameraPosition - vWorld;
      float dist = length(toEye);
      float grazing = 1.0 - clamp(toEye.y / dist, 0.0, 1.0);

      vec2 uv = vUv.xy / vUv.w;
      vec3 mirror = vec3(0.0);
      for (int i = -2; i <= 2; i++) {
        mirror += texture2D(tDiffuse, uv + vec2(float(i) * 0.0009, float(i) * 0.0022)).rgb;
      }
      mirror /= 5.0;

      vec3 base = uFloor;
      float inHall = smoothstep(11.0, 9.0, abs(vWorld.x)) * smoothstep(-2.0, -10.0, vWorld.z)
        * smoothstep(-202.0, -196.0, vWorld.z);
      float band = fract((vWorld.z + vWorld.x * 0.55) / 2.1);
      float lit = smoothstep(0.0, 0.08, band) * smoothstep(0.52, 0.44, band);
      base = mix(base, base * mix(0.74, 1.12, lit), uStripes * inHall);
      float seams = max(joint(vWorld.x, 4.0), joint(vWorld.z, 4.0));
      base *= 1.0 - seams * 0.35;

      vec3 shade = mix(base, mirror * uMirror, mix(0.16, 0.62, pow(grazing, 3.0)));
      float fog = 1.0 - exp(-uDensity * uDensity * dist * dist);
      gl_FragColor = vec4(mix(shade, uFog, fog), 1.0);
      #include <colorspace_fragment>
    }
  `,
};

export const haloShader = {
  uniforms: { uColor: { value: new Color('#ffc46b') }, uPower: { value: 0 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying float vDepth;
    void main() {
      vUv = uv;
      vec4 world = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        world = instanceMatrix * world;
      #endif
      vec4 mv = modelViewMatrix * world;
      vDepth = -mv.z;
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uPower;
    varying vec2 vUv;
    varying float vDepth;
    void main() {
      float across = 1.0 - abs(vUv.y * 2.0 - 1.0);
      float ends = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
      float a = pow(across, 2.6) * ends * uPower * exp(-vDepth * 0.016);
      gl_FragColor = vec4(uColor * a, a);
      #include <colorspace_fragment>
    }
  `,
};
