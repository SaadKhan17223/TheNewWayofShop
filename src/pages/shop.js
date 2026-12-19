import '../core/base.js';
import { gsap } from 'gsap';
import { initChrome } from '../core/chrome.js';
import { $, $$, money, REDUCED, toast, esc } from '../core/util.js';
import { PRODUCTS, byId, productUrl } from '../data/products.js';
import { cart } from '../core/cart.js';
import { bottleArt, onArt } from '../core/art.js';
import { flyToTray } from '../core/fly.js';

initChrome('shop');

export const hourValue = (h) => { const [n, ap] = h.split(' '); let v = Number(n) % 12; if (ap === 'pm') v += 12; else v += 24; return v; };
const params = new URLSearchParams(location.search);
const state = { group: params.get('group') || '', family: params.get('family') || '', sort: params.get('sort') || 'hour' };
const grid = $('.grid');

function card(p) {
  return `<li class="card" data-id="${p.id}">
    <a class="card-link" href="${productUrl(p)}">
      <div class="card-niche"><span class="card-hour">${p.hour}</span><div class="card-light"></div><div class="card-bottle">${bottleArt(p)}</div><div class="card-coaster"></div></div>
      <div class="card-meta"><h2>${esc(p.name)}</h2><p>${p.kind}, ${p.size}</p><p class="card-notes">${p.notes.top}, ${p.notes.heart.toLowerCase()}</p></div>
    </a>
    <div class="card-foot"><span class="card-price">${money(p.price)}</span><button type="button" class="card-add" data-add="${p.id}" aria-label="Add ${esc(p.name)} to tray">Add to tray</button></div>
  </li>`;
}
function list() {
  let ps = PRODUCTS.filter((p) => (!state.group || p.group === state.group) && (!state.family || p.family === state.family));
  const by = {
    hour: (a, b) => hourValue(a.hour) - hourValue(b.hour),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
  }[state.sort] || (() => 0);
  return [...ps].sort(by);
}
function render(animate = false) {
  const ps = list();
  grid.innerHTML = ps.map(card).join('');
  $('.grid-empty').hidden = ps.length > 0;
  $('.result-count').textContent = ps.length === PRODUCTS.length ? 'Showing all ten scents' : `Showing ${ps.length} of ${PRODUCTS.length} scents`;
  $$('.chips [role="radio"]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === state.group)));
  $('[data-filter="family"]').value = state.family;
  $('[data-sort]').value = state.sort;
  if (animate && !REDUCED) gsap.from('.card', { y: 24, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power3.out' });
  const q = new URLSearchParams();
  if (state.group) q.set('group', state.group);
  if (state.family) q.set('family', state.family);
  if (state.sort !== 'hour') q.set('sort', state.sort);
  history.replaceState(null, '', `${location.pathname}${q.size ? '?' + q : ''}`);
}

$('.chips').addEventListener('click', (e) => {
  const b = e.target.closest('[role="radio"]');
  if (!b) return;
  state.group = b.dataset.v;
  render(true);
});
$('.chips').addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const bs = $$('.chips [role="radio"]');
  const i = bs.findIndex((b) => b.dataset.v === state.group);
  const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length];
  state.group = n.dataset.v;
  render(true);
  n.focus();
});
$('[data-filter="family"]').addEventListener('change', (e) => { state.family = e.target.value; render(true); });
$('[data-sort]').addEventListener('change', (e) => { state.sort = e.target.value; render(true); });
$('[data-reset]').addEventListener('click', () => { Object.assign(state, { group: '', family: '', sort: 'hour' }); render(true); });
grid.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const p = byId(b.dataset.add);
  cart.addSingle(p);
  flyToTray(b.closest('.card').querySelector('.card-bottle'));
  toast(`${p.name} is on your tray`);
  b.textContent = 'Added';
  setTimeout(() => (b.textContent = 'Add to tray'), 1400);
});

function renderNight() {
  const ps = [...PRODUCTS].sort((a, b) => hourValue(a.hour) - hourValue(b.hour));
  $('.night-line').innerHTML = ps.map((p) => `<li><a href="${productUrl(p)}"><span class="nl-hour">${p.hour}</span><span class="nl-art">${bottleArt(p)}</span><span class="nl-name">${esc(p.name)}</span><span class="nl-title">${esc(p.hourTitle)}</span></a></li>`).join('');
}

render();
renderNight();
onArt(() => { render(); renderNight(); });
