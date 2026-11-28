// engine/longform.js — High-craft Long-Form visual toolkit (browser Canvas 2D).
// Combines Creator 1 documentary authority (d3-geo world maps, citations, era badges, stamps, dot matrices)
// + Creator 2 sitcom acting props (thought bubbles, Polaroids, anime bursts, BONK clouds, split screens, YouTube End-Screen diorama)
// + Iconify vector props (lucide) rendered crisply onto 2D canvas.
import * as d3Geo from 'd3-geo';
import * as topojson from 'topojson-client';
import { E, S, V, rng, clamp, lerp, prog, ease, alpha, shade, mix, seg, circle, ring, rr, poly, text, measure, glow, linGrad, FONTS } from './core.js';
import { drawAnatomyBonesLayer, drawAnatomySkinLayer, drawAnatomyXRayLayer, drawHumanAnatomyLayer } from './anatomy.js';

let _worldCache = null;
const _iconPacks = {};

/** Preload offline world-atlas TopoJSON for drawWorldMap(). */
export async function preloadWorldMap() {
  if (_worldCache) return _worldCache;
  const res = await fetch('/node_modules/world-atlas/countries-110m.json');
  const topo = await res.json();
  _worldCache = {
    land: topojson.feature(topo, topo.objects.land),
    countries: topojson.feature(topo, topo.objects.countries),
  };
  return _worldCache;
}

/** Preload Iconify JSON vector pack ('lucide' or 'tabler') for drawIconProp(). */
export async function preloadIcons(pack = 'lucide') {
  if (_iconPacks[pack]) return _iconPacks[pack];
  const res = await fetch(`/node_modules/@iconify-json/${pack}/icons.json`);
  _iconPacks[pack] = await res.json();
  return _iconPacks[pack];
}

// ---------- 1. Iconify SVG-to-Canvas Vector Prop Renderer ----------
function svgToShapes(body, dw = 24, dh = 24) {
  const out = [];
  const tagRe = /<(path|circle|rect|line|polyline|polygon)\b([^>]*?)\/?>/gi;
  const attr = (s, k) => { const m = s.match(new RegExp(`${k}\\s*=\\s*["']([^"']*)["']`, 'i')); return m ? m[1] : null; };
  let m;
  while ((m = tagRe.exec(body)) !== null) {
    const tag = m[1].toLowerCase(), attrs = m[2];
    const fill = attr(attrs, 'fill'), stroke = attr(attrs, 'stroke'), sw = +(attr(attrs, 'stroke-width') || 2);
    if (tag === 'path') {
      const d = attr(attrs, 'd');
      if (d) out.push({ path: new Path2D(d), fill, stroke, sw });
    } else if (tag === 'circle') {
      const p = new Path2D(); p.arc(+(attr(attrs, 'cx') || 0), +(attr(attrs, 'cy') || 0), +(attr(attrs, 'r') || 0), 0, Math.PI * 2);
      out.push({ path: p, fill, stroke, sw });
    } else if (tag === 'rect') {
      const p = new Path2D(), x = +(attr(attrs, 'x') || 0), y = +(attr(attrs, 'y') || 0), w = +(attr(attrs, 'width') || 0), h = +(attr(attrs, 'height') || 0), r = +(attr(attrs, 'rx') || 0);
      if (p.roundRect && r > 0) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h);
      out.push({ path: p, fill, stroke, sw });
    } else if (tag === 'line') {
      const p = new Path2D(); p.moveTo(+(attr(attrs, 'x1') || 0), +(attr(attrs, 'y1') || 0)); p.lineTo(+(attr(attrs, 'x2') || 0), +(attr(attrs, 'y2') || 0));
      out.push({ path: p, fill: 'none', stroke: stroke || 'currentColor', sw });
    } else if (tag === 'polyline' || tag === 'polygon') {
      const pts = (attr(attrs, 'points') || '').trim().split(/[\s,]+/).map(Number);
      if (pts.length >= 4) {
        const p = new Path2D(); p.moveTo(pts[0], pts[1]);
        for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
        if (tag === 'polygon') p.closePath();
        out.push({ path: p, fill, stroke, sw });
      }
    }
  }
  return { shapes: out, dw, dh };
}
const _parsedIcons = new Map();

/** Draw crisp vector icon from cached Iconify pack onto 2D canvas. */
export function drawIconProp(g, name, x, y, size = 96, o = {}) {
  const { pack = 'lucide', color = '#ffffff', fill = null, strokeWidth = null, rot = 0, a = 1, glowAmt = 0 } = o;
  const db = _iconPacks[pack];
  if (!db || !db.icons?.[name]) { circle(g, x, y, size * 0.25, alpha(color, a * 0.5)); return; }
  const key = `${pack}:${name}`;
  let cached = _parsedIcons.get(key);
  if (!cached) {
    const ic = db.icons[name];
    cached = svgToShapes(ic.body, ic.width || db.width || 24, ic.height || db.height || 24);
    _parsedIcons.set(key, cached);
  }
  g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot);
  const sc = size / Math.max(cached.dw, cached.dh);
  g.scale(sc, sc); g.translate(-cached.dw / 2, -cached.dh / 2);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (glowAmt) { g.shadowColor = color; g.shadowBlur = glowAmt; }
  for (const s of cached.shapes) {
    if (fill || (s.fill && s.fill !== 'none')) {
      g.fillStyle = fill || (s.fill === 'currentColor' ? color : s.fill);
      g.fill(s.path);
    }
    if (s.stroke !== 'none') {
      g.strokeStyle = s.stroke === 'currentColor' || !s.stroke ? color : s.stroke;
      g.lineWidth = strokeWidth ?? s.sw ?? 2;
      g.stroke(s.path);
    }
  }
  g.restore();
}

// ---------- 2. Offline d3-geo World Maps & Animated Arcs ----------
/** Render vector world map / globe with graticule, pins, and animated great-circle flight arcs. */
export function drawWorldMap(g, t, o = {}) {
  const {
    projection = 'natural', rotate = [0, -15, 0], scale = null, center = [E.W / 2, E.H / 2],
    bg = '#070f1d', ocean = '#0b182c', land = '#1d324d', border = '#365880',
    pins = [], arcs = [], highlight = [], a = 1,
  } = o;
  g.save(); g.globalAlpha *= a;
  g.fillStyle = bg; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  if (!_worldCache) {
    text(g, 'MAP LOADING...', center[0], center[1], { size: 32, color: '#64748b' });
    g.restore(); return;
  }
  const proj = projection === 'globe'
    ? d3Geo.geoOrthographic().translate(center).scale(scale || Math.min(E.W, E.H) * 0.42).rotate(rotate).clipAngle(90)
    : d3Geo.geoNaturalEarth1().translate(center).scale(scale || E.W * 0.19).rotate(rotate);
  const path = d3Geo.geoPath(proj, g);

  if (projection === 'globe') {
    g.beginPath(); path({ type: 'Sphere' });
    g.fillStyle = ocean; g.fill();
    g.strokeStyle = alpha('#7ee8ff', 0.35); g.lineWidth = 3; g.stroke();
  }
  // Graticule lines
  g.beginPath(); path(d3Geo.geoGraticule10());
  g.strokeStyle = 'rgba(126, 232, 255, 0.08)'; g.lineWidth = 1; g.stroke();

  // Countries
  const hlSet = new Set(highlight.map(String));
  for (const feat of _worldCache.countries.features) {
    g.beginPath(); path(feat);
    const isHl = hlSet.has(String(feat.id)) || hlSet.has(feat.properties?.name);
    g.fillStyle = isHl ? '#f59e0b' : land; g.fill();
    g.strokeStyle = border; g.lineWidth = 0.8; g.stroke();
  }

  // Animated great-circle flight / transmission arcs
  for (const arc of arcs) {
    const startT = arc.start ?? 0, dur = arc.dur ?? 1.4, col = arc.color || '#ffb74d';
    const p = ease.power2Out(prog(t, startT, startT + dur));
    if (p <= 0) continue;
    const interp = d3Geo.geoInterpolate(arc.from, arc.to);
    const steps = 40, pts = [];
    for (let i = 0; i <= steps; i++) {
      const ll = interp((i / steps) * p);
      const xy = proj(ll);
      if (xy) pts.push(xy);
    }
    if (pts.length >= 2) {
      g.save(); g.shadowColor = col; g.shadowBlur = 12;
      seg(g, pts, arc.w || 3.5, col);
      const head = pts[pts.length - 1];
      circle(g, head[0], head[1], 5, '#ffffff');
      g.restore();
    }
  }

  // Pulsing city markers
  for (let i = 0; i < pins.length; i++) {
    const pin = pins[i], xy = proj([pin.lon, pin.lat]);
    if (!xy) continue;
    const col = pin.color || '#7ee8ff';
    const ph = ((t * 0.9 + i * 0.27) % 1);
    ring(g, xy[0], xy[1], 8 + ph * 26, 2, alpha(col, 0.7 * (1 - ph)));
    circle(g, xy[0], xy[1], 6, col);
    if (pin.label) {
      const w = measure(g, pin.label, 18, FONTS.ui, 900) + 18;
      rr(g, xy[0] - w / 2, xy[1] - 38, w, 24, 6); g.fillStyle = 'rgba(10,16,28,0.88)'; g.fill();
      text(g, pin.label, xy[0], xy[1] - 26, { size: 16, font: FONTS.ui, weight: 900, color: '#fff' });
    }
  }
  g.restore();
}

