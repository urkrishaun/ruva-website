import * as THREE from 'three';

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

/* A golden lotus, dotted halos and drifting gold dust that bloom, move and
   change colour as the page scrolls. Drawn behind all the content. */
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
  const LIGHT = new THREE.Color('#f3d58b');

  /* ----- Petal (a curved leaf shape, pointing up from the origin) ----- */
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.38, 0.25, 0.32, 0.85, 0, 1.15);
  shape.bezierCurveTo(-0.32, 0.85, -0.38, 0.25, 0, 0);
  const fillGeo = new THREE.ShapeGeometry(shape, 14);
  const pos = fillGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, -pos.getY(i) * pos.getY(i) * 0.22);
  const edgeGeo = new THREE.EdgesGeometry(fillGeo, 40);

  const rig = new THREE.Group(); // position, scale and tilt
  const lotus = new THREE.Group(); // spins around the flower's own axis
  rig.add(lotus);
  scene.add(rig);

  const layerDefs = [
    { n: 12, len: 1.0, off: 0, open: 1.0, color: GOLD },
    { n: 12, len: 0.8, off: Math.PI / 12, open: 0.85, color: LIGHT },
    { n: 8, len: 0.55, off: Math.PI / 8, open: 0.65, color: GOLD },
  ];
  const layers = layerDefs.map((d) => {
    const fillMat = new THREE.MeshBasicMaterial({
      color: d.color, transparent: true, opacity: 0.1, side: THREE.DoubleSide,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const lineMat = new THREE.LineBasicMaterial({ color: d.color, transparent: true, opacity: 0.6 });
    const tilts = [];
    for (let i = 0; i < d.n; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = d.off + (i / d.n) * Math.PI * 2;
      pivot.scale.setScalar(d.len);
      const tilt = new THREE.Group();
      tilt.add(new THREE.Mesh(fillGeo, fillMat));
      tilt.add(new THREE.LineSegments(edgeGeo, lineMat));
      pivot.add(tilt);
      lotus.add(pivot);
      tilts.push(tilt);
    }
    return { ...d, fillMat, lineMat, tilts };
  });

  /* ----- Dotted halos around the flower ----- */
  const ringMat = new THREE.PointsMaterial({ color: GOLD, size: 0.055, transparent: true, opacity: 0.6, depthWrite: false });
  function ring(r, n) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(g, ringMat);
    rig.add(pts);
    return pts;
  }
  const r1 = ring(2.3, 96);
  const r2 = ring(3.1, 128);
  const r3 = ring(3.9, 160);
  r2.rotation.x = 0.35;
  r3.rotation.z = 0.28;

  /* ----- Gold dust ----- */
  const count = isMobile() ? 450 : 900;
  const dust = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    dust[i * 3] = (Math.random() - 0.5) * 28;
    dust[i * 3 + 1] = (Math.random() - 0.5) * 24;
    dust[i * 3 + 2] = -10 + Math.random() * 13;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dustMat = new THREE.PointsMaterial({
    color: LIGHT, size: 0.05, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const dustPts = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPts);

  /* ----- Scroll keyframes: where the flower sits in each section ----- */
  const defs = [
    { id: null, x: 0, y: 0.2, s: 1.5, tilt: 1.15, open: 0.25, a: 0.6, bg: '#0d2b25' },
    { id: 'collection', x: 3.4, y: 0, s: 1.3, tilt: 0.95, open: 0.6, a: 0.55, bg: '#0f3731' },
    { id: 'craft', x: -3.4, y: 0, s: 1.3, tilt: 0.75, open: 0.85, a: 0.4, bg: '#10312c' },
    { id: 'about', x: 0, y: 0, s: 1.9, tilt: 0.5, open: 1, a: 0.45, bg: '#2b1411' },
    { id: 'contact', x: 0, y: -0.4, s: 1.6, tilt: 1.2, open: 0.5, a: 0.5, bg: '#0a2420' },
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

  const NUM = ['x', 'y', 's', 'tilt', 'open', 'a'];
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
  let spin = 0;
  let vel = 0;
  let lastY = window.scrollY;
  const clock = new THREE.Clock();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const y = window.scrollY;
    vel = lerp(vel, y - lastY, 0.15);
    lastY = y;

    const target = sample(y);
    NUM.forEach((k) => (cur[k] = lerp(cur[k], target[k], 0.06)));
    bgNow.lerp(target.color, 0.06);
    document.body.style.backgroundColor = '#' + bgNow.getHexString();

    const m = isMobile();
    rig.position.set(cur.x * (m ? 0.3 : 1), cur.y + (m ? 0.9 : 0), 0);
    rig.scale.setScalar(cur.s * (m ? 0.72 : 1));
    rig.rotation.x = cur.tilt;

    spin += dt * 0.1 + vel * 0.0025;
    lotus.rotation.y = spin;
    r1.rotation.y += dt * 0.12 + vel * 0.002;
    r2.rotation.y -= dt * 0.09 + vel * 0.0015;
    r3.rotation.y += dt * 0.06 + vel * 0.001;

    layers.forEach((l) => {
      const ang = 0.05 + cur.open * 1.4 * l.open;
      l.tilts.forEach((t) => (t.rotation.x = ang));
      l.fillMat.opacity = 0.16 * cur.a;
      l.lineMat.opacity = 1.1 * cur.a;
    });
    ringMat.opacity = 0.9 * cur.a;

    dustPts.rotation.y += dt * 0.012;
    dustPts.position.y = y * 0.0007;
    dustMat.opacity = 0.35 + Math.min(Math.abs(vel) * 0.02, 0.35);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
