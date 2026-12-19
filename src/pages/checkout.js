import '../core/base.js';
import { gsap } from 'gsap';
import { initChrome, openOverlay } from '../core/chrome.js';
import { $, $$, money, REDUCED, esc, store } from '../core/util.js';
import { byId, productUrl, PRODUCTS } from '../data/products.js';
import { cart } from '../core/cart.js';
import { bottleArt, onArt } from '../core/art.js';
import { validate, liveFix } from '../core/forms.js';

initChrome('checkout');

const METHODS = [
  { id: 'collect', name: 'Collect at the atelier', when: 'Ready the same evening', price: () => 0, address: false },
  { id: 'paris', name: 'Paris by courier', when: 'Same night if ordered before 9 pm', price: () => 12, address: true, countries: ['France'] },
  { id: 'france', name: 'France', when: '2 to 3 working days', price: (sub) => (sub >= 150 ? 0 : 8), note: 'Free over €150', address: true, countries: ['France'] },
  { id: 'eu', name: 'European Union', when: '3 to 5 working days', price: () => 18, address: true, countries: ['Austria', 'Belgium', 'Denmark', 'Germany', 'Ireland', 'Italy', 'Luxembourg', 'Netherlands', 'Portugal', 'Spain', 'Sweden'] },
  { id: 'world', name: 'Rest of the world', when: '5 to 8 working days', price: () => 35, address: true, countries: ['Australia', 'Canada', 'Japan', 'Pakistan', 'Singapore', 'Switzerland', 'United Arab Emirates', 'United Kingdom', 'United States'] },
];
const state = { method: store.get('nocte-co-method', 'collect'), wrap: true };
const root = $('.checkout');

function totals() {
  const sub = cart.total();
  const full = cart.fullPrice();
  const m = METHODS.find((x) => x.id === state.method) || METHODS[0];
  const ship = m.price(sub);
  return { sub, full, savings: full - sub, ship, total: sub + ship, m };
}

function empty() {
  root.innerHTML = `<div class="co-empty"><p class="co-empty-title">Your tray is empty.</p><p>Pick a scent from the belt or browse all ten, then come back here to choose how you would like it delivered.</p>
    <div class="cta-actions"><a class="btn btn-primary" href="/"><span>Go to the shop floor</span></a><a class="btn btn-ghost" href="/shop"><span>Browse all scents</span></a></div>
    <ul class="mini-grid">${PRODUCTS.slice(0, 3).map((q) => `<li><a href="${productUrl(q)}" class="mini"><span class="mini-art">${bottleArt(q)}</span><span><b>${esc(q.name)}</b><small>${q.kind}, ${money(q.price)}</small></span></a></li>`).join('')}</ul></div>`;
}

function summaryHTML() {
  const t = totals();
  return `
    <h2>Your tray</h2>
    <ul class="co-lines">${cart.lines().map((l) => `
      <li class="line" data-key="${esc(l.key)}">
        <a class="line-thumb" href="${productUrl(byId(l.ids[0]))}">${bottleArt(byId(l.ids[0]))}</a>
        <div><b>${esc(l.name)}</b><small>${esc(l.sub)}</small>
          <div class="qty"><button type="button" data-q="-1" aria-label="One fewer ${esc(l.name)}">−</button><span>${l.qty}</span><button type="button" data-q="1" aria-label="One more ${esc(l.name)}">+</button></div></div>
        <div class="line-right">${money(l.unit * l.qty)}</div></li>`).join('')}</ul>
    <dl class="co-totals">
      <div><dt>Subtotal</dt><dd>${money(t.full)}</dd></div>
      ${t.savings > 0.004 ? `<div class="co-save"><dt>Bundle savings</dt><dd>−${money(t.savings)}</dd></div>` : ''}
      <div><dt>${esc(t.m.name)}</dt><dd>${t.ship ? money(t.ship) : 'Free'}</dd></div>
      <div><dt>Gift wrap</dt><dd>${state.wrap ? 'Free' : 'None'}</dd></div>
      <div class="co-total"><dt>Total</dt><dd>${money(t.total)}</dd></div>
    </dl>
    <p class="co-vat">Prices include VAT.</p>`;
}