// ---------- 3. Creator 1 Documentary Grammar ----------
/** Top-right era / year / place pill (e.g. "+400 YEARS", "1516-1700"). */
export function eraBadge(g, t, o = {}) {
  const { era = 'YEAR 20', loc = null, x = E.W - 70, y = 84, color = S().ui.gold, a = 1 } = o;
  const k = ease.power4Out(prog(t, 0, 0.35)) * a; if (k <= 0) return;
  g.save(); g.globalAlpha *= k;
  const w = Math.max(measure(g, era, 28, FONTS.ui, 900, 2) + 40, loc ? measure(g, loc, 15, FONTS.ui, 800, 3) + 40 : 0);
  const h = loc ? 68 : 48;
  rr(g, x - w, y, w, h, 10); g.fillStyle = 'rgba(12,16,28,0.84)'; g.fill();
  g.strokeStyle = alpha(color, 0.55); g.lineWidth = 2; g.stroke();
  text(g, era, x - w / 2, y + (loc ? 24 : 25), { size: 26, font: FONTS.ui, weight: 900, color, spacing: 2 });
  if (loc) text(g, loc, x - w / 2, y + 50, { size: 14, font: FONTS.ui, weight: 800, color: '#cbd5e1', spacing: 3 });
  g.restore();
}

/** Unobtrusive primary source academic citation strip at bottom margin. */
export function citationStrip(g, t, o = {}) {
  const { str = 'Source: Alvarez et al., 2009 · PLOS ONE', x = 56, y = E.H - 42, start = 0.2 } = o;
  const a = ease.power2Out(prog(t, start, start + 0.4)); if (a <= 0) return;
  text(g, str, x, y, { size: 18, font: FONTS.ui, weight: 700, color: 'rgba(226,232,240,0.72)', align: 'left', alpha: a, stroke: 4, strokeColor: 'rgba(6,8,14,0.8)' });
}

/** Physics ink rubber stamp ("UNVERIFIED", "CLASSIFIED") with spring slam impact. */
export function rubberStamp(g, t, o = {}) {
  const { label = 'UNVERIFIED', x = E.W / 2, y = E.H / 2, at = 0.6, angle = -0.18, color = '#ef4444', size = 54 } = o;
  if (t < at) return;
  const sc = lerp(2.6, 1.0, ease.expoOut(prog(t, at, at + 0.14)));
  const al = clamp((t - at) / 0.08);
  const w = measure(g, label, size, FONTS.ui, 900, 4) + 54, h = size + 30;
  g.save(); g.translate(x, y); g.rotate(angle); g.scale(sc, sc); g.globalAlpha *= al;
  rr(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = alpha(color, 0.14); g.fill();
  g.strokeStyle = color; g.lineWidth = 6; g.stroke();
  text(g, label, 0, 2, { size, font: FONTS.ui, weight: 900, color, spacing: 4 });
  g.restore();
}

/** Animated scaling dot matrix / population pyramid (shows exponential scale clearly). */
export function dotMatrix(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.54, w = 960, h = 440, count = 200, activeRatio = 1, cols = 20, start = 0.1, dur = 1.6, color = '#7ee8ff', hiColor = '#ffd026', hiCount = 2 } = o;
  const p = ease.power2Out(prog(t, start, start + dur)), show = Math.floor(count * p * activeRatio);
  const rows = Math.ceil(count / cols), dx = w / Math.max(1, cols - 1), dy = h / Math.max(1, rows - 1);
  const r = Math.min(dx, dy) * 0.3;
  for (let i = 0; i < count; i++) {
    const colIdx = i % cols, rowIdx = Math.floor(i / cols);
    const cx = x - w / 2 + colIdx * dx, cy = y - h / 2 + rowIdx * dy;
    const isHi = i < hiCount, lit = i < show;
    circle(g, cx, cy, isHi ? r * 1.35 : r, !lit ? 'rgba(255,255,255,0.08)' : isHi ? hiColor : color);
  }
}

// ---------- 4. Creator 2 Sitcom / Micro-Acting Grammar ----------
/** Thought or speech bubble with dynamic word wrapping & smooth pop. */
export function thoughtBubble(g, t, x, y, o = {}) {
  const { str = '...', type = 'thought', w = 280, h = 110, start = 0, tailX = x - 60, tailY = y + 95, bg = '#f8f5ec', fg = '#120e18' } = o;
  const sc = ease.outBack(prog(t, start, start + 0.28)); if (sc <= 0) return;
  g.save(); g.translate(x, y); g.scale(sc, sc);
  if (type === 'thought') {
    for (const [k, rad] of [[0.35, 16], [0.65, 11], [0.88, 7]]) {
      circle(g, lerp(0, tailX - x, k), lerp(h * 0.4, tailY - y, k), rad, bg);
    }
  } else {
    poly(g, [[-24, h * 0.42], [tailX - x, tailY - y], [16, h * 0.42]], bg);
  }
  rr(g, -w / 2, -h / 2, w, h, 36); g.fillStyle = bg; g.fill();
  g.strokeStyle = '#120e18'; g.lineWidth = 3; g.stroke();
  text(g, str, 0, 2, { size: 28, font: FONTS.ui, weight: 900, color: fg });
  g.restore();
}

/** Animated Polaroid photo frame drop-in for memory / evidence beats. */
export function polaroidFrame(g, t, o = {}, drawInside) {
  const { x = E.W / 2, y = E.H / 2, w = 420, h = 480, angle = -0.06, caption = '', start = 0 } = o;
  const p = ease.expoOut(prog(t, start, start + 0.4)); if (p <= 0) return;
  g.save(); g.translate(x, y + (1 - p) * 140); g.rotate(angle); g.globalAlpha *= p;
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 28; g.shadowOffsetY = 14;
  rr(g, -w / 2, -h / 2, w, h, 8); g.fillStyle = '#f4efe6'; g.fill();
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  const pw = w - 44, ph = h - 108, px = -pw / 2, py = -h / 2 + 24;
  g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  g.fillStyle = '#101422'; g.fillRect(px, py, pw, ph);
  if (drawInside) drawInside(g, px, py, pw, ph);
  g.restore();
  if (caption) text(g, caption, 0, h / 2 - 42, { size: 26, font: FONTS.ui, weight: 900, color: '#1b1624', spacing: 1 });
  g.restore();
}

/** Anime/manga dramatic reaction cutaway speedlines + tint pulse. */
export function animeBurst(g, t, o = {}) {
  const { cx = E.W / 2, cy = E.H / 2, bg = '#ef4444', lines = 72, seed = 9 } = o;
  g.fillStyle = bg; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const r = rng(seed);
  for (let i = 0; i < lines; i++) {
    const a = (i / lines) * Math.PI * 2 + Math.sin(t * 24 + i) * 0.02;
    const d0 = 180 + r() * 240, d1 = E.W;
    seg(g, [[cx + Math.cos(a) * d0, cy + Math.sin(a) * d0], [cx + Math.cos(a) * d1, cy + Math.sin(a) * d1]], 2 + r() * 6, alpha('#ffffff', 0.28 + r() * 0.45));
  }
}

/** Cartoon dust cloud + comic impact word ("BONK!", "POW!", "CRACK!"). */
export function bonkCloud(g, t, x, y, o = {}) {
  const { str = 'BONK!', start = 0, r = 90, color = '#fde047' } = o;
  const p = prog(t, start, start + 0.6); if (p <= 0 || p >= 1) return;
  const sc = ease.outBack(Math.min(1, p * 2.5));
  g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha *= (1 - Math.max(0, (p - 0.6) / 0.4));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + t * 8;
    circle(g, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.48, '#e2e8f0');
  }
  circle(g, 0, 0, r * 0.55, '#f8fafc');
  text(g, str, 0, 4, { size: r * 0.56, color, stroke: 8, strokeColor: '#0f172a', glow: 14, glowColor: 'rgba(250,204,21,0.7)' });
  g.restore();
}

