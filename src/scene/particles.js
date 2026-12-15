import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';

// A field of small orange specks drifting upward. Calm at the end of the page.
export function createParticles({ count, pixelRatio }) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = -7 + Math.random() * 10;
    seeds[i] = Math.random();
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new BufferAttribute(seeds, 1));

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPx: { value: pixelRatio },
      uNight: { value: 0 },
      uEnergy: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime, uPx, uEnergy;
      varying float vSeed;
      void main() {
        vSeed = aSeed;
        vec3 p = position;
        p.y = mod(p.y + 5.0 + uTime * (0.05 + aSeed * 0.12) * uEnergy, 10.0) - 5.0;
        p.x += sin(uTime * 0.3 + aSeed * 31.0) * 0.25;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (1.6 + aSeed * 3.4) * (9.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d);
        vec3 day = mix(vec3(1.0, 0.6, 0.0), vec3(0.95, 0.75, 0.45), vSeed);
        vec3 night = mix(vec3(1.0, 0.72, 0.3), vec3(1.0), vSeed * 0.4);
        gl_FragColor = vec4(mix(day, night, uNight), a * mix(0.5, 0.75, uNight));
      }
    `,
  });

  const points = new Points(geo, material);
  points.frustumCulled = false;

  function setCount(n) { geo.setDrawRange(0, Math.min(n, count)); }

  return { points, uniforms: material.uniforms, setCount };
}
