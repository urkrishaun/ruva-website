import site from '../content/site.json';
import productData from '../content/products.json';
import './style.css';

const items = productData.items || [];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wa = (msg) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;

document.title = `${site.brand} — ${site.tagline}`;

/* A drawn bag in the product's own colours, used when no photo is uploaded */
function bagSvg(color = '#3f5a4a', accent = '#d2bfa0', cls = '') {
  return `
  <svg class="bag ${cls}" viewBox="0 0 200 230" role="img" aria-label="Bag illustration">
    <path d="M62 62 C62 14 138 14 138 62" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>
    <rect x="22" y="56" width="156" height="150" rx="20" fill="${color}"/>
    <rect x="22" y="56" width="156" height="30" rx="14" fill="${accent}"/>
    <rect x="46" y="118" width="108" height="66" rx="10" fill="#000" opacity=".16"/>
    <rect x="88" y="86" width="24" height="46" rx="5" fill="${accent}"/>
    <circle cx="100" cy="124" r="5" fill="#d4a24c"/>
  </svg>`;
}

/* Moonstone (sandakada pahana): concentric rings of petals, dots and lines */
function moonstone() {
  const petals = (count, r0, r1, w) =>
    Array.from({ length: count }, (_, i) => {
      const a = (360 / count) * i;
      return `<path transform="rotate(${a})" d="M0 ${-r1} C${w} ${-(r1 - 18)} ${w} ${-(r0 + 14)} 0 ${-r0} C${-w} ${-(r0 + 14)} ${-w} ${-(r1 - 18)} 0 ${-r1}Z"/>`;
    }).join('');
  const dots = (count, r) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((Math.PI * 2) / count) * i;
      return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="2.2"/>`;
    }).join('');
  return `
  <svg class="stone" viewBox="-210 -210 420 420" aria-hidden="true">
    <g class="ring spin-a"><circle r="204" stroke-dasharray="2 7"/><g>${dots(64, 192)}</g></g>
    <g class="ring spin-b"><g class="petals">${petals(28, 128, 180, 17)}</g></g>
    <g class="ring spin-a"><circle r="118" stroke-dasharray="10 6"/><g>${dots(40, 106)}</g></g>
    <g class="ring spin-b"><g class="petals">${petals(16, 40, 92, 14)}</g></g>
  </svg>`;
}

const lotus = `
  <svg viewBox="-60 -40 120 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4">
    <path d="M0 30 C-14 14 -14 -6 0 -26 C14 -6 14 14 0 30Z"/>
    <path d="M0 30 C-26 26 -42 8 -46 -12 C-26 -8 -10 6 0 30Z"/>
    <path d="M0 30 C26 26 42 8 46 -12 C26 -8 10 6 0 30Z"/>
    <path d="M0 30 C-34 34 -56 22 -58 6 C-40 8 -14 16 0 30Z"/>
    <path d="M0 30 C34 34 56 22 58 6 C40 8 14 16 0 30Z"/>
  </g></svg>`;

const first = items[0] || {};
const words = ['Handmade', 'අතින් සාදන ලද', 'Small batch', 'Made in Sri Lanka', 'ශ්‍රී ලංකාවේ නිපදවන ලදී', 'Finished by hand'];
const marqueeRow = words.map((w) => `<span>${esc(w)}</span>`).join('');

const steps = [
  { si: 'කැපීම', en: 'Cut', text: 'Every panel is marked and cut by hand, one bag at a time, so the pattern sits true.' },
  { si: 'මැසීම', en: 'Stitch', text: 'Stress points are double-stitched so the seams outlast the straps.' },
  { si: 'අවසන් කිරීම', en: 'Finish', text: 'Edges are sealed, hardware is fitted and each bag is inspected before it ships.' },
];

document.getElementById('app').innerHTML = `
  <div class="progress" id="progress"></div>

  <header class="top" id="top-bar">
    <a class="logo" href="#top" aria-label="${esc(site.brand_latin)}">${esc(site.brand)}</a>
    <nav>
      <a href="#collection"><span>Collection</span><small lang="si">එකතුව</small></a>
      <a href="#craft"><span>Craft</span><small lang="si">ශිල්පය</small></a>
      <a href="#about"><span>About</span><small lang="si">අපි ගැන</small></a>
      <a href="#contact"><span>Contact</span><small lang="si">අමතන්න</small></a>
    </nav>
    <a class="pill gold" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Order on WhatsApp</a>
  </header>

  <section class="hero" id="top">
    <div class="art" id="art">
      <div class="stone-wrap" id="stoneWrap">${moonstone()}</div>
      <div class="bagwrap" id="bagWrap">${bagSvg(first.color, first.accent, 'hero-bag')}</div>
    </div>
    <div class="copy">
      <p class="eyebrow"><span lang="si">ආයුබෝවන්</span><i></i><b>Ayubowan</b></p>
      <p class="wordmark">${esc(site.brand)}</p>
      <h1>${esc(site.tagline)}</h1>
      <p class="sub">${esc(site.hero_sub)}</p>
      <div class="cta">
        <a class="pill gold" href="#collection">See the collection</a>
        <a class="pill" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Order on WhatsApp</a>
      </div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="track">${marqueeRow}${marqueeRow}${marqueeRow}${marqueeRow}</div></div>

  <section class="collection" id="collection">
    <header class="head reveal">
      <p class="kicker" lang="si">එකතුව</p>
      <h2>The collection</h2>
      <p class="hint">Tap a bag to see it up close.</p>
    </header>
    <div class="grid">
      ${items
        .map(
          (p, i) => `
        <div class="card-wrap reveal">
          <article class="card" data-i="${i}" tabindex="0" role="button" aria-label="View ${esc(p.name)}" style="--c:${esc(p.color)};--a:${esc(p.accent)}">
            <div class="media">
              ${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" draggable="false" />` : bagSvg(p.color, p.accent)}
            </div>
            <div class="info">
              <h3>${esc(p.name)}</h3>
              <p>${esc(p.description)}</p>
              <div class="buy">
                <span class="price">${esc(p.price)}</span>
                <a class="pill gold small" href="${wa('Hi! I would like to order: ' + p.name)}" target="_blank" rel="noopener"><span lang="si">ඇණවුම් කරන්න</span></a>
              </div>
            </div>
          </article>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <div class="band" aria-hidden="true"></div>

  <section class="craft" id="craft">
    <header class="head reveal">
      <p class="kicker" lang="si">අපේ ශිල්පය</p>
      <h2>The craft</h2>
    </header>
    <div class="steps">
      ${steps
        .map(
          (s) => `
        <div class="step reveal">
          <span class="si" lang="si">${s.si}</span>
          <h3>${s.en}</h3>
          <p>${s.text}</p>
        </div>`
        )
        .join('')}
    </div>
  </section>

  <section class="about" id="about">
    <div class="lotus reveal" aria-hidden="true">${lotus}</div>
    <p class="kicker reveal" lang="si">අපි ගැන</p>
    <h2 class="reveal">${esc(site.about_title)}</h2>
    <p class="reveal">${esc(site.about_text)}</p>
  </section>

  <section class="contact" id="contact">
    <div class="bgstone" aria-hidden="true">${moonstone()}</div>
    <div class="inner">
      <p class="kicker reveal" lang="si">අප අමතන්න</p>
      <h2 class="reveal">${esc(site.contact_title)}</h2>
      <p class="reveal">${esc(site.contact_text)}</p>
      <div class="cta reveal">
        <a class="pill gold" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Message on WhatsApp</a>
        <a class="pill" href="${esc(site.instagram)}" target="_blank" rel="noopener">Instagram</a>
        <a class="pill" href="mailto:${esc(site.email)}">Email</a>
      </div>
    </div>
  </section>

  <div class="band" aria-hidden="true"></div>
  <footer>
    <span class="flogo">${esc(site.brand)}</span>
    <span>© ${new Date().getFullYear()} · Made in Sri Lanka · <span lang="si">ශ්‍රී ලංකාවේ නිපදවන ලදී</span></span>
  </footer>

  <dialog id="quick" aria-label="Bag details">
    <button class="close" id="quickClose" aria-label="Close">×</button>
    <div class="q-grid" id="quickBody"></div>
  </dialog>
`;

/* ---------- Opening splash ---------- */
const root = document.documentElement;
if (reduce) {
  root.classList.add('ready');
} else {
  const splash = document.createElement('div');
  splash.id = 'splash';
  splash.innerHTML = `<div><p class="mark">${esc(site.brand)}</p><span class="line"></span></div>`;
  document.body.appendChild(splash);
  setTimeout(() => {
    splash.classList.add('done');
    root.classList.add('ready');
    setTimeout(() => splash.remove(), 900);
  }, 1500);
}

/* ---------- Header, progress bar, hero parallax ---------- */
const bar = document.getElementById('top-bar');
const prog = document.getElementById('progress');
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    bar.classList.toggle('solid', window.scrollY > 40);
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const art = document.getElementById('art');
const stoneWrap = document.getElementById('stoneWrap');
const bagWrap = document.getElementById('bagWrap');
if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  window.addEventListener('pointermove', (e) => {
    const r = art.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    stoneWrap.style.transform = `translate(${(x * -26).toFixed(1)}px, ${(y * -26).toFixed(1)}px)`;
    bagWrap.style.transform = `translate(${(x * 38).toFixed(1)}px, ${(y * 38).toFixed(1)}px)`;
  });
}

/* ---------- Card tilt (mouse devices only) ---------- */
const cards = document.querySelectorAll('.card');
if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  cards.forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      c.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      c.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
    c.addEventListener('pointerleave', () => {
      c.style.setProperty('--rx', '0deg');
      c.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------- Quick view dialog ---------- */
const dlg = document.getElementById('quick');
const body = document.getElementById('quickBody');
function openQuick(i) {
  const p = items[i];
  if (!p) return;
  body.innerHTML = `
    <div class="q-media" style="--c:${esc(p.color)}">
      ${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" draggable="false" />` : bagSvg(p.color, p.accent)}
    </div>
    <div class="q-info">
      <p class="kicker" lang="si">රුව</p>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.description)}</p>
      <p class="price">${esc(p.price)}</p>
      <a class="pill gold" href="${wa('Hi! I would like to order: ' + p.name)}" target="_blank" rel="noopener">Order on WhatsApp</a>
    </div>`;
  if (typeof dlg.showModal === 'function') dlg.showModal();
}
cards.forEach((c) => {
  c.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    openQuick(Number(c.dataset.i));
  });
  c.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openQuick(Number(c.dataset.i));
    }
  });
});
document.getElementById('quickClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) dlg.close();
});

/* ---------- Scroll reveal ---------- */
const els = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduce) {
  root.classList.add('js');
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 }
  );
  els.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 110}ms`;
    io.observe(el);
  });
}
