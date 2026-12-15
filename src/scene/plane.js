import {
  BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, Mesh,
  MeshPhysicalMaterial, NormalBlending, Points, ShaderMaterial, Vector3,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

// The Telegram paper plane from the original logo, extruded into 3D.
const PLANE_PATH = 'M81 22 69 78c-.9 4-3.3 5-6.7 3.1L44 67.6l-8.8 8.5c-1 1-1.8 1.8-3.8 1.8l1.4-18.7 34-30.7c1.5-1.3-.3-2-2.2-.7L22.5 54.3l-18-5.6c-3.9-1.2-4-3.9.8-5.8l70.4-27.1c3.3-1.2 6.2.8 5.3 6.2Z';
const NOSE_ANGLE = 0.6; // direction the nose points in the logo, radians from +x

function planeGeometry() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${PLANE_PATH}"/></svg>`;
  const data = new SVGLoader().parse(svg);
  const shapes = data.paths.flatMap((p) => p.toShapes(true));
  const geo = new ExtrudeGeometry(shapes, {
    depth: 6, curveSegments: 10,
    bevelEnabled: true, bevelThickness: 2, bevelSize: 1.4, bevelSegments: 3,
  });
  geo.center();
  // SVG y points down. Flipping y and z together keeps the triangle winding correct.
  geo.scale(0.012, -0.012, -0.012);
  geo.computeVertexNormals();
  return geo;
}

// A trail of fading points left behind the plane.
function createTrail(count, pixelRatio) {
  const positions = new Float32Array(count * 3);
  const births = new Float32Array(count).fill(-100);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(positions, 3));
  geo.setAttribute('aBirth', new BufferAttribute(births, 1));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uLife: { value: 1.4 },
      uPx: { value: pixelRatio },
      uNight: { value: 0 },
      uColor: { value: new Color(0xff9900) },
    },
    vertexShader: /* glsl */ `
      attribute float aBirth;
      uniform float uTime, uLife, uPx;
      varying float vA;
      void main() {
        float age = (uTime - aBirth) / uLife;
        vA = clamp(1.0 - age, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (2.0 + 9.0 * vA) * (9.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uNight;
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * pow(vA, 1.6);
        vec3 c = mix(uColor, vec3(1.0, 0.85, 0.55), uNight * 0.5);
        gl_FragColor = vec4(c, a * mix(0.55, 0.9, uNight));
      }
    `,
  });
  const points = new Points(geo, material);
  points.frustumCulled = false;
  let head = 0;
  const last = new Vector3(1e9, 0, 0);

  function emit(pos, time) {
    if (pos.distanceToSquared(last) < 0.0009) return; // only emit while moving
    last.copy(pos);
    positions[head * 3] = pos.x;
    positions[head * 3 + 1] = pos.y;
    positions[head * 3 + 2] = pos.z;
    births[head] = time;
    head = (head + 1) % count;
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aBirth.needsUpdate = true;
  }

  return { points, material, emit };
}

export function createPlane({ pixelRatio, trailCount = 110 }) {
  const mesh = new Mesh(
    planeGeometry(),
    new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1 })
  );
  const trail = createTrail(trailCount, pixelRatio);

  const pos = new Vector3();
  const prev = new Vector3();
  const orbitLocal = new Vector3();
  const orbitWorld = new Vector3();
  const flight = new Vector3();
  let angle = 0;
  let theta = 0;

  /**
   * orbGroup: the orb's group, to orbit around it in the ring's plane.
   * mix: 0 = orbiting the orb, 1 = free flight across the screen.
   */
  function update({ orbGroup, ringTilt, mix, vw, vh, t, dt, scale, night, lift = 0.04 }) {
    theta += dt * (0.55 + mix * 0.2);

    // Orbit: an ellipse just outside the ring, tilted like the ring.
    const R = 2.35;
    orbitLocal.set(Math.cos(theta) * R, Math.sin(theta) * R * 0.33, Math.sin(theta) * R * 0.9);
    orbitLocal.applyAxisAngle(new Vector3(0, 0, 1), -0.42 + ringTilt * 0.4);
    orbitWorld.copy(orbitLocal).applyMatrix4(orbGroup.matrixWorld);

    // Free flight: a wide figure-eight in front of the camera.
    const ft = t * 0.42;
    flight.set(Math.sin(ft) * vw * 0.36, Math.sin(ft * 2.0) * vh * 0.14 + vh * lift, 1.2 + Math.cos(ft) * 1.6);

    prev.copy(pos);
    pos.lerpVectors(orbitWorld, flight, mix);
    mesh.position.copy(pos);
    mesh.scale.setScalar(scale);

    // Point the nose along the direction of travel (in screen space), keep the
    // logo face toward the camera, bank slightly with depth.
    const vx = pos.x - prev.x, vy = pos.y - prev.y, vz = pos.z - prev.z;
    if (vx * vx + vy * vy > 1e-7) {
      const target = Math.atan2(vy, vx) - NOSE_ANGLE;
      let delta = target - angle;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      angle += delta * Math.min(1, dt * 8);
    }
    mesh.rotation.set(Math.max(-0.6, Math.min(0.6, vz * 18)), Math.sin(t * 1.3) * 0.25, angle);

    trail.material.uniforms.uTime.value = t;
    trail.material.uniforms.uNight.value = night;
    trail.emit(pos, t);
  }

  return { mesh, trail: trail.points, update };
}