/** Multi-column split-panel global/timeline view (e.g. Tokyo / Paris / Rio / New York). */
export function splitComparePanel(g, t, panels = []) {
  const n = Math.max(1, panels.length), cw = E.W / n;
  panels.forEach((pan, i) => {
    const x0 = i * cw;
    g.save(); g.beginPath(); g.rect(x0, 0, cw, E.H); g.clip();
    if (pan.draw) pan.draw(g, t, x0, cw, E.H);
    if (pan.label) {
      rr(g, x0 + 24, 42, cw - 48, 48, 8); g.fillStyle = 'rgba(10,14,24,0.82)'; g.fill();
      text(g, pan.label, x0 + cw / 2, 66, { size: 24, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
    }
    g.restore();
    if (i > 0) seg(g, [[x0, 0], [x0, E.H]], 4, '#070a12');
  });
}

// ---------- 5. YouTube End-Screen Safe Diorama Wrapper ----------
/** Wraps an animated diorama backdrop with safe right-side framing for YouTube's native End Screen cards & circular Subscribe button. */
export function youtubeEndScreen(g, t, o = {}, drawDiorama) {
  const { sub = 'WHAT WOULD YOU DO?', showGuides = false } = o;
  if (drawDiorama) drawDiorama(g, t);
  const a = ease.power2Out(prog(t, 0.2, 0.8));
  text(g, sub, 90, 130, { size: 44, font: FONTS.title, weight: 700, color: S().ui.cream, align: 'left', alpha: a, glow: 16 });
  if (showGuides) {
    g.save(); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.setLineDash([8, 6]); g.lineWidth = 2;
    rr(g, 1140, 240, 680, 380, 16); g.stroke();
    rr(g, 1140, 650, 320, 180, 12); g.stroke();
    rr(g, 1500, 650, 320, 180, 12); g.stroke();
    g.restore();
  }
}

// ---------- 6. Anatomical & Macro Detail Vector Diagrams (Zero Cartoon Substitutes) ----------
/** Tapered anatomical skeletal muscle belly with tendons, fascicle striations & progressive fiber tear. */
export function drawMuscleBundle(g, t, o = {}) {
  const { x = E.W * 0.36, y = E.H * 0.5, w = 780, h = 260, tear = 0, color = '#dc2626' } = o;
  g.save(); g.translate(x, y);
  // White fibrous tendons at left & right origins
  for (const dir of [-1, 1]) {
    g.fillStyle = '#e2e8f0';
    g.beginPath();
    g.moveTo(dir * (w * 0.52), -26);
    g.quadraticCurveTo(dir * (w * 0.38), -38, dir * (w * 0.32), -h * 0.34);
    g.lineTo(dir * (w * 0.32), h * 0.34);
    g.quadraticCurveTo(dir * (w * 0.38), 38, dir * (w * 0.52), 26);
    g.closePath(); g.fill();
  }
  // Tapered organic muscle belly outer contour
  g.fillStyle = shade(color, -0.35);
  g.beginPath();
  g.moveTo(-w * 0.33, -h * 0.32);
  g.bezierCurveTo(-w * 0.14, -h * 0.62, w * 0.14, -h * 0.62, w * 0.33, -h * 0.32);
  g.lineTo(w * 0.33, h * 0.32);
  g.bezierCurveTo(w * 0.14, h * 0.62, -w * 0.14, h * 0.62, -w * 0.33, h * 0.32);
  g.closePath(); g.fill();
  g.strokeStyle = '#f87171'; g.lineWidth = 3; g.stroke();
  // Striated muscle fascicle bundles + active progressive center tear
  for (let i = -3; i <= 3; i++) {
    const fy = i * (h * 0.11), arch = (i / 3) * (h * 0.08);
    const torn = Math.abs(i) <= 1 && tear > 0.05;
    const gap = torn ? tear * 78 : 0;
    g.strokeStyle = torn ? '#fca5a5' : '#ef4444';
    g.lineWidth = torn ? 10 : 12; g.lineCap = 'round';
    if (!torn) {
      g.beginPath(); g.moveTo(-w * 0.3, fy); g.quadraticCurveTo(0, fy + arch, w * 0.3, fy); g.stroke();
    } else {
      g.beginPath(); g.moveTo(-w * 0.3, fy); g.quadraticCurveTo(-w * 0.15, fy + arch, -gap, fy - tear * 14); g.stroke();
      g.beginPath(); g.moveTo(gap, fy + tear * 14); g.quadraticCurveTo(w * 0.15, fy + arch, w * 0.3, fy); g.stroke();
      circle(g, 0, fy, 7 * tear, '#fecaca');
    }
  }
  g.restore();
}

/** Anatomical human knee joint (femur condyles, patella, meniscus, tibial plateau) + Charcot microfractures. */
export function drawKneeJoint(g, t, o = {}) {
  const { x = 420, y = 480, s = 1.15, grind = 0, boneColor = '#f1f5f9' } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  // Femur shaft + sculpted bi-condylar base
  const comp = grind * 20;
  g.fillStyle = boneColor;
  g.beginPath();
  g.moveTo(-36, -210); g.lineTo(36, -210); g.lineTo(44, -68 + comp);
  g.bezierCurveTo(64, -36 + comp, 48, -10 + comp, 14, -18 + comp);
  g.quadraticCurveTo(0, -28 + comp, -14, -18 + comp);
  g.bezierCurveTo(-48, -10 + comp, -64, -36 + comp, -44, -68 + comp);
  g.closePath(); g.fill();
  // Meniscus cartilage pad (blue healthy -> red inflamed when grinding)
  const cartCol = grind > 0.35 ? '#ef4444' : '#38bdf8';
  rr(g, -46, -12 + comp * 0.3, 92, 16 - grind * 8, 8); g.fillStyle = cartCol; g.fill();
  // Tibia plateau & lower shin shaft
  g.fillStyle = boneColor;
  g.beginPath();
  g.moveTo(-54, 16); g.quadraticCurveTo(0, 6, 54, 16);
  g.lineTo(40, 62); g.lineTo(34, 210); g.lineTo(-34, 210); g.lineTo(-40, 62);
  g.closePath(); g.fill();
  // Patella (kneecap) oval anteriorly
  g.fillStyle = shade(boneColor, -0.08);
  g.beginPath(); g.ellipse(-62, -16 + comp * 0.5, 16, 28, -0.1, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.stroke();
  // Active Charcot fracture cracks & red heat glow
  if (grind > 0.15) {
    glow(g, 0, 0, 88 * grind, '#ef4444', 0.55);
    const nCracks = Math.floor(grind * 7);
    for (let i = 0; i < nCracks; i++) {
      const cx = -30 + (i % 3) * 28, cy = -24 + Math.floor(i / 3) * 32;
      seg(g, [[cx, cy], [cx + 10, cy + 12], [cx - 4, cy + 22]], 3, '#dc2626');
    }
  }
  g.restore();
}

/** Anatomical torso silhouette showing cecum, large colon & swelling crimson vermiform appendix. */
export function drawAbdomenAppendix(g, t, o = {}) {
  const { x = 520, y = 510, s = 1.0, swell = 0.5 } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  // Subtle human torso + pelvic X-ray silhouette
  g.strokeStyle = 'rgba(126,232,255,0.42)'; g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-160, -240); g.quadraticCurveTo(-185, -40, -155, 80); g.quadraticCurveTo(-185, 210, -120, 260);
  g.lineTo(120, 260); g.quadraticCurveTo(185, 210, 155, 80); g.quadraticCurveTo(185, -40, 160, -240);
  g.stroke();
  // Ribcage arches
  for (let i = 0; i < 4; i++) {
    const ry = -190 + i * 32;
    g.strokeStyle = 'rgba(126,232,255,0.22)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-115, ry); g.quadraticCurveTo(-55, ry + 14, -12, ry + 4); g.stroke();
    g.beginPath(); g.moveTo(115, ry); g.quadraticCurveTo(55, ry + 14, 12, ry + 4); g.stroke();
  }
  // Colon arch (ascending -> transverse -> descending) with haustra tone
  g.strokeStyle = 'rgba(148,163,184,0.48)'; g.lineWidth = 34; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-88, 120); g.lineTo(-92, -32); g.quadraticCurveTo(0, -18, 92, -32); g.lineTo(92, 165); g.stroke();
  // Cecum pouch + dangling inflamed vermiform appendix (viewer's left = anatomical RLQ)
  const rad = lerp(8, 22, swell);
  glow(g, -96, 154, 45 + swell * 85, '#ef4444', 0.35 + swell * 0.45);
  g.strokeStyle = '#ef4444'; g.lineWidth = rad; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-86, 122); g.quadraticCurveTo(-116, 150, -76, 178); g.stroke();
  circle(g, -76, 178, rad * 0.55, '#fca5a5');
  g.restore();
}

/** Articulated gripping hand with thumb + 4 curled fingers clamping around bar/beam/handle (replaces boxy mittens). */
export function drawHandGrip(g, x, y, o = {}) {
  const { s = 1, sleeveColor = '#1e56a0', skin = '#0e0b12', rim = '#ffaa00', heat = 0, facing = 1 } = o;
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  // Forearm sleeve
  rr(g, -38, 42, 76, 120, 22); g.fillStyle = sleeveColor; g.fill();
  g.strokeStyle = rim; g.lineWidth = 3.5; g.stroke();
  // Palm heel gripping beneath flange
  rr(g, -46, -12, 92, 68, 26); g.fillStyle = skin; g.fill();
  g.strokeStyle = rim; g.lineWidth = 3.5; g.stroke();
  // Four individually curled fingers clamped over the top edge
  for (let i = 0; i < 4; i++) {
    const fx = -34 + i * 22;
    rr(g, fx - 9, -46, 18, 48, 9); g.fillStyle = skin; g.fill();
    g.strokeStyle = rim; g.lineWidth = 3; g.stroke();
    if (heat > 0.2) circle(g, fx, -26, 5 * heat, alpha('#ff5500', 0.75 * heat));
  }
  // Opposing thumb wrapping diagonally across knuckles
  g.save(); g.translate(-44, 6); g.rotate(0.45);
  rr(g, -10, -28, 20, 44, 10); g.fillStyle = skin; g.fill();
  g.strokeStyle = rim; g.lineWidth = 3; g.stroke();
  g.restore();
  g.restore();
}

/** Detailed forearm/palm laceration + crimson droplets so bleeding wounds are unmistakable. */
export function drawBleedingWound(g, t, x, y, o = {}) {
  const { len = 68, angle = -0.25, dropDist = 90 } = o;
  g.save(); g.translate(x, y); g.rotate(angle);
  glow(g, 0, 0, len * 0.9, '#dc2626', 0.35);
  seg(g, [[-len / 2, 0], [-len * 0.15, -5], [len * 0.2, 4], [len / 2, -2]], 8, '#991b1b');
  seg(g, [[-len * 0.4, 0], [len * 0.4, 0]], 3.5, '#ef4444');
  // Animated blood droplet falling downward in world space
  g.rotate(-angle);
  const fall = (t * 0.85) % 1;
  circle(g, 6, 8 + fall * dropDist, lerp(7, 4, fall), '#dc2626');
  g.restore();
}