function formHTML() {
  const saved = store.get('nocte-co-details', {}) || {};
  const v = (k) => esc(saved[k] || '');
  return `
  <form class="form co-form" novalidate>
    <fieldset class="co-step"><legend><span class="step-n">1</span>Contact</legend>
      <div class="field-row">
        <div class="field"><label for="co-email">Email</label><input id="co-email" name="email" type="email" autocomplete="email" required value="${v('email')}" /></div>
        <div class="field"><label for="co-phone">Phone <span class="opt-l">(for the courier)</span></label><input id="co-phone" name="phone" type="tel" autocomplete="tel" value="${v('phone')}" /></div>
      </div>
    </fieldset>
    <fieldset class="co-step"><legend><span class="step-n">2</span>Delivery</legend>
      <div class="options co-methods">${METHODS.map((m) => `
        <label class="opt"><input type="radio" name="method" value="${m.id}" ${m.id === state.method ? 'checked' : ''}/>
          <span class="dot"></span><span><b>${m.name}</b><small>${m.when}${m.note ? '. ' + m.note : ''}</small></span><span class="price" data-mprice="${m.id}"></span></label>`).join('')}
      </div>
      <div class="co-address">
        <div class="field"><label for="co-name">Full name</label><input id="co-name" name="name" autocomplete="name" required value="${v('name')}" /></div>
        <div class="field"><label for="co-line1">Street address</label><input id="co-line1" name="line1" autocomplete="address-line1" required value="${v('line1')}" /></div>
        <div class="field-row">
          <div class="field"><label for="co-city">Town or city</label><input id="co-city" name="city" autocomplete="address-level2" required value="${v('city')}" /></div>
          <div class="field"><label for="co-post">Postcode</label><input id="co-post" name="postcode" autocomplete="postal-code" required value="${v('postcode')}" /></div>
        </div>
        <div class="field"><label for="co-country">Country</label><select id="co-country" name="country" autocomplete="country-name" required></select></div>
      </div>
      <div class="co-collect"><div class="field"><label for="co-cname">Name for collection</label><input id="co-cname" name="cname" autocomplete="name" required value="${v('cname') || v('name')}" /></div>
        <p class="muted">Collect from 14 Rue des Lanternes any evening from Wednesday to Sunday, 6 pm until 2 am. Bring your order number.</p></div>
    </fieldset>
    <fieldset class="co-step"><legend><span class="step-n">3</span>Gift</legend>
      <label class="check"><input type="checkbox" name="wrap" ${state.wrap ? 'checked' : ''}/><span class="box"></span>Wrap it in NOCTÉ paper with a cotton ribbon, free</label>
      <div class="field"><label for="co-note">A note to write by hand <span class="opt-l">(optional)</span></label><textarea id="co-note" name="note" rows="3" maxlength="200" placeholder="For the long evenings ahead"></textarea><small class="hint"><span class="note-count">0</span> of 200 characters</small></div>
    </fieldset>
    <fieldset class="co-step"><legend><span class="step-n">4</span>Payment</legend>
      <div class="co-pay-note"><p>This is a concept store, so placing an order prints a sample receipt and no payment is taken.</p><p class="muted">A live shop would connect a payment provider here.</p></div>
      <label class="check"><input type="checkbox" name="terms" required/><span class="box"></span><span>I agree to the <a href="/terms">terms of sale</a></span></label>
    </fieldset>
    <p class="form-error" role="alert"></p>
    <button class="btn btn-primary btn-place" type="submit"><span>Place order</span><span class="btn-price"></span></button>
  </form>`;
}

function paintCountries() {
  const m = totals().m;
  const sel = $('#co-country');
  if (!sel || !m.countries) return;
  const cur = sel.value;
  sel.innerHTML = (m.countries.length > 1 ? '<option value="">Choose a country</option>' : '') + m.countries.map((c) => `<option ${c === cur ? 'selected' : ''}>${c}</option>`).join('');
}
function paintMethod() {
  const t = totals();
  const addr = $('.co-address'), col = $('.co-collect');
  addr.hidden = !t.m.address;
  col.hidden = t.m.address;
  METHODS.forEach((m) => { const el = $(`[data-mprice="${m.id}"]`); if (el) el.textContent = m.price(t.sub) ? money(m.price(t.sub)) : 'Free'; });
  paintCountries();
}
function paintSummary() {
  $('.co-summary').innerHTML = summaryHTML();
  $('.btn-place .btn-price').textContent = money(totals().total);
}

function render() {
  if (!cart.size) return empty();
  root.innerHTML = `<div class="co-main">${formHTML()}</div><aside class="co-summary" aria-label="Order summary"></aside>`;
  paintSummary();
  paintMethod();
  const form = $('.co-form');
  liveFix(form);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'method') { state.method = e.target.value; store.set('nocte-co-method', state.method); paintMethod(); paintSummary(); }
    if (e.target.name === 'wrap') { state.wrap = e.target.checked; paintSummary(); }
  });
  form.addEventListener('input', (e) => { if (e.target.name === 'note') $('.note-count').textContent = e.target.value.length; });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(form)) { $('.form-error', form).textContent = 'A few details are missing. They are marked above.'; return; }
    $('.form-error', form).textContent = '';
    const d = Object.fromEntries(new FormData(form));
    store.set('nocte-co-details', { email: d.email, phone: d.phone, name: d.name, line1: d.line1, city: d.city, postcode: d.postcode, cname: d.cname });
    printReceipt(d);
  });
}
$('.checkout').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  const key = b.closest('.line').dataset.key;
  const l = cart.lines().find((x) => x.key === key);
  cart.setQty(key, l.qty + Number(b.dataset.q));
});
cart.subscribe(() => { if (!cart.size) return empty(); if (!$('.co-form')) return render(); paintSummary(); paintMethod(); });
onArt(() => { if ($('.co-summary')) paintSummary(); else if (!cart.size) empty(); });
render();

