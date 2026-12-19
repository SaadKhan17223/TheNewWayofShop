// The tray: shared by every page and kept in localStorage.
import { PRODUCTS, byId } from '../data/products.js';
import { store } from './util.js';

const KEY = 'nocte-tray-v1';
const lines = new Map((store.get(KEY, []) || []).filter((l) => l.ids?.every(byId)).map((l) => [l.key, l]));
const subs = new Set();

function save() { store.set(KEY, [...lines.values()]); }
function emit(meta = {}) { save(); subs.forEach((fn) => fn(meta)); }

export const cart = {
  lines: () => [...lines.values()],
  get size() { return lines.size; },
  total: () => [...lines.values()].reduce((s, l) => s + l.unit * l.qty, 0),
  fullPrice: () => [...lines.values()].reduce((s, l) => s + l.ids.reduce((a, id) => a + byId(id).price, 0) * l.qty, 0),
  units: () => [...lines.values()].reduce((s, l) => s + l.ids.length * l.qty, 0),
  unitIds() { const out = []; for (const l of lines.values()) for (let q = 0; q < l.qty; q++) out.push(...l.ids); return out; },
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  add(opt) {
    const key = opt.id === 'one' ? opt.ids[0] : `${opt.ids.join('+')}:${opt.id}`;
    const line = lines.get(key);
    if (line) line.qty += 1;
    else lines.set(key, { key, ids: opt.ids, name: opt.name, sub: opt.sub, unit: Math.round(opt.price * 100) / 100, qty: 1 });
    emit({ added: key });
  },
  addSingle(p) { cart.add(bundleOptions(p)[0]); },
  setQty(key, qty) {
    const l = lines.get(key);
    if (!l) return;
    if (qty <= 0) lines.delete(key); else l.qty = qty;
    emit({ changed: key });
  },
  clear() { lines.clear(); emit({ cleared: true }); },
};

// keep several tabs in step
addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  lines.clear();
  (store.get(KEY, []) || []).forEach((l) => lines.set(l.key, l));
  subs.forEach((fn) => fn({ external: true }));
});

/* ───────── Bundles ───────── */
const isScent = (p) => /parfum|Extrait|toilette/i.test(p.kind);
export function partnerFor(p) {
  const i = PRODUCTS.indexOf(p);
  const pool = PRODUCTS.filter((q) => q !== p && (isScent(p) ? !isScent(q) : /parfum/i.test(q.kind)));
  return pool[i % pool.length];
}
function setFor(p) {
  const picks = ['night-jasmine', 'incense-nine', 'milk-musk', 'cedar-hour'].map(byId).filter((q) => q !== p);
  return [picks[0], picks[1]];
}
export function bundleOptions(p) {
  const partner = partnerFor(p);
  const [s1, s2] = setFor(p);
  const two = p.price * 2, pair = p.price + partner.price, set = p.price + s1.price + s2.price;
  return [
    { id: 'one', title: 'One', sub: p.size, ids: [p.id], full: p.price, price: p.price, name: p.name },
    { id: 'two', title: 'Two of this', sub: 'Keep one, give one. Save 10%', ids: [p.id, p.id], full: two, price: two * 0.9, name: `${p.name}, two` },
    { id: 'pair', title: `Pair with ${partner.name}`, sub: `${partner.kind}. Save 10%`, ids: [p.id, partner.id], full: pair, price: pair * 0.9, name: `${p.name} + ${partner.name}` },
    { id: 'set', title: 'The late evening set', sub: `With ${s1.name} and ${s2.name}. Save 15%`, ids: [p.id, s1.id, s2.id], full: set, price: set * 0.85, name: `${p.name} evening set` },
  ];
}