// ---------- 7. Studio-Grade Beverage Props & Multi-Layer Biological Anatomy ----------
/** Sleek tapered aluminum energy/soda beverage can (chamfered shoulder neck, oval rim, diagonal brand stripe, condensation). */
export function drawBeverageCan(g, x, y, s = 1, rot = 0, o = {}) {
  const { body = '#101829', accent = '#38bdf8', accent2 = '#ef4444', brand = 'ENERGY', open = false, fizzT = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  glow(g, 0, 0, 68, accent, 0.24);
  // Main slim beverage body with chamfered tapered top neck & tapered bottom heel (never a flat rectangle battery cap)
  g.fillStyle = linGrad(g, -25, 0, 25, 0, [shade(body, -0.35), body, mix(body, '#ffffff', 0.14), shade(body, -0.4)]);
  g.beginPath();
  g.moveTo(-22, -58); g.lineTo(22, -58);       // rim neck top
  g.lineTo(26, -46); g.lineTo(26, 48);         // chamfered shoulder -> straight wall
  g.lineTo(21, 58); g.lineTo(-21, 58);         // tapered heel
  g.lineTo(-26, 48); g.lineTo(-26, -46);
  g.closePath(); g.fill();
  // Diagonal split beverage graphics (RedBull / Monster aesthetic)
  g.save(); g.clip();
  poly(g, [[-28, -28], [28, -42], [28, 12], [-28, 26]], accent);
  poly(g, [[-28, 14], [28, 0], [28, 14], [-28, 28]], accent2);
  // Subtle curved metallic specular sheen
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-17, -56, 7, 114);
  if (brand) {
    g.save(); g.rotate(-0.24);
    text(g, brand, 0, -6, { size: 11, font: FONTS.ui, weight: 900, color: '#090d16', spacing: 1 });
    g.restore();
  }
  g.restore();
  // Top aluminum oval lip + recessed pull-tab
  g.fillStyle = '#cbd5e1'; g.beginPath(); g.ellipse(0, -58, 22, 5, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#94a3b8'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = '#475569'; g.beginPath(); g.ellipse(0, -58, 16, 3, 0, 0, Math.PI * 2); g.fill();
  // Condensation water droplets on cold aluminum
  const r = rng(108);
  for (let i = 0; i < 8; i++) {
    circle(g, (r() - 0.5) * 38, (r() - 0.5) * 78, 1.4 + r() * 1.4, 'rgba(224,242,254,0.68)');
  }
  if (open) {
    seg(g, [[-3, -58], [9, -68]], 2.5, '#e2e8f0');
    const fr = rng(42);
    for (let i = 0; i < 10; i++) {
      const ph = (fizzT * 1.9 + fr()) % 1;
      circle(g, (fr() - 0.5) * 40 * ph, -64 - ph * (44 + fr() * 28), (1 - ph) * 4.5 + 1.2, alpha(accent, (1 - ph) * 0.85));
    }
  }
  g.restore();
}

/** Vitruvian anatomical human figure silhouette (delegates to modular anatomy.js engine — zero wide/boxy proportions). */
export function drawHumanAnatomySilhouette(g, cx, cy, s = 1, o = {}) {
  const { skeleton = true, layer = null, t = 0, boneColor = 'rgba(186, 230, 253, 0.72)' } = o;
  if (layer) {
    drawHumanAnatomyLayer(g, layer, cx, cy, s, t, o);
    return;
  }
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  if (skeleton) {
    drawAnatomyXRayLayer(g, t, { ...o, bone: boneColor });
  } else {
    drawAnatomySkinLayer(g, o);
  }
  g.restore();
}

/** Multi-chamber anatomical heart with aortic arch, vena cava, coronary arteries, lub-dub squeeze & Purkinje conduction wave. */
export function drawAnatomicalHeart(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.4, s = 1, bpm = 72, arrhythmia = false, color = '#ef4444' } = o;
  const beatDur = 60 / Math.max(30, bpm);
  const ph = (t / beatDur) % 1;
  const lub = Math.exp(-((ph - 0.12) ** 2) / 0.004);
  const dub = Math.exp(-((ph - 0.30) ** 2) / 0.004);
  const squeeze = 1 + 0.065 * lub + 0.035 * dub + (arrhythmia ? Math.sin(t * 37) * 0.025 : 0);

  g.save(); g.translate(x, y); g.scale(s * squeeze, s * squeeze);
  glow(g, 0, 10, 190, color, 0.22 + 0.14 * lub);
  // Superior vena cava (blue-tinted venous trunk on left)
  g.fillStyle = '#1e3a8a'; g.strokeStyle = '#60a5fa'; g.lineWidth = 3;
  rr(g, -68, -142, 34, 86, 10); g.fill(); g.stroke();
  // Aortic arch + 3 supra-aortic branches
  g.fillStyle = '#991b1b'; g.strokeStyle = '#f87171'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-24, -68); g.bezierCurveTo(-28, -155, 58, -162, 66, -78);
  g.lineTo(34, -68); g.bezierCurveTo(30, -118, -2, -118, 2, -68);
  g.closePath(); g.fill(); g.stroke();
  for (const bx of [-4, 18, 40]) { rr(g, bx, -170, 13, 34, 5); g.fill(); g.stroke(); }

  // Sculpted ventricular & atrial myocardium
  const myoGrad = linGrad(g, -90, -80, 95, 135, [shade(color, 0.1), color, '#7f1d1d']);
  g.fillStyle = myoGrad; g.strokeStyle = '#fca5a5'; g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(-12, -88);
  g.bezierCurveTo(-96, -98, -118, -18, -88, 52);
  g.bezierCurveTo(-60, 114, 10, 146, 38, 148);
  g.bezierCurveTo(78, 140, 112, 62, 100, -16);
  g.bezierCurveTo(92, -68, 44, -92, -12, -88);
  g.closePath(); g.fill(); g.stroke();

  // Pulmonary trunk crossing anteriorly
  g.fillStyle = '#334155'; g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-8, -44); g.quadraticCurveTo(22, -108, 76, -96); g.lineTo(74, -68); g.quadraticCurveTo(32, -76, 14, -32); g.closePath(); g.fill(); g.stroke();

  // Branching epicardial coronary arteries
  g.strokeStyle = '#fecaca'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(4, -34); g.quadraticCurveTo(18, 28, 30, 112); g.stroke();
  g.beginPath(); g.moveTo(12, 8); g.quadraticCurveTo(-24, 34, -46, 72); g.stroke();
  g.beginPath(); g.moveTo(20, 42); g.quadraticCurveTo(56, 62, 68, 92); g.stroke();

  // Animated SA -> AV -> Purkinje conduction pulse
  const fire = arrhythmia ? (Math.sin(t * 29) > 0 ? 1 : 0.2) : clamp(lub + 0.35);
  circle(g, -46, -54, 9 + 4 * fire, alpha('#fde047', fire));
  circle(g, -6, -12, 7 + 3 * fire, alpha('#fde047', fire * 0.9));
  if (arrhythmia && Math.sin(t * 29) > 0) {
    seg(g, [[-46, -54], [-18, -32], [-6, -12], [22, 56], [42, 108]], 3.5, '#fde047');
    seg(g, [[-6, -12], [-44, 48], [-58, 86]], 3, '#fde047');
  }
  g.restore();
}

/** Dual anatomical kidneys with renal cortex, medulla pyramids, renal artery/vein, pelvis & animated filtrate. */
export function drawAnatomicalKidneys(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.45, s = 1, strain = 0.65, cortexColor = '#d97706' } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  // Central abdominal aorta & vena cava vessels feeding hilum
  g.fillStyle = '#991b1b'; g.fillRect(-20, -140, 16, 260);
  g.fillStyle = '#1e3a8a'; g.fillRect(4, -140, 16, 260);

  for (const dir of [-1, 1]) {
    g.save(); g.scale(dir, 1);
    // Renal artery + vein branching into kidney hilum
    seg(g, [[12, -10], [74, -12]], 10, '#dc2626');
    seg(g, [[12, 12], [74, 14]], 10, '#2563eb');
    // Ureter descending from renal pelvis
    g.strokeStyle = mix('#fbbf24', '#a3e635', strain); g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(76, 18); g.quadraticCurveTo(42, 60, 44, 168); g.stroke();
    // Sculpted bean-shaped renal cortex
    const cGrad = linGrad(g, 60, -110, 185, 110, [cortexColor, shade(cortexColor, -0.38)]);
    g.fillStyle = cGrad; g.strokeStyle = '#fcd34d'; g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(82, -26);
    g.bezierCurveTo(64, -92, 116, -126, 162, -98);
    g.bezierCurveTo(212, -62, 212, 62, 162, 98);
    g.bezierCurveTo(116, 126, 64, 92, 82, 26);
    g.quadraticCurveTo(96, 0, 82, -26);
    g.closePath(); g.fill(); g.stroke();
    // Internal renal pyramids (medulla lobes) + glowing filtrate strain
    for (let i = -2; i <= 2; i++) {
      const ang = i * 0.42;
      const px = 122 + Math.cos(ang) * 44, py = Math.sin(ang) * 58;
      poly(g, [[94, py * 0.4], [px + 14, py - 14], [px + 14, py + 14]], alpha('#78350f', 0.72));
    }
    // Animated toxic acid/taurine filtrate droplets passing down ureter
    for (let k = 0; k < 4; k++) {
      const ph = (t * 0.9 + k * 0.25 + (dir > 0 ? 0.12 : 0)) % 1;
      circle(g, lerp(72, 44, ph), lerp(24, 162, ph), 5.5, strain > 0.5 ? '#bef264' : '#38bdf8');
    }
    g.restore();
  }
  g.restore();
}

