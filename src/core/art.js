// Product art: procedural 3D bottles rendered to images, with the SVG drawings as fallback.
import { PRODUCTS, bottleSVG } from '../data/products.js';
import { CONFIG } from './config.js';
import { store } from './util.js';

const CACHE_KEY = 'nocte-sprites-v2';
let sprites = null;
let world = null;
const listeners = new Set();

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
export const want3D = (CONFIG.productArt === '3d' || CONFIG.intro === '3d') && webglOK();

export function bottleArt(p, cls = '') {
  const src = sprites?.get(p.id);
  if (src) return `<img class="bottle bottle-3d ${cls}" src="${src}" alt="" draggable="false" decoding="async" />`;
  return bottleSVG(p, cls);
}
export const hasSprites = () => !!sprites;
export const getWorld = () => world;
// call fn now if sprites exist, and again whenever they arrive
export function onArt(fn) { listeners.add(fn); if (sprites) fn(); }

// use cached renders right away so pages don't flash the svg art
if (CONFIG.productArt === '3d' && want3D) {
  const cached = store.get(CACHE_KEY);
  if (cached && PRODUCTS.every((p) => cached[p.id])) sprites = new Map(Object.entries(cached));
}

export const load3D = want3D
  ? (async () => {
      const [mod] = await Promise.all([
        import('./three-world.js'),
        document.fonts.load('500 40px "Bodoni Moda"'),
        document.fonts.load('italic 400 40px "Bodoni Moda"'),
        document.fonts.load('500 20px "Hanken Grotesk Variable"'),
      ]);
      world = mod;
      return mod;
    })().catch((e) => { console.warn('3D unavailable, using SVG art', e); return null; })
  : Promise.resolve(null);

load3D.then(async (mod) => {
  if (!mod || CONFIG.productArt !== '3d' || sprites) return;
  try {
    sprites = await mod.renderSprites(PRODUCTS);
    store.set(CACHE_KEY, Object.fromEntries(sprites));
    listeners.forEach((fn) => fn());
  } catch (e) { console.warn('Could not render 3D bottles, keeping SVG art', e); }
});
