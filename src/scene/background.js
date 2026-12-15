import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

// Full-screen background: the white "day" world with a warm halo behind the orb,
// the ink "night" world, and a noise-dissolve with a glowing orange edge between them.
// Colors are written as sRGB directly so they match the CSS exactly.
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uMix;
  uniform float uAspect;
  uniform vec2 uOrb;
  uniform float uOrbR;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 q = vec2((uv.x - uOrb.x) * uAspect, uv.y - uOrb.y);
    float d = length(q);

    // Day: white paper, warm halo and two hairline circles around the orb.
    vec3 day = vec3(1.0);
    float glow = smoothstep(uOrbR * 2.9, 0.0, d);
    day = mix(day, vec3(1.0, 0.949, 0.867), glow * 0.9);
    float c1 = 1.0 - smoothstep(0.0, 0.0022, abs(d - uOrbR * 1.92));
    float c2 = 1.0 - smoothstep(0.0, 0.0022, abs(d - uOrbR * 1.62));
    day = mix(day, vec3(0.973, 0.898, 0.784), (c1 + c2) * 0.6);

    // Night: brand ink with an amber glow under the orb.
    vec3 night = vec3(0.086, 0.090, 0.082);
    night = mix(night, vec3(0.36, 0.19, 0.02), smoothstep(uOrbR * 3.6, 0.0, d) * 0.75);

    // Dissolve front, drifting slowly.
    float n = fbm(vec2(uv.x * uAspect, uv.y) * 2.4 + vec2(uTime * 0.02, -uTime * 0.035));
    float t = mix(-0.12, 1.12, uMix);
    float m = smoothstep(n - 0.05, n + 0.05, t);
    float edge = (1.0 - smoothstep(0.0, 0.03, abs(n - t))) * step(0.002, uMix) * step(uMix, 0.998);

    vec3 col = mix(day, night, m);
    col = mix(col, vec3(1.0, 0.6, 0.0), edge * 0.95);

    // Vignette: barely there in the day, deeper at night.
    float v = length(uv - 0.5);
    col *= 1.0 - mix(0.05, 0.42, m) * smoothstep(0.25, 0.85, v);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createBackground() {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uMix: { value: 0 },
      uAspect: { value: 1 },
      uOrb: { value: new Vector2(0.7, 0.5) },
      uOrbR: { value: 0.15 },
    },
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, uniforms: material.uniforms };
}