/** Anatomical J-shaped stomach cutaway (esophagus, rugae mucosal folds, sloshing acid pool & erosion flare). */
export function drawAnatomicalStomach(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.42, s = 1, erosion = 0.65 } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  const drawWall = (isInner) => {
    g.beginPath();
    g.moveTo(-42, -185); g.lineTo(-42, -108);
    g.bezierCurveTo(-132, -114, -158, -12, -124, 68);
    g.bezierCurveTo(-92, 148, 32, 166, 98, 108);
    g.quadraticCurveTo(138, 74, 164, 106);
    g.lineTo(186, 78);
    g.quadraticCurveTo(142, 34, 88, 66);
    g.bezierCurveTo(38, 84, -20, 44, -8, -42);
    g.lineTo(-6, -108); g.lineTo(-6, -185);
    g.closePath();
    if (!isInner) {
      g.fillStyle = '#7f1d1d'; g.fill();
      g.strokeStyle = '#fda4af'; g.lineWidth = 4; g.stroke();
    }
  };
  drawWall(false);
  // Inner mucosal cavity + rugae folds + sloshing acid
  g.save();
  g.translate(0, 4); g.scale(0.86, 0.86);
  drawWall(true);
  g.fillStyle = '#3b0a14'; g.fill();
  g.clip();
  // Longitudinal gastric rugae folds
  g.strokeStyle = 'rgba(251, 113, 133, 0.34)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.moveTo(-88 + i * 16, -75);
    g.bezierCurveTo(-110 + i * 14, 15, -44 + i * 20, 92, 65 + i * 10, 98);
    g.stroke();
  }
  // Sloshing gastric acid pool with wave physics & rising bubbles
  const acidY = lerp(45, -18, clamp(erosion));
  g.fillStyle = linGrad(g, 0, acidY, 0, 165, ['rgba(163, 230, 53, 0.82)', 'rgba(101, 163, 13, 0.92)']);
  g.beginPath();
  g.moveTo(-180, 180);
  for (let wx = -180; wx <= 200; wx += 18) {
    g.lineTo(wx, acidY + Math.sin(wx * 0.05 + t * 5.2) * 7);
  }
  g.lineTo(200, 180); g.closePath(); g.fill();
  const r = rng(211);
  for (let i = 0; i < 10; i++) {
    const ph = (t * 0.85 + r()) % 1;
    circle(g, -80 + r() * 160, lerp(110, acidY + 6, ph), 4 + r() * 4, 'rgba(217, 249, 157, 0.85)');
  }
  g.restore();
  // Ulcer erosion hotspot flare on lower mucosa
  if (erosion > 0.25) {
    glow(g, -28, 108, 72 * erosion, '#ef4444', 0.55);
    circle(g, -28, 108, 14 * erosion, '#fca5a5');
  }
  g.restore();
}

