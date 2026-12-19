// NOCTÉ — procedural 3D bottles, sprite renderer, live viewer and opening scene.
// Everything is built from primitives at runtime: no model files to download.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = (hex) => new THREE.Color(hex);
const TAU = Math.PI * 2;

/* ───────────────────────── Renderer (one, shared) ───────────────────────── */
function makeRenderer() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1;
  r.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(r);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  return { r, env };
}
let renderer, envTex;
function getRenderer() {
  if (renderer) return renderer;
  ({ r: renderer, env: envTex } = makeRenderer());
  return renderer;
}

/* ───────────────────────── Textures ───────────────────────── */
const texCache = new Map();
function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
function labelTex(p, dark = false, w = 512, h = 360) {
  return canvasTex(`label-${p.id}-${dark}-${w}x${h}`, w, h, (g) => {
    g.fillStyle = dark ? '#1b1216' : '#f3e9da';
    g.fillRect(0, 0, w, h);
    // paper fibre
    for (let i = 0; i < 900; i++) {
      g.fillStyle = dark ? `rgba(255,230,190,${Math.random() * 0.03})` : `rgba(90,60,40,${Math.random() * 0.05})`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1);
    }
    g.strokeStyle = dark ? '#c9a466' : '#8a6a3c';
    g.lineWidth = 3;
    g.strokeRect(18, 18, w - 36, h - 36);
    g.lineWidth = 1;
    g.strokeRect(28, 28, w - 56, h - 56);
    g.fillStyle = dark ? '#e8cf98' : '#2a1520';
    g.textAlign = 'center';
    g.font = `500 ${Math.round(h * 0.24)}px "Bodoni Moda", Didot, serif`;
    g.letterSpacing = `${Math.round(h * 0.05)}px`;
    g.fillText('NOCTÉ', w / 2 + h * 0.025, h * 0.48);
    g.letterSpacing = '0px';
    g.font = `italic 400 ${Math.round(h * 0.13)}px "Bodoni Moda", Didot, serif`;
    g.fillStyle = dark ? '#d9c6a4' : '#5b3a45';
    g.fillText(p.name, w / 2, h * 0.7);
    g.font = `500 ${Math.round(h * 0.065)}px "Hanken Grotesk Variable", sans-serif`;
    g.fillText(p.size, w / 2, h * 0.84);
  });
}
function woodTex() {
  return canvasTex('wood', 256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, '#5e3a20'); grd.addColorStop(0.5, '#8b5a33'); grd.addColorStop(1, '#5a361d');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(40,20,8,${0.15 + Math.random() * 0.3})`;
      g.lineWidth = 0.6 + Math.random() * 1.8;
      g.beginPath();
      const x = Math.random() * w;
      g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y / 30 + i) * 4, y);
      g.stroke();
    }
  });
}
function incenseTex(p) {
  return canvasTex('incense', 320, 540, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, 0);
    grd.addColorStop(0, '#1a221d'); grd.addColorStop(0.5, '#2e3b33'); grd.addColorStop(1, '#151c17');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a466'; g.lineWidth = 3; g.strokeRect(30, 70, w - 60, h - 140);
    g.lineWidth = 1; g.strokeRect(40, 80, w - 80, h - 160);
    g.fillStyle = '#e8cf98'; g.textAlign = 'center';
    g.font = '500 40px "Bodoni Moda", serif'; g.letterSpacing = '9px';
    g.fillText('NOCTÉ', w / 2 + 5, 170);
    g.letterSpacing = '0px';
    g.font = '400 170px "Bodoni Moda", serif'; g.fillText('9', w / 2, 340);
    g.font = 'italic 400 34px "Bodoni Moda", serif'; g.fillStyle = '#d9c6a4'; g.fillText('incense', w / 2, 400);
  });
}
function tinLidTex() {
  return canvasTex('tinlid', 512, 512, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    grd.addColorStop(0, '#f6efe5'); grd.addColorStop(1, '#d9cab7');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a6a3c'; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h / 2, 190, 0, TAU); g.stroke();
    g.lineWidth = 1; g.beginPath(); g.arc(w / 2, h / 2, 176, 0, TAU); g.stroke();
    g.fillStyle = '#2a1520'; g.textAlign = 'center';
    g.font = '500 70px "Bodoni Moda", serif'; g.letterSpacing = '14px';
    g.fillText('NOCTÉ', w / 2 + 7, h / 2 + 10);
    g.letterSpacing = '0px';
    g.font = 'italic 400 38px "Bodoni Moda", serif'; g.fillStyle = '#5b3a45';
    g.fillText('Milk & Musk', w / 2, h / 2 + 70);
  });
}
function flameTex() {
  return canvasTex('flame', 128, 256, (g, w, h) => {
    g.translate(w / 2, 0);
    const path = () => { g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(w * 0.34, h * 0.38, w * 0.4, h * 0.66, 0, h * 0.97); g.bezierCurveTo(-w * 0.4, h * 0.66, -w * 0.34, h * 0.38, 0, 8); };
    const grd = g.createRadialGradient(0, h * 0.78, 2, 0, h * 0.7, h * 0.62);
    grd.addColorStop(0, 'rgba(255,255,245,1)'); grd.addColorStop(0.22, 'rgba(255,236,170,1)');
    grd.addColorStop(0.55, 'rgba(255,170,70,.85)'); grd.addColorStop(1, 'rgba(255,90,20,0)');
    g.filter = 'blur(3px)'; path(); g.fillStyle = grd; g.fill();
    g.filter = 'blur(1px)'; g.beginPath(); g.ellipse(0, h * 0.84, w * 0.07, h * 0.1, 0, 0, TAU); g.fillStyle = 'rgba(120,160,255,.55)'; g.fill();
  });
}
function glowTex() {
  return canvasTex('glow', 128, 128, (g, w) => {
    const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grd.addColorStop(0, 'rgba(255,240,200,1)'); grd.addColorStop(0.25, 'rgba(255,190,100,.55)');
    grd.addColorStop(0.6, 'rgba(255,120,40,.12)'); grd.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, w);
  });
}

/* ───────────────────────── Materials ───────────────────────── */
const METAL = {
  gold: () => new THREE.MeshPhysicalMaterial({ color: C('#e0b562'), metalness: 1, roughness: 0.2, clearcoat: 0.6, envMapIntensity: 1.4 }),
  brass: () => new THREE.MeshPhysicalMaterial({ color: C('#b98d49'), metalness: 1, roughness: 0.32, envMapIntensity: 1.2 }),
  onyx: () => new THREE.MeshPhysicalMaterial({ color: C('#1a1216'), metalness: 0.1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 }),
  wood: () => new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.55, metalness: 0 }),
};
const capMat = (p) => (METAL[p.cap] || METAL.gold)();

function glassMats(tint) {
  const body = new THREE.MeshPhysicalMaterial({
    color: C(tint), metalness: 0, roughness: 0.05, transparent: true, opacity: 0.2,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.6, depthWrite: false, side: THREE.FrontSide,
  });
  const back = new THREE.MeshPhysicalMaterial({
    color: C(tint), roughness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.BackSide, envMapIntensity: 1.2,
  });
  const rim = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uColor: { value: C('#fff3e0') }, uPower: { value: 3.2 }, uStrength: { value: 0.7 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uPower; uniform float uStrength; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor, f * uStrength); }`,
  });
  return { body, back, rim };
}
function liquidMat(p) {
  const top = C(p.liquid[0]), deep = C(p.liquid[1]);
  return new THREE.MeshPhysicalMaterial({
    color: top.clone().lerp(deep, 0.72), emissive: top.clone().lerp(deep, 0.3).multiplyScalar(0.22), roughness: 0.12,
    transparent: true, opacity: 0.96, clearcoat: 0.6, envMapIntensity: 0.55,
  });
}

