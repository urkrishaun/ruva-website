import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildBag } from './bag.js';
import site from '../content/site.json';
import productData from '../content/products.json';
import './style.css';

const items = productData.items || [];
const n = items.length;
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Page content (all text comes from /content/*.json, edited via the CMS) ---------- */
const wa = (msg) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;

document.title = `${site.brand} — ${site.tagline}`;
document.getElementById('ghost').textContent = site.brand;

document.getElementById('app').innerHTML = `
  <header class="top">
    <a class="logo" href="#" aria-label="${esc(site.brand_latin)}">${esc(site.brand)}</a>
    <a class="pill" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Order on WhatsApp</a>
  </header>

  <main>
    <section class="panel hero">
      <div class="copy">
        <h1>${esc(site.tagline)}</h1>
        <p>${esc(site.hero_sub)}</p>
      </div>
    </section>

    ${items
      .map(
        (p, i) => `
      <section class="panel product ${i % 2 === 0 ? 'text-left' : 'text-right'}">
        <div class="copy">
          <p class="count">${i + 1} of ${n}</p>
          <h2>${esc(p.name)}</h2>
          <p>${esc(p.description)}</p>
          ${p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" />` : ''}
          <p class="price">${esc(p.price)}</p>
          <a class="pill dark" href="${wa('Hi! I would like to order: ' + p.name)}" target="_blank" rel="noopener">Order this bag</a>
        </div>
      </section>`
      )
      .join('')}

    <section class="panel about">
      <div class="copy center">
        <h2>${esc(site.about_title)}</h2>
        <p>${esc(site.about_text)}</p>
      </div>
    </section>

    <section class="panel contact">
      <div class="copy center">
        <h2>${esc(site.contact_title)}</h2>
        <p>${esc(site.contact_text)}</p>
        <div class="row">
          <a class="pill dark" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Message on WhatsApp</a>
          <a class="pill" href="${esc(site.instagram)}" target="_blank" rel="noopener">Instagram</a>
          <a class="pill" href="mailto:${esc(site.email)}">Email</a>
        </div>
        <p class="foot">© ${new Date().getFullYear()} ${esc(site.brand)}</p>
      </div>
    </section>
  </main>
`;

/* ---------- Three.js scene ---------- */
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
camera.position.set(0, 0.3, 7);

const key = new THREE.DirectionalLight('#ffffff', 1.4);
key.position.set(3, 4, 5);
scene.add(key, new THREE.AmbientLight('#ffffff', 0.35));

const { group, bag, bodyMat, accentMat } = buildBag();
scene.add(group);

const total = n + 3; // hero + products + about + contact
const isMobile = () => window.innerWidth < 800;

// Where the bag sits and how it is turned for each section
function pose(s) {
  const m = isMobile();
  if (s === 0) return { x: 0, y: m ? 0.5 : 0, ry: 0.55, rx: 0.12, scale: m ? 1.0 : 1.25 };
  if (s <= n) {
    const textLeft = (s - 1) % 2 === 0; // text on the left => bag on the right
    return {
      x: m ? 0 : textLeft ? 1.5 : -1.5,
      y: m ? 1.0 : 0,
      ry: s * 1.35 + (textLeft ? -0.4 : 0.4),
      rx: 0.1 + (s % 2) * 0.12,
      scale: m ? 0.85 : 1.1,
    };
  }
  return { x: 0, y: m ? 1.0 : 0.2, ry: (n + 1) * 1.35 + (s - n) * 1.2, rx: 0.05, scale: m ? 0.8 : 0.95 };
}

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const lerpPose = (a, b, t) => {
  const o = {};
  for (const k in a) o[k] = lerp(a[k], b[k], t);
  return o;
};

const cur = pose(0);
const cBody = new THREE.Color(items[0]?.color || '#3f5a4a');
const cAccent = new THREE.Color(items[0]?.accent || '#d2bfa0');
const cBg = new THREE.Color(items[0]?.bg || '#dde6dc');
const tmpA = new THREE.Color();
const tmpB = new THREE.Color();

function colorAt(c, prop, out) {
  const i = Math.min(Math.floor(c), n - 1);
  const j = Math.min(i + 1, n - 1);
  const t = smooth(Math.min(Math.max(c - i, 0), 1));
  tmpA.set(items[i][prop]);
  tmpB.set(items[j][prop]);
  return out.copy(tmpA).lerp(tmpB, t);
}

const ghost = document.getElementById('ghost');

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();

function frame() {
  const t = clock.getElapsedTime();
  const scrollF = Math.min(Math.max(window.scrollY / window.innerHeight, 0), total - 1);
  const i0 = Math.min(Math.floor(scrollF), total - 2);
  const target = lerpPose(pose(i0), pose(i0 + 1), smooth(scrollF - i0));

  const k = reduce ? 1 : 0.07;
  for (const prop in target) cur[prop] = lerp(cur[prop], target[prop], k);

  const bob = reduce ? 0 : Math.sin(t * 1.2) * 0.05;
  group.position.set(cur.x, cur.y + bob, 0);
  group.scale.setScalar(cur.scale);
  bag.rotation.set(cur.rx, cur.ry + (reduce ? 0 : Math.sin(t * 0.6) * 0.05), 0);

  if (n > 0) {
    const c = Math.min(Math.max(scrollF - 1, 0), n - 1);
    colorAt(c, 'color', cBody);
    colorAt(c, 'accent', cAccent);
    colorAt(c, 'bg', cBg);
    bodyMat.color.copy(cBody);
    accentMat.color.copy(cAccent);
    document.documentElement.style.setProperty('--bg', '#' + cBg.getHexString());
  }

  // The big wordmark behind the bag fades and drifts away after the hero
  const gOut = Math.min(scrollF, 1);
  ghost.style.opacity = String(1 - gOut);
  ghost.style.transform = `translate(-50%, calc(-50% - ${gOut * 12}vh)) scale(${1 + gOut * 0.15})`;

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