/** Organic undulating anatomical artery (tunica adventitia, pulsing smooth muscle rings, endothelial lining, biconcave RBCs + glucose). */
export function drawAnatomicalArtery(g, x, y, w, h, lt, o = {}) {
  const { constriction = 0, viscosity = 0, speed = 1, seed = 17, glucose = false, label = '', labelCol = '#7ee8ff' } = o;
  const x0 = x - w / 2, x1 = x + w / 2;
  const pulse = Math.sin(lt * 7.5) * 4 * (1 - clamp(constriction) * 0.6);
  const halfH = h / 2;
  const pinch = (u) => Math.sin(u * Math.PI) * clamp(constriction) * halfH * 0.44;
  const topOuter = (u) => y - halfH + Math.sin(u * 9 + lt * 1.6) * 4 + pinch(u) * 0.35 - pulse;
  const botOuter = (u) => y + halfH - Math.sin(u * 9 + lt * 1.6) * 4 - pinch(u) * 0.35 + pulse;
  const topInner = (u) => topOuter(u) + 22 + pinch(u) * 0.65;
  const botInner = (u) => botOuter(u) - 22 - pinch(u) * 0.65;

  // Tunica adventitia outer organic tube + smooth muscle wall
  g.fillStyle = '#4c0d1f'; g.strokeStyle = '#fb7185'; g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i <= 32; i++) { const u = i / 32; i ? g.lineTo(lerp(x0, x1, u), topOuter(u)) : g.moveTo(lerp(x0, x1, u), topOuter(u)); }
  for (let i = 32; i >= 0; i--) { const u = i / 32; g.lineTo(lerp(x0, x1, u), botOuter(u)); }
  g.closePath(); g.fill(); g.stroke();

  // Segmented smooth-muscle tunica media bands along top & bottom wall
  for (let i = 1; i < 16; i++) {
    const u = i / 16, sx = lerp(x0, x1, u);
    seg(g, [[sx, topOuter(u) + 4], [sx, topInner(u) - 2]], 4, 'rgba(244, 63, 94, 0.38)');
    seg(g, [[sx, botInner(u) + 2], [sx, botOuter(u) - 4]], 4, 'rgba(244, 63, 94, 0.38)');
  }

  // Inner endothelial lumen plasma
  g.save();
  g.beginPath();
  for (let i = 0; i <= 32; i++) { const u = i / 32; i ? g.lineTo(lerp(x0, x1, u), topInner(u)) : g.moveTo(lerp(x0, x1, u), topInner(u)); }
  for (let i = 32; i >= 0; i--) { const u = i / 32; g.lineTo(lerp(x0, x1, u), botInner(u)); }
  g.closePath();
  g.fillStyle = mix('#7f1d1d', '#24050b', clamp(viscosity));
  g.fill();
  g.strokeStyle = '#fda4af'; g.lineWidth = 2; g.stroke();
  g.clip();

  // Biconcave shaded erythrocytes flowing faster in center (Poiseuille profile)
  const r = rng(seed);
  for (let i = 0; i < 20; i++) {
    const baseU = r(), lane = (r() - 0.5) * 1.65;
    const laminar = 1 - 0.38 * (lane * lane);
    const u = ((baseU + lt * 0.36 * speed * laminar) % 1.16) - 0.08;
    const px = lerp(x0, x1, u);
    const py = lerp(topInner(clamp(u)) + 14, botInner(clamp(u)) - 14, lane * 0.5 + 0.5);
    const ang = (r() - 0.5) * 0.7 + lt * (r() - 0.5) * 1.2;
    g.save(); g.translate(px, py); g.rotate(ang);
    g.fillStyle = mix('#ef4444', '#881337', clamp(viscosity));
    g.beginPath(); g.ellipse(0, 0, 21, 11, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(80, 10, 22, 0.55)';
    g.beginPath(); g.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fecdd3'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, 21, 11, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
  if (glucose) {
    for (let i = 0; i < 12; i++) {
      const baseU = r(), row = r();
      const u = ((baseU + lt * 0.5 * speed) % 1.16) - 0.08;
      const px = lerp(x0, x1, u);
      const py = lerp(topInner(clamp(u)) + 12, botInner(clamp(u)) - 12, row);
      poly(g, [[px, py - 7], [px + 7, py], [px, py + 7], [px - 7, py]], 'rgba(254, 240, 138, 0.88)');
    }
  }
  g.restore();
  if (label) text(g, label, x, y - halfH - 36, { size: 30, font: FONTS.ui, weight: 900, color: labelCol, spacing: 2 });
}

/** Sculpted central & peripheral nervous system anatomy with curved plexuses, myelin nodes & action-potential pulses (zero electric wires). */
export function drawNervousSystemAnatomy(g, cx, cy, s = 1, t = 0, o = {}) {
  const { pulseColor = '#7ee8ff', alertColor = '#ef4444', tremor = 0 } = o;
  drawHumanAnatomySilhouette(g, cx, cy, s, { color: 'rgba(126, 232, 255, 0.36)', skeleton: true });
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const jx = tremor > 0 ? Math.sin(t * 52) * 3 * tremor : 0;
  // Sculpted Brain + Cerebellum + Brainstem
  glow(g, 0, -342, 72, pulseColor, 0.35);
  g.fillStyle = alpha(pulseColor, 0.25); g.strokeStyle = pulseColor; g.lineWidth = 3;
  g.beginPath(); g.ellipse(0, -348, 36, 28, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, -314, 18, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();

  // Segmented Spinal Cord + Curved Plexus Trunks (no straight electric wires!)
  const col = tremor > 0.3 ? alertColor : pulseColor;
  const trunks = [
    [[0, -304], [jx * 0.4, -140], [0, 58]],
    [[0, -238], [-78, -214], [-146 + jx, -162], [-164 + jx, 10]],
    [[0, -238], [78, -214], [146 + jx, -162], [164 + jx, 10]],
    [[0, -185], [-52, -168], [-94 + jx, -138]],
    [[0, -185], [52, -168], [94 + jx, -138]],
    [[0, -135], [-48, -118], [-88, -94]],
    [[0, -135], [48, -118], [88, -94]],
    [[0, 58], [-44, 112], [-66 + jx, 224], [-72 + jx, 340]],
    [[0, 58], [44, 112], [66 + jx, 224], [72 + jx, 340]],
  ];
  trunks.forEach((pts, idx) => {
    g.strokeStyle = alpha(col, idx === 0 ? 0.95 : 0.72);
    g.lineWidth = idx === 0 ? 6 : 3;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    g.lineTo(...pts[pts.length - 1]); g.stroke();
    // Traveling action-potential bioluminescent synapse node along each curved trunk
    const u = (t * 1.4 + idx * 0.19) % 1;
    const pIdx = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
    const loc = u * (pts.length - 1) - pIdx;
    const nx = lerp(pts[pIdx][0], pts[pIdx + 1][0], loc);
    const ny = lerp(pts[pIdx][1], pts[pIdx + 1][1], loc);
    circle(g, nx, ny, idx === 0 ? 6 : 4, '#fde047');
    glow(g, nx, ny, 22, '#fde047', 0.55);
  });
  g.restore();
}

/** Realistic asymmetrical Lungs (3-lobe right + 2-lobe left w/ cardiac notch), hyaline trachea rings, branching bronchial tree, alveoli & breathing diaphragm. */
export function drawRealisticLungs(g, t = 0, o = {}) {
  const { x = E.W / 2, y = E.H * 0.48, s = 1, rate = 1.35, accent = '#7ee8ff', inflamed = 0 } = o;
  const breath = 0.5 + 0.5 * Math.sin(t * rate * 2.1);
  const exp = 1 + 0.055 * breath;
  const lobeFill = inflamed > 0.3 ? mix('#c2415c', '#7f1d1d', inflamed) : '#c95c72';
  const lobeDark = inflamed > 0.3 ? '#450a0a' : '#7a253a';

  g.save();
  g.translate(x, y);
  g.scale(s, s);
  glow(g, 0, 10, 210, accent, 0.18 + 0.12 * breath);

  // Curved muscular diaphragm dome underneath
  const dy = 148 + breath * 14;
  g.strokeStyle = '#fb7185'; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(-195, dy + 28);
  g.bezierCurveTo(-110, dy - 16, -24, dy - 26, 0, dy - 8);
  g.bezierCurveTo(24, dy - 26, 110, dy - 16, 195, dy + 28);
  g.stroke();

  // Right lung (viewer's left — 3 lobes) & Left lung (viewer's right — 2 lobes + cardiac notch)
  g.save();
  g.scale(exp, 1 + 0.035 * breath);
  for (const side of [-1, 1]) {
    g.fillStyle = linGrad(g, side * 30, -145, side * 165, 130, [lobeFill, lobeDark]);
    g.strokeStyle = '#fda4af'; g.lineWidth = 3;
    g.beginPath();
    if (side === -1) {
      g.moveTo(-26, -138);
      g.bezierCurveTo(-68, -158, -145, -104, -172, 18);
      g.bezierCurveTo(-182, 86, -158, 138, -92, 134);
      g.bezierCurveTo(-52, 130, -28, 116, -24, 92);
      g.bezierCurveTo(-22, 12, -22, -72, -26, -138);
    } else {
      g.moveTo(26, -138);
      g.bezierCurveTo(68, -158, 145, -104, 172, 18);
      g.bezierCurveTo(182, 86, 158, 138, 92, 134);
      g.bezierCurveTo(58, 130, 56, 106, 62, 82);
      g.bezierCurveTo(56, 48, 34, 34, 24, 14);
      g.bezierCurveTo(22, -44, 22, -96, 26, -138);
    }
    g.closePath(); g.fill(); g.stroke();

    // Anatomical interlobar fissures
    g.strokeStyle = 'rgba(255, 228, 230, 0.34)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(side * 162, 26); g.quadraticCurveTo(side * 96, -8, side * 32, -24); g.stroke();
    if (side === -1) {
      g.beginPath(); g.moveTo(-162, -26); g.quadraticCurveTo(-98, -32, -32, -28); g.stroke();
    }
  }

  // Hyaline cartilage C-ring trachea + carina + secondary/tertiary bronchioles
  g.fillStyle = '#e2e8f0'; g.strokeStyle = '#94a3b8'; g.lineWidth = 2.2;
  rr(g, -16, -210, 32, 118, 9); g.fill(); g.stroke();
  for (let ry = -198; ry <= -104; ry += 12) {
    seg(g, [[-14, ry], [14, ry]], 4.2, 'rgba(148, 163, 184, 0.72)');
  }
  for (const side of [-1, 1]) {
    g.strokeStyle = alpha(accent, 0.85); g.lineCap = 'round';
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(side * 4, -96); g.quadraticCurveTo(side * 42, -62, side * 84, -22); g.stroke();
    const branches = [
      [[side * 48, -58], [side * 96, -88], [side * 124, -108]],
      [[side * 76, -30], [side * 124, -18], [side * 148, -2]],
      [[side * 82, -22], [side * 106, 36], [side * 136, 76]],
      [[side * 84, -20], [side * 66, 52], [side * 84, 102]],
    ];
    branches.forEach((pts, bi) => {
      g.lineWidth = 4.2; g.strokeStyle = alpha(accent, 0.75);
      g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke();
      // Alveolar sacs lighting up during inspiration
      for (const aOff of [[-8, -6], [8, -4], [0, 8]]) {
        const ax = pts[2][0] + aOff[0], ay = pts[2][1] + aOff[1];
        circle(g, ax, ay, 5.2 + 1.8 * breath, alpha(accent, 0.38 + 0.42 * breath));
        glow(g, ax, ay, 14, accent, 0.25 * breath);
      }
      const p = (t * 0.9 + bi * 0.22) % 1;
      circle(g, lerp(pts[0][0], pts[2][0], p), lerp(pts[0][1], pts[2][1], p), 4.5, '#ffffff');
    });
  }
  g.restore();
  g.restore();
}

/** Realistic Anatomical Ear Cutaway (Pinna helix/antihelix, auditory canal, conical eardrum, malleus/incus/stapes ossicles, 2.5-turn cochlea, semicircular canals & CN VIII). */
export function drawRealisticEar(g, t = 0, o = {}) {
  const { x = E.W / 2, y = E.H * 0.48, s = 1, accent = '#7ee8ff', strain = 0, dbWave = 1 } = o;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const vib = Math.sin(t * 28) * 3.5 * dbWave;

  // Translucent Holographic Cyan Glass Temporal Silhouette Shell (matches medical 3D glass aesthetic!)
  glow(g, 0, -6, 220, '#0ea5e9', 0.22);
  g.fillStyle = linGrad(g, -90, -145, 240, 145, ['rgba(14, 165, 233, 0.16)', 'rgba(15, 23, 42, 0.42)']);
  g.strokeStyle = 'rgba(125, 211, 252, 0.62)'; g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-78, -145); g.quadraticCurveTo(92, -172, 234, -108);
  g.quadraticCurveTo(262, 0, 235, 130); g.quadraticCurveTo(95, 165, -78, 120);
  g.closePath(); g.fill(); g.stroke();

  // Sculpted Outer Pinna with warm amber rim + translucent glass depth
  g.fillStyle = linGrad(g, -260, -130, -120, 130, ['#e8a888', '#a85d44']);
  g.strokeStyle = '#7dd3fc'; g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(-148, -96);
  g.bezierCurveTo(-208, -146, -268, -78, -254, 10);
  g.bezierCurveTo(-244, 68, -238, 126, -196, 132);
  g.bezierCurveTo(-162, 136, -146, 100, -150, 68);
  g.quadraticCurveTo(-144, 20, -148, -96);
  g.closePath(); g.fill(); g.stroke();
  // Specular highlight fold on auricle helix
  g.strokeStyle = 'rgba(224, 242, 254, 0.55)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-162, -96); g.bezierCurveTo(-206, -132, -252, -70, -242, 6); g.stroke();
  // Antihelix ridge & Concha shadow
  g.strokeStyle = 'rgba(92, 42, 26, 0.55)'; g.lineWidth = 5.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-176, -86); g.bezierCurveTo(-224, -76, -228, 8, -184, 52); g.stroke();
  g.fillStyle = 'rgba(67, 24, 16, 0.42)';
  g.beginPath(); g.ellipse(-168, 4, 24, 34, -0.2, 0, Math.PI * 2); g.fill();

  // S-curved External Auditory Canal leading to tympanic cavity
  g.fillStyle = '#241418'; g.strokeStyle = '#c27a66'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-162, -24); g.bezierCurveTo(-96, -34, -44, -22, 6, -30);
  g.lineTo(14, 34); g.bezierCurveTo(-44, 26, -96, 36, -162, 24);
  g.closePath(); g.fill(); g.stroke();

  // Acoustic pressure wave traveling down ear canal when active
  if (dbWave > 0.1) {
    for (let k = 0; k < 3; k++) {
      const wx = lerp(-152, -4, (t * 1.6 + k * 0.33) % 1);
      g.strokeStyle = alpha(accent, 0.65); g.lineWidth = 2.5;
      g.beginPath(); g.arc(wx, 0, 14, -0.65, 0.65); g.stroke();
    }
  }

  // Tympanic Membrane (angled pearlescent oval eardrum vibrating)
  g.fillStyle = alpha(strain > 0.4 ? '#fda4af' : '#bae6fd', 0.48);
  g.strokeStyle = strain > 0.4 ? '#fb7185' : '#e0f2fe'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(12 + vib * 0.6, 2, 13, 35, 0.18, 0, Math.PI * 2); g.fill(); g.stroke();

  // Middle Ear Cavity & Eustachian Tube
  g.fillStyle = 'rgba(15, 23, 42, 0.85)'; g.strokeStyle = 'rgba(148, 163, 184, 0.55)'; g.lineWidth = 2.2;
  g.beginPath(); g.ellipse(58, -4, 48, 48, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  seg(g, [[48, 40], [34, 128]], 10, '#334155');

  // Ossicles: Malleus (hammer), Incus (anvil) & Stapes (stirrup)
  g.strokeStyle = '#f8fafc'; g.lineWidth = 4.5; g.lineCap = 'round';
  seg(g, [[13 + vib * 0.6, 2], [38 + vib * 0.45, -32]], 4.5, '#f8fafc'); // Malleus handle & head
  circle(g, 42 + vib * 0.45, -33, 6.5, '#e2e8f0');
  poly(g, [[42 + vib * 0.45, -33], [70 + vib * 0.3, -24], [64 + vib * 0.3, 6]], 'rgba(241, 245, 249, 0.92)'); // Incus
  seg(g, [[64 + vib * 0.3, 4], [94 + vib * 0.2, 4]], 4, '#f8fafc'); // Stapes to oval window
  seg(g, [[94 + vib * 0.2, -5], [94 + vib * 0.2, 13]], 4.5, '#cbd5e1');

  // Inner Ear: 3 Semicircular Canals + 2.5-turn Spiral Cochlea + CN VIII Nerve
  g.strokeStyle = '#93c5fd'; g.fillStyle = 'rgba(56, 189, 248, 0.24)'; g.lineWidth = 6.5;
  for (const [cx0, cy0, rx0, ry0, rot0] of [[126, -54, 24, 30, -0.35], [150, -38, 22, 24, 0.4], [122, -24, 26, 16, 0.08]]) {
    g.beginPath(); g.ellipse(cx0, cy0, rx0, ry0, rot0, Math.PI * 0.9, Math.PI * 2.2); g.stroke();
  }
  // 2.5-turn Cochlea spiral
  const coX = 166, coY = 18;
  glow(g, coX, coY, 64, accent, 0.32);
  g.strokeStyle = strain > 0.5 ? '#fb7185' : accent; g.lineWidth = 8.5;
  g.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 5.0;
    const r = lerp(38, 4, i / 72);
    const px = coX + Math.cos(a) * r, py = coY + Math.sin(a) * r;
    i === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
  }
  g.stroke();
  // Vestibulocochlear Nerve (CN VIII) exiting right with action-potential pulse
  seg(g, [[188, 12], [262, -4]], 10, '#f59e0b');
  const np = (t * 2.0) % 1;
  circle(g, lerp(188, 262, np), lerp(12, -4, np), 6, '#fef08a');
  glow(g, lerp(188, 262, np), lerp(12, -4, np), 18, '#fde047', 0.65);

  g.restore();
}

