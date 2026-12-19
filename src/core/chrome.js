// Site chrome shared by every page: header, mobile menu, footer, tray drawer, page transitions.
import { gsap } from 'gsap';
import { $, $$, money, REDUCED, esc, toast, store } from './util.js';
import { cart } from './cart.js';
import { byId, productUrl } from '../data/products.js';
import { bottleArt, onArt } from './art.js';

export const NAV = [
  { href: '/shop', label: 'Shop', key: 'shop' },
  { href: '/house', label: 'The house', key: 'house' },
  { href: '/journal', label: 'Journal', key: 'journal' },
  { href: '/visit', label: 'Visit', key: 'visit' },
  { href: '/help', label: 'Help', key: 'help' },
];

const TRAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15c0 2.5 4 4 9 4s9-1.5 9-4M3 15c0-2.5 4-4 9-4s9 1.5 9 4M3 15v1m18-1v1" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const CLOSE_ICON = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6"/></svg>';

/* ───────── Overlays (dialogs) ───────── */
let lastFocus = null;
export function openOverlay(el) {
  lastFocus = document.activeElement;
  el.hidden = false;
  document.body.classList.add('is-locked');
  requestAnimationFrame(() => $('.sheet-close', el)?.focus({ preventScroll: true }));
}
export function closeOverlay(el, after) {
  const panel = el.querySelector('.sheet-panel, .drawer-panel, .printer, .menu-panel');
  const back = el.querySelector('[class$="backdrop"]');
  const isSide = el.id === 'drawer';
  const finish = () => {
    el.hidden = true;
    el.dispatchEvent(new CustomEvent('overlay:closed'));
    gsap.set([panel, back].filter(Boolean), { clearProps: 'all' });
    if (!$$('.sheet, .drawer, .receipt, .menu').some((o) => !o.hidden)) document.body.classList.remove('is-locked');
    lastFocus?.focus?.({ preventScroll: true });
    after?.();
  };
  if (REDUCED) return finish();
  gsap.to(panel, { opacity: 0, x: isSide ? 60 : 0, scale: isSide ? 1 : 0.97, duration: 0.3, ease: 'power2.in' });
  gsap.to(back || panel, { opacity: 0, duration: 0.3, onComplete: finish });
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const open = $$('.receipt, .sheet, .drawer, .menu').find((o) => !o.hidden);
  if (open) open.dispatchEvent(new CustomEvent('overlay:escape'));
});

/* ───────── Header ───────── */
function renderHeader(page) {
  const h = document.createElement('header');
  h.className = 'topbar';
  h.innerHTML = `
    <a class="brand" href="/" aria-label="NOCTÉ home">NOCTÉ</a>
    <nav class="topnav" aria-label="Main">
      ${NAV.map((n) => `<a href="${n.href}" ${n.key === page ? 'aria-current="page"' : ''}>${n.label}</a>`).join('')}
    </nav>
    <div class="top-actions">
      <button class="tray-chip" type="button" aria-haspopup="dialog" aria-controls="drawer">${TRAY_ICON}<span>Tray</span><b class="tray-count">0</b></button>
      <button class="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
    </div>`;
  document.body.prepend(h);
  addEventListener('scroll', () => h.classList.toggle('is-scrolled', scrollY > 40), { passive: true });
  h.classList.toggle('is-scrolled', scrollY > 40);

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.id = 'menu';
  menu.hidden = true;
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-modal', 'true');
  menu.setAttribute('aria-label', 'Menu');
  menu.innerHTML = `
    <div class="menu-backdrop"></div>
    <div class="menu-panel">
      <button class="sheet-close" type="button" aria-label="Close menu">${CLOSE_ICON}</button>
      <nav aria-label="Menu">
        <a href="/" ${page === 'home' ? 'aria-current="page"' : ''}>The shop floor</a>
        ${NAV.map((n) => `<a href="${n.href}" ${n.key === page ? 'aria-current="page"' : ''}>${n.label}</a>`).join('')}
      </nav>
      <p class="menu-hours">Open Wednesday to Sunday, 6 pm until 2 am<br/>14 Rue des Lanternes, Paris</p>
    </div>`;
  document.body.appendChild(menu);
  const btn = $('.menu-btn', h);
  const close = () => { btn.setAttribute('aria-expanded', 'false'); closeOverlay(menu); };
  btn.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', 'true');
    openOverlay(menu);
    if (!REDUCED) {
      gsap.from($('.menu-backdrop', menu), { opacity: 0, duration: 0.3 });
      gsap.from($$('.menu-panel nav a', menu), { y: 24, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'power3.out' });
    }
  });
  $('.sheet-close', menu).addEventListener('click', close);
  $('.menu-backdrop', menu).addEventListener('click', close);
  menu.addEventListener('overlay:escape', close);
}

