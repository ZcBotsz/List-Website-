import { Group, Mesh, MeshPhysicalMaterial, SphereGeometry, TorusGeometry } from 'three';

// The ZC orb: a glossy orange sphere that breathes slightly, inside a ring made
// of four quarter arcs. The arcs sit together as one ring, and split apart
// (spread > 0) in the links scene: one piece per link.
export function createOrb(timeUniform) {
  const group = new Group();

  const orbMat = new MeshPhysicalMaterial({
    color: 0xff9a12,
    roughness: 0.3,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    sheen: 0.6,
    sheenColor: 0xffd28a,
    sheenRoughness: 0.5,
  });
  // Gentle surface wobble so the orb feels alive.
  orbMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float w = sin(position.y * 3.1 + uTime * 0.9) * sin(position.x * 2.7 + uTime * 0.7) * sin(position.z * 2.3 + uTime * 0.6);
        transformed += normal * w * 0.035;`
      );
  };
  const orb = new Mesh(new SphereGeometry(1, 96, 64), orbMat);
  group.add(orb);

  const ringMat = new MeshPhysicalMaterial({
    color: 0xffc061,
    roughness: 0.22,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const ring = new Group();
  ring.rotation.set(1.2, 0, -0.42);
  const spin = new Group();
  ring.add(spin);
  // Pivot each arc around its own midpoint so it tumbles in place.
  const MID = 1.62 * Math.SQRT1_2;
  const arcGeo = new TorusGeometry(1.62, 0.105, 24, 72, Math.PI / 2).translate(-MID, -MID, 0);
  const segments = [];
  for (let i = 0; i < 4; i++) {
    const holder = new Group();
    holder.rotation.z = (i * Math.PI) / 2;
    const arc = new Mesh(arcGeo, ringMat);
    arc.position.set(MID, MID, 0);
    holder.add(arc);
    spin.add(holder);
    segments.push({ holder, arc, angle: (i * Math.PI) / 2 + Math.PI / 4, seed: i * 1.7 + 0.4 });
  }
  group.add(ring);

  function update(state, t, dt, velocity) {
    group.position.set(state.x, state.y, 0);
    group.scale.setScalar(state.s);
    orb.rotation.y += dt * 0.15;

    ring.rotation.x = 1.2 + state.tilt;
    ring.rotation.z = -0.42 + state.tilt * 0.4;
    spin.rotation.z += dt * (0.12 + state.spread * 0.18 + Math.min(Math.abs(velocity) * 0.004, 1.2)) * state.spin;

    // Split the ring: each arc moves out along its middle angle and tumbles a bit.
    const sp = state.spread;
    segments.forEach(({ holder, arc, angle, seed }) => {
      const r = sp * (1.35 + Math.sin(t * 0.6 + seed) * 0.18);
      const local = angle - holder.rotation.z;
      arc.position.set(MID + Math.cos(local) * r, MID + Math.sin(local) * r, Math.sin(t * 0.8 + seed) * 0.5 * sp);
      arc.rotation.x = sp * Math.sin(t * 0.5 + seed) * 0.9;
      arc.rotation.y = sp * Math.cos(t * 0.4 + seed) * 0.7;
    });
  }

  return { group, orb, update };
}