// ---------- 14. Micro-Detailed Earth Globe, Chemistry Spheres, Fastback Car & Widebody Jetliner ----------
function _earthBiome(feat) {
  const c = d3Geo.geoCentroid(feat);
  if (!c || Number.isNaN(c[0])) return '#3a6e47';
  const [lon, lat] = c;
  if (lat > 68 || lat < -62) return '#dce4ed';
  if (lat > 54 && lon > 25) return '#2f5e40';
  if ((lat > 14 && lat < 34 && lon > -14 && lon < 62) || (lat > 32 && lat < 46 && lon > 48 && lon < 98) || (lat < -18 && lat > -35 && lon > 115 && lon < 146)) return '#b59862';
  if (Math.abs(lat) < 16) return '#2d6a3e';
  return '#477847';
}

/** Draw sunlit-to-night orbital Earth via offline d3-geo + world-atlas (call preloadWorldMap() first). */
export function drawOrbitalEarth(g, cx, cy, r, t, o = {}) {
  const { peelAmt = 0, startLon = -62, showMolecules = true, showO2Tag = true } = o;
  glow(g, cx, cy, r * 1.38, '#38bdf8', lerp(0.42, 0.10, clamp(peelAmt)));
  const ocean = g.createRadialGradient(cx - r * 0.32, cy - r * 0.12, r * 0.03, cx, cy, r * 1.08);
  ocean.addColorStop(0, '#3b9ce8'); ocean.addColorStop(0.35, '#0e4c92'); ocean.addColorStop(0.72, '#062658'); ocean.addColorStop(1, '#02091c');
  circle(g, cx, cy, r, ocean);

  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  const proj = d3Geo.geoOrthographic().translate([cx, cy]).scale(r).rotate([startLon + t * 14, -18, -10]).clipAngle(90);
  const path = d3Geo.geoPath(proj, g);
  if (_worldCache) {
    g.save(); g.beginPath(); path(_worldCache.land); g.strokeStyle = 'rgba(34, 211, 238, 0.35)'; g.lineWidth = 4.5; g.stroke(); g.restore();
    for (const feat of _worldCache.countries.features) {
      g.beginPath(); path(feat); g.fillStyle = _earthBiome(feat); g.fill();
      g.strokeStyle = 'rgba(10, 20, 34, 0.45)'; g.lineWidth = 0.75; g.stroke();
    }
    const rL = rng(888);
    for (const feat of _worldCache.countries.features) {
      const c = d3Geo.geoCentroid(feat); if (!c || Number.isNaN(c[0])) continue;
      const xy = proj(c);
      if (xy && xy[0] > cx + r * 0.14) {
        const darkF = clamp((xy[0] - (cx + r * 0.14)) / (r * 0.55));
        for (let k = 0; k < 4; k++) {
          const jx = xy[0] + (rL() - 0.5) * 24, jy = xy[1] + (rL() - 0.5) * 18;
          if ((jx - cx) ** 2 + (jy - cy) ** 2 < (r - 6) ** 2) circle(g, jx, jy, 1.3 + rL() * 1.4, alpha('#fbbf24', 0.35 + 0.55 * darkF));
        }
      }
    }
  }
  const rCl = rng(515);
  for (let layerIdx = 0; layerIdx < 2; layerIdx++) {
    const speed = layerIdx === 0 ? 22 : 38, count = layerIdx === 0 ? 11 : 9;
    g.strokeStyle = layerIdx === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(224,242,254,0.20)'; g.lineCap = 'round';
    for (let k = 0; k < count; k++) {
      const yOff = (-0.72 + (k / count) * 1.44) * r;
      const xStart = cx - r * 1.4 + ((k * 117 + t * speed + layerIdx * 90) % (r * 2.8)), len = 55 + rCl() * 95;
      g.lineWidth = 4 + rCl() * 6;
      g.beginPath(); g.moveTo(xStart, cy + yOff);
      g.quadraticCurveTo(xStart + len * 0.5, cy + yOff - 10 + (k % 2 ? 14 : -10), xStart + len, cy + yOff + 4); g.stroke();
    }
  }
  const term = g.createRadialGradient(cx - r * 0.42, cy - r * 0.25, r * 0.45, cx - r * 0.42, cy - r * 0.25, r * 1.28);
  term.addColorStop(0, 'rgba(0,0,0,0)'); term.addColorStop(0.5, 'rgba(2,8,24,0.16)'); term.addColorStop(1, 'rgba(1,4,14,0.88)');
  circle(g, cx, cy, r, term);
  const fresnel = g.createRadialGradient(cx, cy, r * 0.84, cx, cy, r);
  fresnel.addColorStop(0, 'rgba(56,189,248,0)'); fresnel.addColorStop(0.6, 'rgba(56,189,248,0.14)'); fresnel.addColorStop(1, 'rgba(126,232,255,0.42)');
  circle(g, cx, cy, r, fresnel);
  g.restore();

  const shellR = r + 5 + peelAmt * 98;
  ring(g, cx, cy, shellR, lerp(4, 1.8, peelAmt), alpha('#7ee8ff', clamp(0.75 - peelAmt * 0.65)));
  if (showMolecules) {
    const rM = rng(303);
    const drawDumbbell = (mx, my, ang, col, bondCol, sc = 1, trail = 0) => {
      g.save(); g.translate(mx, my); g.rotate(ang);
      if (trail > 0) { g.fillStyle = linGrad(g, -trail, 0, 0, 0, [alpha(col, 0), alpha(col, 0.55)]); g.fillRect(-trail, -3 * sc, trail, 6 * sc); }
      seg(g, [[-5.5 * sc, -1.5 * sc], [5.5 * sc, -1.5 * sc]], 1.4 * sc, bondCol);
      seg(g, [[-5.5 * sc, 1.5 * sc], [5.5 * sc, 1.5 * sc]], 1.4 * sc, bondCol);
      for (const bx of [-6 * sc, 6 * sc]) {
        const sg = g.createRadialGradient(bx - 1.4 * sc, -1.4 * sc, 0.5, bx, 0, 4.5 * sc);
        sg.addColorStop(0, '#fff'); sg.addColorStop(0.45, col); sg.addColorStop(1, shade(col, -0.45));
        circle(g, bx, 0, 4.2 * sc, sg);
      }
      g.restore();
    };
    for (let i = 0; i < 20; i++) {
      const a = rM() * Math.PI * 2, d = r + 8 + rM() * 22;
      drawDumbbell(cx + Math.cos(a) * d + Math.sin(t * 7 + i * 2.1) * 3, cy + Math.sin(a) * d + Math.cos(t * 6.3 + i * 1.7) * 3, rM() * Math.PI + t * 0.6, '#38bdf8', '#bae6fd', 0.85, 0);
    }
    if (peelAmt > 0.03) {
      for (let i = 0; i < 22; i++) {
        const a = rM() * Math.PI * 2, d = r + 14 + peelAmt * (65 + rM() * 195);
        drawDumbbell(cx + Math.cos(a) * d, cy + Math.sin(a) * d, a, '#ef4444', '#fca5a5', 0.95, 22 * peelAmt);
      }
    }
    if (showO2Tag && peelAmt > 0.12) text(g, 'O₂ STRIPPING', cx, cy - shellR - 34, { size: 30, font: FONTS.ui, weight: 900, color: '#7ee8ff', glow: 14, glowColor: '#38bdf8', alpha: clamp((peelAmt - 0.12) * 2) });
  }
}

