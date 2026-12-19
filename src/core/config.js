// Switch the look without touching anything else.
//   productArt: '3d'  → procedural three.js bottles (rendered once, then used everywhere)
//               'svg' → the original hand-drawn SVG bottles
//   intro:      '3d'  → the candle-lit 3D opening scene
//               '2d'  → the original typographic opening
// For a quick comparison you can also add ?art=svg or ?intro=2d to the URL.
const q = new URLSearchParams(location.search);
export const CONFIG = {
  productArt: q.get('art') === 'svg' ? 'svg' : '3d',
  intro: q.get('intro') === '2d' ? '2d' : '3d',
};
