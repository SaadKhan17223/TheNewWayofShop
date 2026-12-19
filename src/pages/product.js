import '../core/base.js';
import { gsap } from 'gsap';
import { initChrome } from '../core/chrome.js';
import { $, $$, money, REDUCED, toast, esc } from '../core/util.js';
import { PRODUCTS, byId, productUrl, reviewsFor, REVIEWS } from '../data/products.js';
import { cart, bundleOptions } from '../core/cart.js';
import { bottleArt, onArt, load3D } from '../core/art.js';
import { CONFIG } from '../core/config.js';
import { flyToTray } from '../core/fly.js';

initChrome('shop');

const id = location.pathname.match(/\/scents\/([\w-]+)/)?.[1] || new URLSearchParams(location.search).get('id');
const p = byId(id);
const root = $('.product');

if (!p) {
  root.innerHTML = `<section class="lost"><div class="lost-flame" aria-hidden="true"></div><h1>We could not find that scent.</h1>
    <p>It may have been renamed, or the link was cut short.</p>
    <div class="cta-actions"><a class="btn btn-primary" href="/shop"><span>See all ten scents</span></a></div></section>`;
  document.title = 'Scent not found — NOCTÉ';
} else {
  render();
}

function stars(r) { return `<span class="stars" aria-hidden="true">★★★★★</span><span class="sr-only">${r} out of 5</span>`; }

function render() {
  document.title = `${p.name}, ${p.kind.toLowerCase()} — NOCTÉ`;
  $('meta[name="description"]')?.setAttribute('content', `${p.name}: ${p.line}`);
  const opts = bundleOptions(p);
  const i = PRODUCTS.indexOf(p);
  const prev = PRODUCTS[(i + PRODUCTS.length - 1) % PRODUCTS.length];
  const next = PRODUCTS[(i + 1) % PRODUCTS.length];

  $('.pd-art').innerHTML = bottleArt(p);
  $('.pd-caption').textContent = `Poured by hand in Paris, ${p.size}`;
  $('.pd-info').innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Shop floor</a><span aria-hidden="true">/</span><a href="/shop?group=${p.group}">${p.group === 'Home' ? 'Candles and home' : p.group}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <p class="pd-kind">${p.kind}, ${p.size}. Made for ${p.hour}</p>
    <h1 class="pd-name">${esc(p.name)}</h1>
    <p class="pd-line">${esc(p.line)}</p>
    <a class="pd-rating" href="#reviews">${stars(p.rating)}<span>${p.rating} from ${p.reviews} reviews</span></a>
    <dl class="pd-notes">
      <div><dt>Opening</dt><dd>${p.notes.top}</dd></div>
      <div><dt>Heart</dt><dd>${p.notes.heart}</dd></div>
      <div><dt>Dry-down</dt><dd>${p.notes.base}</dd></div>
    </dl>
    <fieldset class="sheet-options"><legend>Choose</legend><div class="options">
      ${opts.map((o, k) => `<label class="opt"><input type="radio" name="bundle" value="${o.id}" ${k === 0 ? 'checked' : ''}/>
        <span class="dot"></span><span><b>${esc(o.title)}</b><small>${esc(o.sub)}</small></span>
        <span class="price">${o.full !== o.price ? `<s>${money(o.full)}</s>` : ''}${money(o.price)}</span></label>`).join('')}
    </div></fieldset>
    <div class="sheet-actions">
      <button type="button" class="btn btn-primary" data-act="add"><span>Add to tray</span><span class="btn-price">${money(p.price)}</span></button>
      <button type="button" class="btn btn-ghost" data-act="buy"><span>Buy now</span></button>
    </div>
    <ul class="pd-service">
      <li>Gift wrapped free, with a handwritten note</li>
      <li>Same-night courier in Paris before 9 pm</li>
      <li>30 days to return anything unopened</li>
    </ul>`;

  $('.pd-hour').innerHTML = `
    <p class="pd-hour-n" aria-hidden="true">${p.hour.replace(' ', '')}</p>
    <div class="pd-hour-copy"><h2>${esc(p.hourTitle)}</h2><p>${esc(p.story)}</p></div>`;

  $('.pd-details').innerHTML = `
    <h2 class="sr-only">Details</h2>
    <details open><summary>How to wear it</summary><p>${esc(p.wear)}</p></details>
    <details><summary>How long it lasts</summary><p>${esc(p.longevity)}. Projection: ${esc(p.sillage.toLowerCase())}.</p></details>
    <details><summary>Ingredients</summary><p>${esc(p.ingredients)}</p></details>
    <details><summary>Delivery and returns</summary><p>Free collection from the atelier, same-night courier in Paris, and delivery across France from €8. Unopened items can be returned within 30 days. <a href="/help#delivery">All delivery options</a>.</p></details>`;

  const revs = [...reviewsFor(p, 3), REVIEWS[(i + 5) % REVIEWS.length]];
  $('.pd-reviews').id = 'reviews';
  $('.pd-reviews').innerHTML = `
    <div class="pd-rev-head"><h2>What people say</h2><p class="pd-rev-score"><b>${p.rating}</b><span>${stars(p.rating)}<br/>${p.reviews} reviews</span></p></div>
    <div class="reviews">${revs.map(([n, t]) => `<article class="review"><span class="stars" aria-hidden="true">★★★★★</span><p>“${esc(t)}”</p><footer><span class="avatar">${n[0]}${n.split(' ')[1][0]}</span>${esc(n)}</footer></article>`).join('')}</div>`;

  const related = PRODUCTS.filter((q) => q !== p && (q.family === p.family || q.group !== p.group)).slice(0, 3);
  $('.pd-related').innerHTML = `<h2>Wear it with</h2><ul class="mini-grid">${related.map((q) => `
    <li><a href="${productUrl(q)}" class="mini"><span class="mini-art">${bottleArt(q)}</span><span><b>${esc(q.name)}</b><small>${q.kind}, ${money(q.price)}</small></span></a></li>`).join('')}</ul>`;

  $('.pd-pager').innerHTML = `
    <a href="${productUrl(prev)}" rel="prev"><small>Previous</small><b>${esc(prev.name)}</b></a>
    <a href="/shop" class="pd-pager-all">All scents</a>
    <a href="${productUrl(next)}" rel="next"><small>Next</small><b>${esc(next.name)}</b></a>`;

  const chosen = () => opts.find((o) => o.id === ($('input[name="bundle"]:checked', root)?.value || 'one'));
  $('.options', root).addEventListener('change', () => { $('.btn-price', root).textContent = money(chosen().price); });
  $('[data-act="add"]', root).addEventListener('click', () => {
    const o = chosen();
    cart.add(o);
    flyToTray($('.pd-art .bottle', root) || $('.pd-stage', root));
    toast(`${o.name} is on your tray`);
  });
  $('[data-act="buy"]', root).addEventListener('click', () => { cart.add(chosen()); location.href = '/checkout'; });

  root.removeAttribute('data-loading');
  if (!REDUCED) {
    gsap.from($$('.pd-info > *'), { y: 18, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', delay: 0.25 });
    gsap.from('.pd-art', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.2 });
  }

  onArt(() => { if (!$('.pd-stage').classList.contains('is-3d')) $('.pd-art').innerHTML = bottleArt(p); });
  if (CONFIG.productArt === '3d') {
    load3D.then((mod) => {
      if (!mod) return;
      $('.pd-stage').classList.add('is-3d');
      $('.pd-caption').textContent = 'Drag to turn it in the light';
      mod.mountViewer($('.pd-view'), p);
    });
  }
}
