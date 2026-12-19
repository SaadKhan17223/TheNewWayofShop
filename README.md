# NOCTÉ — Parfums de nuit

A cinematic, drag-and-drop storefront concept for a night perfumery.

- Film-style opening: letterbox, grain, a match flame and the wordmark, then the shop lights flicker on one niche at a time.
- A moving product belt. Slide it sideways, tap a bottle for its notes, or drag it down onto the brass tray.
- A glowing register that totals the tray, a product sheet with bundles, and a checkout that prints a receipt you can save as PDF.

Built with Vite, vanilla JS, GSAP and three.js. There are no model or image files: every bottle is built from
primitives at runtime (`src/three-world.js`), rendered once into sprites for the belt, tray and receipt, and shown
live in the product sheet. The original hand-drawn SVG bottles (`src/products.js`) are kept as a fallback.

## Switching between 3D and SVG

Edit `src/config.js` (`productArt: '3d' | 'svg'`, `intro: '3d' | '2d'`), or compare quickly with URL params:
`?art=svg`, `?intro=2d`. Devices without WebGL fall back to the SVG art and the 2D opening automatically.

```bash
npm install
npm run dev     # local dev
npm run build   # production build in dist/
```

Deployed on Vercel (framework preset: Vite).
