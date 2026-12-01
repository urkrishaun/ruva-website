import * as THREE from 'three';

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

/* A very faint, slowly turning 3D "moonstone" of stepped gold rings plus a little
   gold dust. It drifts and tilts as the page scrolls and the page colour shifts.
   Everything is thin lines at low opacity so it never competes with the text. */
export function initBackground() {
  const canvas = document.getElementById('bg');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.style.display = 'none';
    return;
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0, 9);
  const isMobile = () => window.innerWidth < 900;

  const GOLD = new THREE.Color('#d4a24c');

  /* ----- Stepped rings (like the carved steps of a moonstone) ----- */
  const rig = new THREE.Group(); // position, scale, tilt
  const disc = new THREE.Group(); // turns slowly
  rig.add(disc);
  scene.add(rig);

  const dotMat = new THREE.PointsMaterial({ color: GOLD, size: 0.045, transparent: true, opacity: 0.1, depthWrite: false });
  const lineMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.1 });
  const radii = [1.2, 1.8, 2.4, 3.0, 3.6, 4.2, 4.8, 5.4, 6.0];
  const rings = radii.map((r, i) => {
    const dotted = i % 2 === 0;
    const n = dotted ? Math.round(r * 42) : 160;
    const p = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      p[k * 3] = Math.cos(a) * r;
      p[k * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const obj = dotted ? new THREE.Points(g, dotMat) : new THREE.LineLoop(g, lineMat);
    obj.position.y = i * 0.1 - 0.4; // each ring sits a little higher: a shallow stepped bowl
    disc.add(obj);
    return { obj, speed: (i % 2 ? -1 : 1) * (0.012 + i * 0.004) };
  });

  /* ----- A little gold dust ----- */
  const count = isMobile() ? 260 : 520;
  const dust = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    dust[i * 3] = (Math.random() - 0.5) * 28;
    dust[i * 3 + 1] = (Math.random() - 0.5) * 24;
    dust[i * 3 + 2] = -10 + Math.random() * 13;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({ color: GOLD, size: 0.035, transparent: true, opacity: 0.22, depthWrite: false });
  const dustPts = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPts);

  /* ----- Scroll keyframes: where the rings sit in each section ----- */
  const defs = [
    { id: null, x: 0, y: 0, s: 1.7, tilt: 1.15, a: 0.07, bg: '#0d2b25' },
    { id: 'collection', x: -4.6, y: 0.6, s: 1.3, tilt: 0.9, a: 0.12, bg: '#0f3731' },
    { id: 'craft', x: 4.6, y: -0.4, s: 1.3, tilt: 0.7, a: 0.11, bg: '#10312c' },
    { id: 'about', x: 0, y: 0, s: 1.9, tilt: 0.45, a: 0.09, bg: '#2b1411' },
    { id: 'contact', x: 0, y: -0.6, s: 1.7, tilt: 1.1, a: 0.1, bg: '#0a2420' },
  ];
  let keys = [];
  function computeKeys() {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    let prev = -1;
    keys = defs.map((d, i) => {
      let at = 0;
      if (d.id) {
        const el = document.getElementById(d.id);
        at = el ? el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.55 : maxScroll;
      }
      at = Math.min(Math.max(at, 0), maxScroll);
      if (i > 0) at = Math.max(at, prev + 1);
      prev = at;
      return { ...d, at, color: new THREE.Color(d.bg) };
    });
  }

  const NUM = ['x', 'y', 's', 'tilt', 'a'];
  const tmpColor = new THREE.Color();
  function sample(scroll) {
    let i = 0;
    while (i < keys.length - 2 && scroll >= keys[i + 1].at) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const t = smooth(Math.min(Math.max((scroll - a.at) / (b.at - a.at), 0), 1));
    const out = {};
    NUM.forEach((k) => (out[k] = lerp(a[k], b[k], t)));
    out.color = tmpColor.copy(a.color).lerp(b.color, t);
    return out;
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    computeKeys();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('load', computeKeys);
  if ('ResizeObserver' in window) new ResizeObserver(computeKeys).observe(document.body);
  resize();

  const cur = { ...sample(window.scrollY) };
  delete cur.color;
  const bgNow = sample(window.scrollY).color.clone();
  let vel = 0;
  let lastY = window.scrollY;
  const clock = new THREE.Clock();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const y = window.scrollY;
    vel = lerp(vel, y - lastY, 0.1);
    lastY = y;

    const target = sample(y);
    NUM.forEach((k) => (cur[k] = lerp(cur[k], target[k], 0.05)));
    bgNow.lerp(target.color, 0.05);
    document.body.style.backgroundColor = '#' + bgNow.getHexString();

    const m = isMobile();
    rig.position.set(cur.x * (m ? 0.25 : 1), cur.y, 0);
    rig.scale.setScalar(cur.s * (m ? 0.8 : 1));
    rig.rotation.x = cur.tilt;
    rig.rotation.z = Math.sin(t * 0.12) * 0.05;

    rings.forEach((r) => (r.obj.rotation.y += dt * r.speed + vel * 0.0004 * Math.sign(r.speed)));

    dotMat.opacity = cur.a;
    lineMat.opacity = cur.a * 0.8;

    dustPts.rotation.y += dt * 0.008;
    dustPts.position.y = y * 0.0005;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
