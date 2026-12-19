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

## Pages

| URL | What it is |
| --- | --- |
| `/` | The shop floor: cinematic opening, moving belt, drag-to-tray, register |
| `/shop` | All ten scents with type and family filters, sorting, quick add, and an hour-by-hour timeline |
| `/scents/:id` | Product page with a live 3D viewer, bundles, story, details, reviews and pairings |
| `/house` | The story, how a bottle is made, the makers |
| `/journal`, `/journal/:slug` | Journal index and articles |
| `/visit` | Address, hours (with open-now in Paris time), map, consultation booking with calendar download |
| `/help` | FAQ, delivery rates, returns, contact form |
| `/checkout` | Contact, delivery method, gift note, order summary, printed receipt as confirmation |
| `/privacy`, `/terms` | Sample legal pages |
| `404` | Not found page |

The tray is saved in the browser, so it follows you across pages. The opening plays once per visit; add `?intro=play` to see it again.

Code layout: `src/core` (shared header, footer, tray, 3D, forms), `src/pages` (one script per page), `src/data` (products and journal), `src/styles`.

```bash
npm install
npm run dev     # local dev
npm run build   # production build in dist/
```

Deployed on Vercel (framework preset: Vite).
