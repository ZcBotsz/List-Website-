import {
  DirectionalLight, MathUtils, NeutralToneMapping, PerspectiveCamera, PMREMGenerator,
  Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBackground } from './background.js';
import { createOrb } from './orb.js';
import { createPlane } from './plane.js';
import { createParticles } from './particles.js';

const CAM_Z = 9;
const FOV = 35;
const KEYS = ['x', 'y', 's', 'spread', 'tilt', 'plane', 'cz', 'spin', 'energy', 'labels'];

// One state per scene. x/y are fractions of the visible width/height, s scales the base orb size.
function sceneStates(mobile) {
  return mobile
    ? [
        { x: 0.08, y: -0.355, s: 0.74, spread: 0, tilt: 0, plane: 0, cz: 0, spin: 1, energy: 1, labels: 0 },
        { x: 0.27, y: 0.35, s: 0.48, spread: 0.85, tilt: 0.25, plane: 0, cz: 0, spin: 1.6, energy: 1.4, labels: 0 },
        { x: 0, y: 0.25, s: 0.82, spread: 0, tilt: 0.3, plane: 1, cz: -0.6, spin: 1, energy: 1.8, labels: 0 },
        { x: 0, y: 0.28, s: 0.55, spread: 0, tilt: -0.1, plane: 0, cz: 0, spin: 0.4, energy: 0.35, labels: 0 },
      ]
    : [
        { x: 0.25, y: -0.02, s: 1, spread: 0, tilt: 0, plane: 0, cz: 0, spin: 1, energy: 1, labels: 1 },
        { x: 0.36, y: 0.27, s: 0.5, spread: 1, tilt: 0.25, plane: 0, cz: 0, spin: 1.6, energy: 1.4, labels: 0 },
        { x: 0.2, y: 0, s: 1, spread: 0, tilt: 0.3, plane: 1, cz: -1, spin: 1, energy: 1.8, labels: 0 },
        { x: 0, y: 0.2, s: 0.5, spread: 0, tilt: -0.1, plane: 0, cz: 0, spin: 0.4, energy: 0.35, labels: 0 },
      ];
}

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Day -> night when scene 3 arrives, back to day for scene 4. Kept quick so the
// white text of scene 3 is never on a white background for long.
function nightAt(p) {
  if (p <= 1) return 0;
  if (p <= 2) return smooth(0.12, 0.6, p - 1);
  return 1 - smooth(0.08, 0.5, p - 2);
}