/* ───────── Footer ───────── */
function renderFooter() {
  const f = document.createElement('footer');
  f.className = 'foot';
  f.innerHTML = `
    <div class="foot-top">
      <div class="foot-news">
        <h2>Letters after dark</h2>
        <p>One short letter a month: new batches, late openings, and the occasional recipe for a better evening.</p>
        <form class="news-form" novalidate>
          <label class="sr-only" for="news-email">Email address</label>
          <input id="news-email" type="email" name="email" placeholder="Your email address" autocomplete="email" required />
          <button class="btn btn-primary" type="submit"><span>Subscribe</span></button>
        </form>
        <p class="form-msg" aria-live="polite"></p>
      </div>
      <div class="foot-cols">
        <div><h3>Shop</h3><ul>
          <li><a href="/shop">All scents</a></li><li><a href="/shop?group=Perfume">Perfume</a></li>
          <li><a href="/shop?group=Home">Candles and home</a></li><li><a href="/shop?group=Body">Body</a></li></ul></div>
        <div><h3>The house</h3><ul>
          <li><a href="/house">Our story</a></li><li><a href="/journal">Journal</a></li>
          <li><a href="/visit">Visit the atelier</a></li><li><a href="/visit#book">Book a consultation</a></li></ul></div>
        <div><h3>Help</h3><ul>
          <li><a href="/help">Questions</a></li><li><a href="/help#delivery">Delivery and returns</a></li>
          <li><a href="/help#contact">Contact us</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li></ul></div>
      </div>
    </div>
    <div class="foot-mark" aria-hidden="true">NOCTÉ</div>
    <div class="foot-base">
      <p>14 Rue des Lanternes, Paris 75003. Wednesday to Sunday, 6 pm until 2 am.</p>
      <p><a href="/?intro=play">Replay the opening</a></p>
      <p class="foot-fine">A concept storefront. Products, prices, people and reviews are samples.</p>
    </div>`;
  document.body.querySelector('main')?.after(f);
  const form = $('.news-form', f);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.email;
    const msg = $('.form-msg', f);
    if (!input.validity.valid) { msg.textContent = 'Enter an email address like name@example.com.'; input.focus(); return; }
    store.set('nocte-newsletter', input.value);
    msg.textContent = 'Subscribed. Your first letter arrives at the start of next month.';
    form.reset();
  });
}

/* ───────── Tray drawer ───────── */
function renderDrawer() {
  const d = document.createElement('aside');
  d.className = 'drawer';
  d.id = 'drawer';
  d.hidden = true;
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-labelledby', 'drawer-title');
  d.innerHTML = `
    <div class="drawer-backdrop"></div>
    <div class="drawer-panel">
      <div class="drawer-head"><h2 id="drawer-title">Your tray</h2><button class="sheet-close" type="button" aria-label="Close">${CLOSE_ICON}</button></div>
      <ul class="drawer-lines"></ul>
      <div class="drawer-empty"><p>Your tray is empty.</p><a class="btn btn-ghost" href="/shop"><span>Browse the scents</span></a></div>
      <div class="drawer-foot">
        <div class="drawer-total"><span>Total</span><b class="drawer-sum">€0.00</b></div>
        <a class="btn btn-primary btn-block" href="/checkout"><span>Checkout</span></a>
      </div>
    </div>`;
  document.body.appendChild(d);
  const close = () => closeOverlay(d);
  $('.sheet-close', d).addEventListener('click', close);
  $('.drawer-backdrop', d).addEventListener('click', close);
  d.addEventListener('overlay:escape', close);
  $('.drawer-lines', d).addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]');
    if (!b) return;
    const key = b.closest('.line').dataset.key;
    const l = cart.lines().find((x) => x.key === key);
    cart.setQty(key, l.qty + Number(b.dataset.q));
  });
  const paint = () => {
    d.classList.toggle('is-empty', cart.size === 0);
    $('.drawer-lines', d).innerHTML = cart.lines().map((l) => `
      <li class="line" data-key="${esc(l.key)}">
        <a class="line-thumb" href="${productUrl(byId(l.ids[0]))}">${bottleArt(byId(l.ids[0]))}</a>
        <div><b>${esc(l.name)}</b><small>${esc(l.sub)}</small></div>
        <div class="line-right">${money(l.unit * l.qty)}
          <div class="qty"><button type="button" data-q="-1" aria-label="One fewer ${esc(l.name)}">−</button><span>${l.qty}</span><button type="button" data-q="1" aria-label="One more ${esc(l.name)}">+</button></div>
        </div></li>`).join('');
    $('.drawer-sum', d).textContent = money(cart.total());
  };
  cart.subscribe(paint);
  onArt(paint);
  paint();
}
export function openDrawer() {
  const d = $('#drawer');
  openOverlay(d);
  if (!REDUCED) {
    gsap.from($('.drawer-backdrop', d), { opacity: 0, duration: 0.3 });
    gsap.from($('.drawer-panel', d), { x: '100%', duration: 0.6, ease: 'power4.out' });
  }
}

function wireTrayCount() {
  const paint = (meta = {}) => {
    $$('.tray-count').forEach((c) => (c.textContent = cart.units()));
    if (meta.added && !REDUCED) gsap.fromTo('.tray-count', { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
  };
  cart.subscribe(paint);
  paint();
  document.addEventListener('click', (e) => { if (e.target.closest('.tray-chip')) openDrawer(); });
}

/* ───────── Page transitions: a curtain falls, the next page lifts it ───────── */
function wireTransitions() {
  let curtain = $('.curtain');
  if (!curtain) {
    curtain = document.createElement('div');
    curtain.className = 'curtain is-gone';
    curtain.innerHTML = '<span class="curtain-flame" aria-hidden="true"></span>';
    document.body.appendChild(curtain);
  }
  addEventListener('pageshow', (e) => { if (e.persisted) curtain.classList.remove('is-leaving'); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page, maybe a #hash
    if (REDUCED) return;
    e.preventDefault();
    curtain.classList.remove('is-gone');
    curtain.classList.add('is-leaving');
    setTimeout(() => (location.href = url.href), 480);
  });
}

export function initChrome(page) {
  renderHeader(page);
  renderFooter();
  renderDrawer();
  wireTrayCount();
  wireTransitions();
}

export { toast };