/* ───────────────────────── Geometry helpers ───────────────────────── */
function mesh(geo, mat, y = 0, order = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.y = y;
  m.renderOrder = order;
  return m;
}
// glass shell: back faces, front faces and a fresnel rim, all on the same geometry
function glassShell(group, geo, tint, y, rotY = 0) {
  const g = glassMats(tint);
  [mesh(geo, g.back, y, 2), mesh(geo, g.body, y, 3), mesh(geo, g.rim, y, 4)].forEach((m) => { m.rotation.y = rotY; group.add(m); });
}
// a label wrapped around a cylinder of radius r
function wrapLabel(group, p, r, h, y, arc = 1.1, dark = false) {
  const geo = new THREE.CylinderGeometry(r, r, h, 48, 1, true, -arc / 2, arc);
  const t = labelTex(p, dark, 512, Math.round((512 * h) / (r * arc)));
  const m = mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, side: THREE.FrontSide }), y, 5);
  group.add(m);
}
function flatLabel(group, p, w, h, y, z, dark = false) {
  const t = labelTex(p, dark, 512, Math.round((512 * h) / w));
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 }), y, 5);
  m.position.z = z;
  group.add(m);
}
function lathe(points, seg = 64) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.LatheGeometry(curve.getPoints(48), seg);
}
const cyl = (rt, rb, h, seg = 64, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);

