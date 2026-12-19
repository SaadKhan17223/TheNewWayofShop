// Fly a copy of a product picture into the header tray: feedback for "Add to tray".
import { gsap } from 'gsap';
import { $, REDUCED } from './util.js';
export function flyToTray(fromEl) {
  const chip = $('.tray-chip');
  if (!fromEl || !chip || REDUCED) return;
  const a = fromEl.getBoundingClientRect();
  const b = chip.getBoundingClientRect();
  const ghost = fromEl.cloneNode(true);
  Object.assign(ghost.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: 95, pointerEvents: 'none', margin: 0 });
  document.body.appendChild(ghost);
  gsap.to(ghost, {
    x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2),
    scale: 0.18, rotation: 18, opacity: 0.2, duration: 0.8, ease: 'power3.in', onComplete: () => ghost.remove(),
  });
}