export async function createWorld({ canvas, onProgress = () => {}, onTooSlow = () => {} }) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: pixelRatio < 2,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);

  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  pmrem.dispose();
  onProgress(0.6);

  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(-4, 5, 6);
  const rim = new DirectionalLight(0xffa531, 2.2);
  rim.position.set(5, -2, -5);
  scene.add(key, rim);

  const time = { value: 0 };
  const bg = createBackground();
  const orb = createOrb(time);
  const plane = createPlane({ pixelRatio });
  const maxParticles = coarse ? 320 : 700;
  const particles = createParticles({ count: maxParticles, pixelRatio });
  scene.add(bg.mesh, particles.points, orb.group, plane.trail, plane.mesh);

  // ----- Layout -----
  let vw = 1, vh = 1, base = 1, mobile = false, states = sceneStates(false);
  let lastW = 0, lastH = 0;

  function resize(force = false) {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    // Phones resize the viewport when the URL bar hides; ignore small height-only changes.
    if (!force && w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    vh = 2 * CAM_Z * Math.tan(MathUtils.degToRad(FOV / 2));
    vw = vh * camera.aspect;
    mobile = w < 800;
    base = mobile ? Math.min(vh * 0.14, vw * 0.25) : Math.min(vh * 0.17, vw * 0.13);
    states = sceneStates(mobile);
    bg.uniforms.uAspect.value = camera.aspect;
  }
  resize(true);

  // ----- State -----
  const cur = { ...states[0], night: 0 };
  const target = { ...states[0], night: 0 };
  const intro = { v: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  function computeTarget(p) {
    const i = MathUtils.clamp(Math.floor(p), 0, states.length - 1);
    const j = Math.min(i + 1, states.length - 1);
    const f = easeInOut(MathUtils.clamp(p - i, 0, 1));
    for (const k of KEYS) target[k] = MathUtils.lerp(states[i][k], states[j][k], f);
    target.night = nightAt(p);
  }

  // ----- Performance guard -----
  let monitoring = false, frames = 0, acc = 0, level = 0;
  function monitor(dt) {
    if (!monitoring || dt > 0.25) return;
    frames++; acc += dt;
    if (acc < 2) return;
    const fps = frames / acc;
    frames = 0; acc = 0;
    if (fps < 32 && level === 0) {
      level = 1;
      pixelRatio = 1;
      renderer.setPixelRatio(1);
      resize(true);
      particles.setCount(Math.floor(maxParticles / 2));
    } else if (fps < 26 && level === 1) {
      monitoring = false;
      onTooSlow();
    } else if (level === 1 || fps >= 50) {
      monitoring = false; // stable enough, stop measuring
    }
  }

  // ----- Frame -----
  const orbWorld = new Vector3();
  const info = { night: 0, orbX: 0, orbY: 0, orbR: 0, labels: 0 };
  let last = performance.now();
  let elapsed = 0;

  function update(p, velocity = 0) {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    time.value = elapsed;
    monitor(dt);

    computeTarget(p);
    const k = 1 - Math.exp(-dt * 5);
    const kn = 1 - Math.exp(-dt * 9);
    for (const key of KEYS) cur[key] += (target[key] - cur[key]) * k;
    cur.night += (target.night - cur.night) * kn;

    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    camera.position.set(mouse.x * 0.35, -mouse.y * 0.22, CAM_Z + cur.cz);
    camera.lookAt(0, 0, 0);

    const iv = intro.v;
    const ie = 1 - Math.pow(1 - iv, 3);
    orb.update(
      {
        x: cur.x * vw,
        y: cur.y * vh,
        s: base * cur.s * (0.001 + ie),
        spread: cur.spread,
        tilt: cur.tilt + (1 - ie) * 1.1,
        spin: cur.spin,
      },
      elapsed, dt, velocity
    );
    orb.group.updateMatrixWorld();

    plane.update({
      orbGroup: orb.group,
      ringTilt: cur.tilt,
      mix: smooth(0, 1, cur.plane),
      vw, vh, t: elapsed, dt, lift: mobile ? 0.24 : 0.04,
      scale: MathUtils.lerp(base * cur.s * 0.42, mobile ? 0.42 : 0.55, smooth(0, 1, cur.plane)) * ie,
      night: cur.night,
    });

    particles.uniforms.uTime.value = elapsed;
    particles.uniforms.uNight.value = cur.night;
    particles.uniforms.uEnergy.value = cur.energy;

    // Where the orb is on screen (for the halo and the HTML labels).
    orb.group.getWorldPosition(orbWorld).project(camera);
    const visH = 2 * camera.position.z * Math.tan(MathUtils.degToRad(FOV / 2));
    const r = (base * cur.s * ie) / visH;
    bg.uniforms.uTime.value = elapsed;
    bg.uniforms.uMix.value = cur.night;
    bg.uniforms.uOrb.value.set(orbWorld.x * 0.5 + 0.5, orbWorld.y * 0.5 + 0.5);
    bg.uniforms.uOrbR.value = r;

    renderer.render(scene, camera);

    info.night = cur.night;
    info.orbX = (orbWorld.x * 0.5 + 0.5) * lastW;
    info.orbY = (1 - (orbWorld.y * 0.5 + 0.5)) * lastH;
    info.orbR = r * lastH;
    info.labels = cur.labels * ie;
    return info;
  }

  // Compile shaders before the first visible frame, so there is no stutter after the loader.
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  onProgress(0.85);
  update(0);
  onProgress(1);

  function dispose() {
    renderer.dispose();
    renderer.forceContextLoss();
  }

  return {
    update,
    resize,
    intro,
    startMonitor() { monitoring = true; frames = 0; acc = 0; },
    dispose,
  };
}