/* ───────────────────────── Bottles ───────────────────────── */
const BUILD = {
  flacon(g, p) {
    glassShell(g, new RoundedBoxGeometry(1.24, 1.14, 0.74, 6, 0.07), p.glass, 0.57);
    g.add(mesh(new RoundedBoxGeometry(1.1, 0.9, 0.6, 4, 0.05), liquidMat(p), 0.5, 1));
    g.add(mesh(cyl(0.15, 0.15, 0.16), capMat(p), 1.2));
    const cap = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.5, 8), capMat(p), 1.53);
    cap.material.flatShading = true;
    cap.rotation.y = Math.PI / 8;
    g.add(cap);
    flatLabel(g, p, 0.62, 0.42, 0.6, 0.376);
  },
  round(g, p) {
    glassShell(g, new THREE.SphereGeometry(0.64, 64, 48), p.glass, 0.66);
    const fill = 0.36 * Math.PI;
    g.add(mesh(new THREE.SphereGeometry(0.58, 64, 32, 0, TAU, fill, Math.PI - fill), liquidMat(p), 0.66, 1));
    const top = mesh(new THREE.CircleGeometry(0.58 * Math.sin(fill), 64), liquidMat(p), 0.66 + 0.58 * Math.cos(fill), 1);
    top.rotation.x = -Math.PI / 2;
    g.add(top);
    glassShell(g, cyl(0.13, 0.16, 0.26, 32), p.glass, 1.36);
    g.add(mesh(cyl(0.2, 0.2, 0.08), METAL.gold(), 1.47));
    g.add(mesh(new THREE.SphereGeometry(0.27, 48, 32), capMat(p), 1.72));
    wrapLabel(g, p, 0.648, 0.3, 0.6, 0.85);
  },
  tall(g, p) {
    glassShell(g, cyl(0.38, 0.38, 1.44), p.glass, 0.72);
    g.add(mesh(cyl(0.34, 0.34, 1.2), liquidMat(p), 0.63, 1));
    g.add(mesh(cyl(0.34, 0.34, 0.07), capMat(p), 1.475));
    g.add(mesh(cyl(0.24, 0.24, 0.44), capMat(p), 1.73));
    wrapLabel(g, p, 0.385, 0.5, 0.66, 1.5, true);
  },
  candle(g, p) {
    const glass = cyl(0.6, 0.56, 1.1, 64, true);
    const gm = glassMats('#d7834a');
    gm.body.opacity = 0.45; gm.body.side = THREE.DoubleSide;
    g.add(mesh(glass, gm.body, 0.55, 3), mesh(glass, gm.rim, 0.55, 4));
    g.add(mesh(cyl(0.56, 0.56, 0.04), gm.body, 0.02, 3));
    const wax = new THREE.MeshPhysicalMaterial({ color: C('#f3e7d3'), roughness: 0.6, sheen: 1, sheenColor: C('#ffd9a0'), emissive: C('#ffb060'), emissiveIntensity: 0.05 });
    g.add(mesh(cyl(0.55, 0.52, 0.92), wax, 0.49, 1));
    g.add(mesh(cyl(0.012, 0.012, 0.1, 8), new THREE.MeshBasicMaterial({ color: '#2a1a10' }), 1.0));
    const flame = mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1c4' }), 1.13, 6);
    flame.scale.set(1, 2.6, 1);
    g.add(flame);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.position.y = 1.13; glow.scale.setScalar(0.55); glow.renderOrder = 7;
    g.add(glow);
    const pl = new THREE.PointLight('#ffb468', 1.6, 2.5, 2);
    pl.position.y = 1.15;
    g.add(pl);
    wrapLabel(g, p, 0.605, 0.4, 0.5, 1.2);
  },
  mist(g, p) {
    glassShell(g, cyl(0.42, 0.42, 1.34), p.glass, 0.67);
    g.add(mesh(cyl(0.37, 0.37, 1.12), liquidMat(p), 0.6, 1));
    g.add(mesh(cyl(0.015, 0.015, 1.25, 8), new THREE.MeshBasicMaterial({ color: '#e8efe2', transparent: true, opacity: 0.4 }), 0.72, 2));
    g.add(mesh(cyl(0.3, 0.3, 0.16), capMat(p), 1.42));
    g.add(mesh(cyl(0.08, 0.08, 0.14, 24), capMat(p), 1.57));
    g.add(mesh(cyl(0.2, 0.2, 0.24), capMat(p), 1.74));
    const noz = mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), capMat(p), 1.78);
    noz.position.x = 0.24;
    g.add(noz);
    wrapLabel(g, p, 0.425, 0.42, 0.66, 1.3);
  },
  hex(g, p) {
    glassShell(g, new THREE.CylinderGeometry(0.62, 0.62, 1.12, 6), p.glass, 0.56, Math.PI / 6);
    const liq = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.94, 6), liquidMat(p), 0.5, 1);
    liq.rotation.y = Math.PI / 6;
    g.add(liq);
    g.add(mesh(cyl(0.16, 0.16, 0.16), capMat(p), 1.2));
    const cap = mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.5, 6), capMat(p), 1.52);
    cap.rotation.y = Math.PI / 6;
    g.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 12, 48), METAL.gold());
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.2;
    g.add(ring);
    const cord = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), METAL.gold(), 0.98);
    cord.position.set(0.17, 0.98, 0.1); cord.rotation.z = 0.1;
    g.add(cord);
    const tassel = mesh(new THREE.ConeGeometry(0.05, 0.18, 16), METAL.gold(), 0.66);
    tassel.position.set(0.2, 0.68, 0.1); tassel.rotation.x = Math.PI;
    g.add(tassel);
    flatLabel(g, p, 0.46, 0.3, 0.56, 0.54, true);
  },
  tin(g, p) {
    const body = mesh(cyl(0.62, 0.62, 0.46), capMat(p), 0.23);
    g.add(body);
    g.add(mesh(cyl(0.63, 0.63, 0.06), METAL.gold(), 0.42));
    const lid = mesh(new THREE.CircleGeometry(0.6, 64), new THREE.MeshStandardMaterial({ map: tinLidTex(), roughness: 0.5 }), 0.452, 5);
    lid.rotation.x = -Math.PI / 2;
    g.add(lid);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.02, 12, 64), METAL.gold());
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.452;
    g.add(rim);
  },
  box(g, p) {
    const side = new THREE.MeshStandardMaterial({ color: C('#25302a'), roughness: 0.7 });
    const front = new THREE.MeshStandardMaterial({ map: incenseTex(p), roughness: 0.65 });
    g.add(mesh(new THREE.BoxGeometry(0.8, 1.34, 0.5), [side, side, side, side, front, side], 0.67));
    g.add(mesh(new THREE.BoxGeometry(0.82, 0.07, 0.52), METAL.gold(), 0.035));
    g.add(mesh(new THREE.BoxGeometry(0.82, 0.07, 0.52), METAL.gold(), 1.3));
    const stick = new THREE.MeshStandardMaterial({ color: C('#3a2414'), roughness: 0.9 });
    const ember = new THREE.MeshBasicMaterial({ color: '#ff8a3c' });
    for (let i = 0; i < 5; i++) {
      const x = -0.2 + i * 0.1, h = 0.55 + (i % 2) * 0.12;
      const s = mesh(cyl(0.012, 0.012, h, 8), stick, 1.34 + h / 2);
      s.position.x = x; s.position.z = (i % 2) * 0.05 - 0.02;
      g.add(s);
      const tip = mesh(cyl(0.014, 0.014, 0.03, 8), ember, 1.34 + h);
      tip.position.x = x; tip.position.z = s.position.z;
      g.add(tip);
    }
  },
  drop(g, p) {
    const prof = [[0, 0], [0.42, 0.01], [0.58, 0.14], [0.62, 0.36], [0.56, 0.62], [0.4, 0.92], [0.22, 1.16], [0.13, 1.28]];
    glassShell(g, lathe(prof), p.glass, 0);
    const liq = [[0, 0.05], [0.36, 0.06], [0.52, 0.17], [0.56, 0.36], [0.53, 0.56], [0.5, 0.62], [0, 0.62]];
    g.add(mesh(lathe(liq), liquidMat(p), 0, 1));
    g.add(mesh(cyl(0.1, 0.1, 0.16, 32), capMat(p), 1.34));
    g.add(mesh(lathe([[0, 1.42], [0.18, 1.48], [0.22, 1.6], [0.12, 1.8], [0.02, 1.96], [0, 1.98]]), capMat(p), 0));
    wrapLabel(g, p, 0.6, 0.22, 0.36, 0.95);
  },
  rect(g, p) {
    glassShell(g, new RoundedBoxGeometry(1.1, 1.24, 0.62, 4, 0.04), p.glass, 0.62);
    g.add(mesh(new RoundedBoxGeometry(0.98, 1.0, 0.5, 4, 0.03), liquidMat(p), 0.55, 1));
    glassShell(g, cyl(0.15, 0.15, 0.14, 32), '#f1eadb', 1.3);
    g.add(mesh(new RoundedBoxGeometry(0.72, 0.6, 0.62, 4, 0.03), capMat(p), 1.66));
    flatLabel(g, p, 0.54, 0.58, 0.64, 0.316);
  },
};
export function buildBottle(p) {
  const g = new THREE.Group();
  g.name = p.id;
  BUILD[p.shape](g, p);
  return g;
}
function brassPlate(r = 1) {
  const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color: C('#d8b26a'), metalness: 1, roughness: 0.28, clearcoat: 0.4 });
  g.add(mesh(cyl(r, r * 1.04, 0.06, 96), m, -0.03));
  const inner = mesh(cyl(r * 0.88, r * 0.88, 0.01, 96), new THREE.MeshPhysicalMaterial({ color: C('#a37a3c'), metalness: 1, roughness: 0.38 }), 0.002);
  g.add(inner);
  return g;
}
function studioLights(scene, k = 1) {
  const key = new THREE.DirectionalLight('#ffe2bd', 2.6 * k); key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight('#ff9d62', 4.0 * k); rim.position.set(4, 2.5, -4);
  const rim2 = new THREE.DirectionalLight('#ffd7a8', 2.2 * k); rim2.position.set(-4, 1.5, -3);
  const fill = new THREE.DirectionalLight('#b689a3', 0.7 * k); fill.position.set(3, -1, 4);
  scene.add(key, rim, rim2, fill);
  return { key, rim, rim2, fill };
}
function disposeTree(obj) {
  obj.traverse((o) => {
    o.geometry?.dispose?.();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach((m) => m.dispose());
  });
}