/* ───────── Receipt printer as the order confirmation ───────── */
function barcode(seed) {
  let s = seed, x = 0, out = '';
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  while (x < 196) { const w = 1 + Math.floor(rnd() * 3); out += `<rect x="${x}" y="0" width="${w}" height="44" fill="#241318"/>`; x += w + 1 + Math.floor(rnd() * 3); }
  return `<svg viewBox="0 0 200 44" aria-hidden="true">${out}</svg>`;
}
function printReceipt(d) {
  const receipt = $('#receipt');
  const t = totals();
  const order = Math.floor(100000 + Math.random() * 899999);
  const now = new Date();
  const date = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const lines = cart.lines();
  const who = t.m.address ? d.name : d.cname;
  const where = t.m.address ? `${d.line1}, ${d.postcode} ${d.city}, ${d.country}` : 'Collect at 14 Rue des Lanternes';
  const thumbs = [...new Set(lines.flatMap((l) => l.ids))].slice(0, 6).map((id) => bottleArt(byId(id))).join('');
  $('#paper').innerHTML = `
    <div class="p-row p-mark">NOCTÉ</div>
    <div class="p-row p-title">Evening receipt</div>
    <div class="p-row p-meta">${date}, ${time}<br/>Order ${order}</div>
    <hr class="p-row p-rule"/>
    <div class="p-row p-thumbs">${thumbs}</div>
    <hr class="p-row p-rule"/>
    ${lines.map((l) => `<div class="p-row p-line"><span>${l.qty > 1 ? l.qty + ' × ' : ''}${esc(l.name)}<small>${esc(l.sub)}</small></span><span>${money(l.unit * l.qty)}</span></div>`).join('')}
    <hr class="p-row p-rule"/>
    ${t.savings > 0.004 ? `<div class="p-row p-sub"><span>Bundle savings</span><span>−${money(t.savings)}</span></div>` : ''}
    <div class="p-row p-sub"><span>${esc(t.m.name)}</span><span>${t.ship ? money(t.ship) : 'Free'}</span></div>
    <div class="p-row p-sub"><span>Gift wrap</span><span>${state.wrap ? 'Free' : 'No'}</span></div>
    <div class="p-row p-total"><span>Total</span><span>${money(t.total)}</span></div>
    <hr class="p-row p-rule"/>
    <div class="p-row p-to"><small>For</small>${esc(who)}<small>${esc(where)}</small>${d.note ? `<small>Note: “${esc(d.note)}”</small>` : ''}</div>
    <div class="p-row p-bar">${barcode(order)}</div>
    <div class="p-row p-foot"><em>Wear the evening.</em>Sample receipt. No payment was taken.</div>`;
  store.set('nocte-last-order', { order, total: t.total, at: now.toISOString() });
  openOverlay(receipt);
  $('[data-act="print"]', receipt).focus({ preventScroll: true });
  const clear = () => cart.clear();
  $('[data-act="print"]', receipt).onclick = () => window.print();
  $('[data-act="done"]', receipt).addEventListener('click', clear, { once: true });
  addEventListener('pagehide', clear, { once: true });
  const wrap = $('.paper-wrap', receipt);
  const rows = $$('.p-row', receipt);
  if (REDUCED) { receipt.classList.add('is-done'); return; }
  wrap.style.overflow = 'hidden';
  gsap.timeline({ onComplete: () => { wrap.style.overflow = ''; receipt.classList.add('is-done'); } })
    .from($('.receipt-backdrop', receipt), { opacity: 0, duration: 0.35 })
    .from($('.printer', receipt), { y: 40, opacity: 0, scale: 0.96, duration: 0.6, ease: 'power3.out' }, 0)
    .from($('.printer-actions', receipt), { opacity: 0, duration: 0.4 }, 0.2)
    .from('#paper', { yPercent: -100, duration: 0.25 + rows.length * 0.13, ease: `steps(${rows.length * 3})` }, 0.45)
    .from(rows, { opacity: 0, duration: 0.05, stagger: 0.13 }, 0.5);
}
