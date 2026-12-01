import site from '../content/site.json';
import productData from '../content/products.json';
import './style.css';

const items = productData.items || [];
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

/* The moonstone (sandakada pahana) — concentric rings of petals, dots and lines */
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
    <g class="ring spin-a"><circle r="200" stroke-dasharray="2 7"/><g>${dots(60, 186)}</g></g>
    <g class="ring spin-b"><g class="petals">${petals(24, 120, 172, 17)}</g></g>
    <g class="ring spin-a"><circle r="108" stroke-dasharray="10 6"/><g>${dots(36, 96)}</g></g>
    <g class="ring spin-b"><g class="petals">${petals(16, 40, 86, 14)}</g></g>
  </svg>`;
}

const first = items[0] || {};

document.getElementById('app').innerHTML = `
  <header class="top">
    <a class="logo" href="#top" aria-label="${esc(site.brand_latin)}">${esc(site.brand)}</a>
    <nav>
      <a href="#collection">Collection</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
    <a class="pill gold" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Order on WhatsApp</a>
  </header>

  <section class="hero" id="top">
    <div class="art">
      ${moonstone()}
      ${bagSvg(first.color, first.accent, 'hero-bag')}
    </div>
    <div class="copy">
      <p class="wordmark">${esc(site.brand)}</p>
      <h1>${esc(site.tagline)}</h1>
      <p class="sub">${esc(site.hero_sub)}</p>
      <div class="cta">
        <a class="pill gold" href="#collection">See the collection</a>
        <a class="pill" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Order on WhatsApp</a>
      </div>
    </div>
  </section>

  <section class="collection" id="collection">
    <h2 class="reveal">The collection</h2>
    <div class="grid">
      ${items
        .map(
          (p) => `
        <article class="card reveal" style="--c:${esc(p.color)};--a:${esc(p.accent)}">
          <div class="media">
            ${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy" />` : bagSvg(p.color, p.accent)}
          </div>
          <div class="info">
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.description)}</p>
            <div class="buy">
              <span class="price">${esc(p.price)}</span>
              <a class="pill gold small" href="${wa('Hi! I would like to order: ' + p.name)}" target="_blank" rel="noopener">Order</a>
            </div>
          </div>
        </article>`
        )
        .join('')}
    </div>
  </section>

  <section class="about" id="about">
    <div class="lotus reveal" aria-hidden="true">
      <svg viewBox="-60 -40 120 80"><g fill="none" stroke="currentColor" stroke-width="1.4">
        <path d="M0 30 C-14 14 -14 -6 0 -26 C14 -6 14 14 0 30Z"/>
        <path d="M0 30 C-26 26 -42 8 -46 -12 C-26 -8 -10 6 0 30Z"/>
        <path d="M0 30 C26 26 42 8 46 -12 C26 -8 10 6 0 30Z"/>
      </g></svg>
    </div>
    <h2 class="reveal">${esc(site.about_title)}</h2>
    <p class="reveal">${esc(site.about_text)}</p>
  </section>

  <section class="contact" id="contact">
    <h2 class="reveal">${esc(site.contact_title)}</h2>
    <p class="reveal">${esc(site.contact_text)}</p>
    <div class="cta reveal">
      <a class="pill gold" href="${wa('Hi! I would like to order a bag.')}" target="_blank" rel="noopener">Message on WhatsApp</a>
      <a class="pill" href="${esc(site.instagram)}" target="_blank" rel="noopener">Instagram</a>
      <a class="pill" href="mailto:${esc(site.email)}">Email</a>
    </div>
  </section>

  <footer>© ${new Date().getFullYear()} ${esc(site.brand)} · Made in Sri Lanka</footer>
`;

/* Gentle reveal on scroll */
const els = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.15 }
  );
  els.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 90}ms`;
    io.observe(el);
  });
}