/* ───────────────────────── Sprites for the belt ───────────────────────── */
export async function renderSprites(products, { w = 330, h = 550 } = {}) {
  const { r, env } = makeRenderer();
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  r.toneMappingExposure = 0.98;
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.45;
  studioLights(scene);
  // frame: 2.3 units tall, base sits ~2% above the bottom like the svg art
  const H = 2.3, fov = 16;
  const dist = H / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 50);
  const lookY = H / 2 - 0.1;
  cam.position.set(0, lookY + dist * Math.tan(THREE.MathUtils.degToRad(9)), dist);
  cam.lookAt(0, lookY, 0);
  const out = new Map();
  for (const p of products) {
    const g = buildBottle(p);
    g.rotation.y = -0.32;
    scene.add(g);
    r.render(scene, cam);
    out.set(p.id, r.domElement.toDataURL('image/webp', 0.9));
    scene.remove(g);
    disposeTree(g);
    await new Promise((res) => setTimeout(res, 0)); // keep the page responsive
  }
  env.dispose();
  r.dispose();
  r.forceContextLoss();
  return out;
}

/* ───────────────────────── Live viewer (product sheet) ───────────────────────── */
let viewer = null;
export function mountViewer(container, p) {
  unmountViewer();
  const r = getRenderer();
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0.6;
  studioLights(scene, 1.1);
  const spot = new THREE.SpotLight('#ffd9a0', 30, 12, 0.5, 0.7, 1.4);
  spot.position.set(0, 6, 2.5);
  spot.target.position.set(0, 0.6, 0);
  scene.add(spot, spot.target);
  const holder = new THREE.Group();
  const bottle = buildBottle(p);
  holder.add(bottle, brassPlate(1.05));
  scene.add(holder);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  const canvas = r.domElement;
  canvas.className = 'viewer-canvas';
  container.appendChild(canvas);
  const size = () => {
    const { width, height } = container.getBoundingClientRect();
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(width, height, false);
    cam.aspect = width / height;
    // keep the whole bottle + plate in frame for any aspect
    const fitH = 3.5, fitW = 2.9;
    const dH = fitH / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dW = fitW / 2 / (Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect);
    const d = Math.max(dH, dW);
    cam.position.set(0, 1.0 + d * 0.16, d);
    cam.lookAt(0, 0.82, 0);
    cam.updateProjectionMatrix();
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(container);
  const st = { rot: -0.5, vel: 0.0, drag: false, lastX: 0, intro: 0 };
  const down = (e) => { st.drag = true; st.lastX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-grabbing'); };
  const move = (e) => { if (!st.drag) return; const dx = e.clientX - st.lastX; st.lastX = e.clientX; st.vel = dx * 0.012; st.rot += dx * 0.012; };
  const up = () => { st.drag = false; canvas.classList.remove('is-grabbing'); };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  const clock = new THREE.Timer();
  r.toneMappingExposure = 1;
  r.setAnimationLoop((time) => {
    clock.update(time);
    const dt = Math.min(0.05, clock.getDelta());
    st.intro = Math.min(1, st.intro + dt * 1.4);
    const e = 1 - Math.pow(1 - st.intro, 3);
    if (!st.drag) { st.vel *= Math.pow(0.04, dt); st.rot += st.vel + dt * 0.35; }
    holder.rotation.y = st.rot;
    bottle.position.y = (1 - e) * -0.6 + Math.sin(clock.getElapsed() * 1.2) * 0.015 + 0.015;
    bottle.rotation.z = (1 - e) * 0.25;
    r.render(scene, cam);
  });
  viewer = { scene, ro, canvas, down, move, up };
}
export function unmountViewer() {
  if (!viewer) return;
  renderer.setAnimationLoop(null);
  viewer.ro.disconnect();
  viewer.canvas.removeEventListener('pointerdown', viewer.down);
  viewer.canvas.removeEventListener('pointermove', viewer.move);
  viewer.canvas.removeEventListener('pointerup', viewer.up);
  viewer.canvas.remove();
  disposeTree(viewer.scene);
  viewer = null;
}

/* ───────────────────────── Opening scene ───────────────────────── */
export function createIntro(container, hero) {
  const r = getRenderer();
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  scene.environment = envTex;
  scene.environmentIntensity = 0;
  scene.fog = new THREE.Fog('#000000', 5, 11.5);

  const S = {
    flame: 0, env: 0, rimX: -6, rim: 0, dolly: 0, push: 0, exposure: 1, spin: -0.9, dust: 0, sparkT: -1,
  };

  // hero bottle on a brass plate, on a dark lacquer floor
  const hero3d = new THREE.Group();
  hero3d.add(buildBottle(hero), brassPlate(0.95));
  scene.add(hero3d);
  const emissive = [];
  const rims = [];
  hero3d.traverse((o) => {
    if (o.material?.emissive) { o.material.emissiveIntensity = 0; emissive.push(o.material); }
    if (o.material?.uniforms?.uStrength) rims.push(o.material.uniforms.uStrength);
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: '#140608', roughness: 0.38, metalness: 0.2, envMapIntensity: 0.25 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.065;
  scene.add(floor);

  // the match flame, left of the bottle
  const flamePos = new THREE.Vector3(-1.25, 0.95, 0.9);
  const flame = new THREE.Group();
  flame.position.copy(flamePos);
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  core.center.set(0.5, 0.06);
  const glowA = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glowA.scale.setScalar(0.7); glowA.position.y = 0.1;
  const glowB = glowA.clone();
  glowB.material = glowA.material.clone();
  glowB.scale.setScalar(2.8); glowB.position.y = 0.1; glowB.material.opacity = 0.35;
  const stick = new THREE.Mesh(cyl(0.012, 0.014, 0.9, 8), new THREE.MeshStandardMaterial({ color: '#3a2416', roughness: 0.9 }));
  stick.position.y = -0.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), new THREE.MeshStandardMaterial({ color: '#1a0e08', roughness: 1 }));
  head.position.y = -0.04; head.scale.set(1, 1.4, 1);
  flame.add(stick, head, core, glowA, glowB);
  flame.rotation.z = -0.25;
  scene.add(flame);
  const flameLight = new THREE.PointLight('#ff9b45', 0, 9, 1.6);
  flameLight.position.copy(flamePos).add(new THREE.Vector3(0.1, 0.05, 0.1));
  scene.add(flameLight);

  // a soft key and a rim light that sweeps across the glass
  const key = new THREE.DirectionalLight('#ffd6a6', 0);
  key.position.set(-3, 4, 4);
  const rim = new THREE.PointLight('#ffe4c0', 0, 7, 1.4);
  rim.position.set(-6, 1.3, -1.6);
  scene.add(key, rim);

  // drifting dust
  const N = 420;
  const dust = new THREE.BufferGeometry();
  const dp = new Float32Array(N * 3), dv = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    dp[i * 3] = (Math.random() - 0.5) * 7; dp[i * 3 + 1] = Math.random() * 3.4; dp[i * 3 + 2] = (Math.random() - 0.5) * 5;
    dv[i] = 0.03 + Math.random() * 0.08;
  }
  dust.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dustMat = new THREE.PointsMaterial({ map: glowTex(), size: 0.035, color: '#ffd9a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(dust, dustMat));

  // sparks for the match strike
  const SN = 90;
  const spark = new THREE.BufferGeometry();
  const sp = new Float32Array(SN * 3), sv = [];
  for (let i = 0; i < SN; i++) sv.push(new THREE.Vector3());
  spark.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparkMat = new THREE.PointsMaterial({ map: glowTex(), size: 0.07, color: '#ffc070', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(spark, sparkMat));
  const strike = () => {
    for (let i = 0; i < SN; i++) {
      sp[i * 3] = flamePos.x; sp[i * 3 + 1] = flamePos.y; sp[i * 3 + 2] = flamePos.z;
      sv[i].set((Math.random() - 0.3) * 2.4, Math.random() * 2.2 - 0.3, (Math.random() - 0.5) * 2).multiplyScalar(0.6 + Math.random());
    }
    S.sparkT = 0;
  };

  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const canvas = r.domElement;
  canvas.className = 'intro-canvas';
  container.appendChild(canvas);
  const size = () => {
    r.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    // on tall phone screens bring the match closer so it stays in frame
    const nx = cam.aspect < 0.8 ? -0.78 : -1.25;
    flame.position.x = nx;
    flameLight.position.x = nx + 0.1;
  };
  size();
  addEventListener('resize', size);
  const narrow = () => (cam.aspect < 0.8 ? 1.55 : 1);

  const clock = new THREE.Timer();
  r.setAnimationLoop((time) => {
    clock.update(time);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.getElapsed();
    // camera: slow dolly out with a gentle orbit, then a push into the glass
    const k = narrow();
    const z = (5.0 + S.dolly * 2.4) * k - S.push * 5.6 * k;
    const ang = -0.28 + S.dolly * 0.34;
    cam.position.set(Math.sin(ang) * z, 1.15 + S.dolly * 0.3 - S.push * 0.45, Math.cos(ang) * z);
    cam.lookAt(0, 0.72 + S.push * 0.1, 0);
    hero3d.rotation.y = S.spin + t * 0.08;
    // flame flicker
    const fl = 0.85 + Math.sin(t * 23) * 0.06 + Math.sin(t * 37 + 1.3) * 0.05 + (Math.random() - 0.5) * 0.06;
    flameLight.intensity = S.flame * 22 * fl;
    flame.visible = S.flame > 0.001;
    core.scale.set(0.13 * S.flame * (0.95 + fl * 0.08), 0.3 * S.flame * (0.88 + fl * 0.2), 1);
    core.material.rotation = Math.sin(t * 7) * 0.05;
    for (const m of emissive) m.emissiveIntensity = S.env * 3.5;
    for (const u of rims) u.value = 0.12 + S.flame * 0.58;
    glowA.material.opacity = S.flame * fl;
    glowB.material.opacity = S.flame * 0.32 * fl;
    scene.environmentIntensity = S.env;
    key.intensity = S.env * 3.2;
    rim.position.x = S.rimX;
    rim.intensity = S.rim * 26;
    dustMat.opacity = S.dust * 0.8;
    for (let i = 0; i < N; i++) {
      dp[i * 3 + 1] += dv[i] * dt;
      dp[i * 3] += Math.sin(t * 0.4 + i) * 0.0015;
      if (dp[i * 3 + 1] > 3.4) dp[i * 3 + 1] = 0;
    }
    dust.attributes.position.needsUpdate = true;
    if (S.sparkT >= 0) {
      S.sparkT += dt;
      for (let i = 0; i < SN; i++) {
        sv[i].y -= 2.8 * dt;
        sp[i * 3] += sv[i].x * dt; sp[i * 3 + 1] += sv[i].y * dt; sp[i * 3 + 2] += sv[i].z * dt;
      }
      spark.attributes.position.needsUpdate = true;
      sparkMat.opacity = Math.max(0, 1 - S.sparkT / 0.9);
      if (S.sparkT > 1) S.sparkT = -1;
    }
    r.toneMappingExposure = S.exposure;
    r.render(scene, cam);
  });

  return {
    state: S,
    strike,
    dispose() {
      r.setAnimationLoop(null);
      removeEventListener('resize', size);
      canvas.remove();
      disposeTree(scene);
      r.toneMappingExposure = 1;
    },
  };
}