/** 3D-shaded chemistry sphere (atom / ion) with specular highlight and element label. */
export function drawMolecularSphere(g, cx, cy, r, col, label = '', labelCol = '#fff') {
  const sg = g.createRadialGradient(cx - r * 0.32, cy - r * 0.34, r * 0.08, cx, cy, r);
  sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.35, col); sg.addColorStop(1, shade(col, -0.48));
  circle(g, cx, cy, r, sg);
  ring(g, cx, cy, r, 1.5, alpha('#ffffff', 0.25));
  if (label) text(g, label, cx, cy + 1, { size: Math.round(r * 0.95), font: FONTS.ui, weight: 900, color: labelCol });
}

/** Aerodynamic fastback sedan with alloy rims, brake calipers, headlights & wet-road taillight reflection. */
export function drawAerodynamicCar(g, x, y, s = 1, o = {}) {
  const { color = '#dc2626', lightsOn = true, smoke = 0, t = 0 } = o;
  const darkP = shade(color, -0.38), hiP = shade(color, 0.25);
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,0.62)'; g.beginPath(); g.ellipse(0, 4, 118, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = alpha(color, 0.14); g.beginPath(); g.ellipse(0, 12, 88, 7, 0, 0, Math.PI * 2); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter';
  const tg = lightsOn ? 0.52 : 0.28;
  g.fillStyle = linGrad(g, -110, -24, -225, 10, [alpha('#ef4444', tg), alpha('#ef4444', 0)]);
  g.beginPath(); g.moveTo(-108, -28); g.lineTo(-225, 8); g.lineTo(-140, 12); g.lineTo(-104, -18); g.closePath(); g.fill();
  glow(g, -112, 2, 42, '#ef4444', tg * 0.7);
  if (lightsOn) {
    g.fillStyle = linGrad(g, 110, -22, 370, 4, ['rgba(254,240,138,0.52)', 'rgba(254,240,138,0)']);
    g.beginPath(); g.moveTo(110, -26); g.lineTo(370, -56); g.lineTo(370, 14); g.lineTo(108, -14); g.closePath(); g.fill();
  }
  g.restore();
  rr(g, -104, -14, 212, 8, 3); g.fillStyle = '#090d14'; g.fill();
  g.fillStyle = linGrad(g, 0, -68, 0, -10, [hiP, color, darkP]);
  g.beginPath(); g.moveTo(-110, -14); g.quadraticCurveTo(-114, -30, -106, -38); g.lineTo(-82, -44);
  g.bezierCurveTo(-58, -68, -26, -72, 18, -70); g.bezierCurveTo(44, -68, 66, -48, 86, -44);
  g.bezierCurveTo(106, -42, 114, -32, 114, -18); g.lineTo(108, -12); g.closePath(); g.fill();
  for (const wx of [-68, 68]) { g.fillStyle = '#05070c'; g.beginPath(); g.arc(wx, -13, 25, Math.PI, 0); g.lineTo(wx + 25, -8); g.lineTo(wx - 25, -8); g.closePath(); g.fill(); }
  g.fillStyle = '#0c1526'; g.beginPath(); g.moveTo(-66, -44); g.bezierCurveTo(-48, -63, -24, -65, 14, -64); g.bezierCurveTo(36, -62, 54, -46, 62, -43); g.closePath(); g.fill();
  poly(g, [[-34, -63], [-20, -63], [-32, -44], [-46, -44]], 'rgba(186,230,253,0.22)');
  seg(g, [[-12, -64], [-10, -43]], 4.5, '#090d16'); rr(g, 38, -46, 11, 7, 3); g.fillStyle = darkP; g.fill();
  poly(g, [[96, -30], [112, -32], [111, -24], [98, -23]], lightsOn ? '#fef08a' : '#334155');
  rr(g, -112, -35, 14, 7, 2.5); g.fillStyle = '#ff3b3b'; g.fill();
  for (const wx of [-68, 68]) {
    circle(g, wx, -12, 20.5, '#09090b'); circle(g, wx, -12, 13.5, '#334155'); circle(g, wx, -12, 9.5, '#1e293b'); circle(g, wx - 4, -12, 4, '#dc2626');
    for (let sp = 0; sp < 5; sp++) { const ang = (sp / 5) * Math.PI * 2 + (lightsOn ? -t * 10 : 0); seg(g, [[wx, -12], [wx + Math.cos(ang) * 12.5, -12 + Math.sin(ang) * 12.5]], 2.6, '#cbd5e1'); }
    circle(g, wx, -12, 3.8, '#e2e8f0');
  }
  if (smoke > 0.05) {
    for (let k = 0; k < 5; k++) { const ph = (t * 1.2 + k * 0.2) % 1; circle(g, 82 + Math.sin(ph * 4 + k) * 14, -44 - ph * 86, 8 + ph * 18, alpha('#94a3b8', (1 - ph) * 0.45 * smoke)); }
  }
  g.restore();
}

/** Slender widebody 787/A350 jetliner with flickering cabin windows, nav/strobe lights & turbofan spool-down blur. */
export function drawWidebodyJetliner(g, x, y, s = 1, tilt = 0, t = 0, o = {}) {
  const { flameOut = false, powerFail = 0, rpmAngle = t * 18 } = o;
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
  poly(g, [[-18, -10], [42, -92], [72, -92], [38, -10]], '#475569');
  poly(g, [[64, -92], [82, -104], [87, -102], [72, -90]], '#64748b'); circle(g, 84, -102, 3.2, '#22c55e');
  poly(g, [[-195, -6], [-248, -96], [-208, -96], [-145, -6]], linGrad(g, -245, -96, -155, -6, ['#1e40af', '#1e3a8a']));
  poly(g, [[-216, -96], [-230, -96], [-174, -6], [-160, -6]], '#fbbf24');
  if (Math.sin(t * 14) > 0.2) { glow(g, -228, -96, 16, '#ef4444', 0.85); circle(g, -228, -96, 3, '#ff4757'); }
  g.fillStyle = linGrad(g, 0, -24, 0, 22, ['#ffffff', '#e2e8f0', '#94a3b8', '#334155']);
  g.beginPath(); g.moveTo(-215, -3); g.bezierCurveTo(-110, -24, 90, -24, 178, -15);
  g.bezierCurveTo(222, -7, 234, 4, 218, 13); g.bezierCurveTo(155, 22, -85, 19, -215, 5); g.closePath(); g.fill();
  poly(g, [[-215, -3], [-230, -1], [-230, 3], [-215, 5]], '#1e293b');
  seg(g, [[-198, 5], [186, 5]], 2.0, '#1e56a0');
  poly(g, [[178, -14], [208, -7], [204, 0], [174, -3]], '#070b14');
  poly(g, [[181, -13], [195, -9], [191, -2], [178, -4]], 'rgba(186,230,253,0.45)');
  const rW = rng(313);
  for (let wx = -155; wx <= 152; wx += 11) {
    const fl = powerFail > 0.3 ? (Math.sin(t * 38 + wx) > 0.1 ? 0.35 : 0.85) : 1.0;
    const lit = rW() > 0.28; rr(g, wx, -10, 5.2, 6.8, 1.8);
    g.fillStyle = lit ? alpha('#fef08a', 0.9 * fl) : '#1e293b'; g.fill();
  }
  poly(g, [[-22, 6], [-88, 96], [-42, 98], [52, 6]], linGrad(g, -40, 8, -50, 98, ['#f1f5f9', '#94a3b8']));
  for (const fx of [-42, -62]) { rr(g, fx, 46, 18, 5, 2.5); g.fillStyle = '#334155'; g.fill(); }
  poly(g, [[-88, 96], [-104, 82], [-97, 79], [-80, 94]], '#1e56a0');
  glow(g, -100, 82, 16, '#ef4444', 0.85); circle(g, -100, 82, 3.2, '#ff3b3b');
  rr(g, -10, 20, 66, 26, 11); g.fillStyle = linGrad(g, -10, 20, -10, 46, ['#e2e8f0', '#475569']); g.fill();
  if (!flameOut) glow(g, -22, 33, 18, '#fb923c', 0.65);
  ring(g, 54, 33, 13, 2.8, '#e2e8f0'); circle(g, 54, 33, 11, '#070b14');
  for (let gh = 0; gh < 3; gh++) {
    g.save(); g.globalAlpha *= (1 - gh * 0.35);
    for (let b = 0; b < 10; b++) { const ang = (b / 10) * Math.PI * 2 + rpmAngle - gh * 0.14; seg(g, [[54, 33], [54 + Math.cos(ang) * 10, 33 + Math.sin(ang) * 10]], 1.4, '#94a3b8'); }
    g.restore();
  }
  circle(g, 54, 33, 3.5, '#f8fafc');
  g.restore();
}
