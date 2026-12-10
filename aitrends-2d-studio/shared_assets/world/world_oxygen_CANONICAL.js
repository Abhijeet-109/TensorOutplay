// shared_assets/world/world_oxygen_CANONICAL.js — promoted from projects/lost-oxygen-5s/scenes/sets/world_oxygen.js
// REUSE: drawSkyState, drawMicroCityscape, drawSuspensionBridge, drawCar, drawClockChip.
// DO NOT use the drawDetailedEarth inside this file. The ONLY Earth is /shared_assets/earth/earth_detailed_CANONICAL.js
// scenes/sets/world_oxygen.js — Realistic d3-geo Earth, Daytime-to-Black Sky, Micro-Detail Skyscrapers, Bridge, Cars & Aircraft
import * as d3Geo from 'd3-geo';
import * as topojson from 'topojson-client';
import { E, clamp, lerp, prog, ease, mix, alpha, shade, rng, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { stars, clouds, sun, godRays, lensStreak, fog } from '/engine/fx2d.js';

// Preload offline world-atlas TopoJSON during player module boot (deterministic, zero network needed)
let _earthData = null;
try {
  const res = await fetch('/node_modules/world-atlas/countries-110m.json');
  if (res.ok) {
    const topo = await res.json();
    _earthData = {
      land: topojson.feature(topo, topo.objects.land),
      countries: topojson.feature(topo, topo.objects.countries),
    };
  }
} catch {}

export function drawClockChip(g, lt, o = {}) {
  const { sec = '00:01', label = 'ELAPSED TIME', color = '#ff5c5c', y = 215 } = o;
  const x = E.W / 2;
  rr(g, x - 215, y - 42, 430, 84, 22);
  g.fillStyle = 'rgba(8, 12, 22, 0.88)'; g.fill();
  g.strokeStyle = alpha(color, 0.58); g.lineWidth = 2.5; g.stroke();
  const pulse = 0.55 + 0.45 * Math.sin(lt * 8);
  circle(g, x - 170, y, 8, alpha(color, pulse));
  text(g, label, x - 146, y + 2, { size: 22, font: FONTS.ui, weight: 900, color: '#cbd5e1', align: 'left', spacing: 2 });
  text(g, sec, x + 178, y + 2, { size: 42, font: FONTS.title, weight: 700, color, align: 'right', glow: 16, glowColor: alpha(color, 0.5) });
}

export function drawSkyState(g, t, o = {}) {
  const { blackness = 0, gy = E.H * 0.76, sunX = 820, sunY = 390 } = o;
  const W = E.W, H = E.H, b = clamp(blackness);

  const skyGrad = linGrad(g, 0, 0, 0, gy, [
    mix('#1d6fd6', '#02040a', b),
    mix('#479ef0', '#040610', b),
    mix('#88ccf7', '#080a16', b),
    mix('#d4ecff', '#0d101c', b)
  ]);
  g.fillStyle = skyGrad;
  g.fillRect(-W, -H, W * 3, H * 3);

  if (b > 0.08) {
    g.save(); g.globalAlpha *= clamp((b - 0.08) / 0.65);
    stars(g, t, { seed: 42, count: 220, area: [0, 0, W, gy], color: '#f8fafc' });
    g.restore();
  }

  if (b < 0.95) {
    g.save(); g.globalAlpha *= (1 - b);
    clouds(g, { seed: 12, count: 6, y: 260, h: 300, color: '#ffffff', a: 0.42 });
    for (let i = 0; i < 4; i++) {
      const cx = (180 + i * 260 + t * (12 + i * 3)) % (W + 260) - 130;
      const cy = 345 + i * 95;
      for (const [dx, dy, rad] of [[-46, 12, 34], [0, -6, 48], [50, 14, 32], [-18, 18, 36], [26, 18, 34]]) {
        circle(g, cx + dx, cy + dy, rad, 'rgba(255,255,255,0.68)');
      }
    }
    g.restore();
  }

  if (b < 0.5) {
    godRays(g, sunX, sunY, { count: 7, color: '#fff3c4', a: 0.14 * (1 - b * 2), len: 1200 });
    sun(g, sunX, sunY, 54, '#fff8e1', '#ffd078', 4.5);
  } else {
    glow(g, sunX, sunY, 260, '#e0f2fe', 0.25);
    glow(g, sunX, sunY, 95, '#ffffff', 0.85);
    circle(g, sunX, sunY, 44, '#ffffff');
    lensStreak(g, sunX, sunY, W * 0.95, '#ffffff', 0.55, 3);
    lensStreak(g, sunX, sunY, W * 0.55, '#a855f7', 0.22, 6);
  }
}

export function drawMicroCityscape(g, t, o = {}) {
  const { gy = E.H * 0.76, blackness = 0, crackAmt = 0, collapseAmt = 0, dustSeed = 19 } = o;
  const towers = [
    { x: 24,  w: 156, h: 740, winCol: '#fde68a', spire: true, seed: 1 },
    { x: 196, w: 190, h: 980, winCol: '#bae6fd', crane: true, seed: 2 },
    { x: 402, w: 175, h: 830, winCol: '#fef08a', seed: 3 },
    { x: 594, w: 210, h: 1040, winCol: '#e0f2fe', spire: true, seed: 4 },
    { x: 822, w: 164, h: 790, winCol: '#fed7aa', seed: 5 },
    { x: 998, w: 110, h: 610, winCol: '#bae6fd', seed: 6 },
  ];

  const facadeBase = mix('#5e738f', '#151c2c', blackness);
  const sideShadow = mix('#3c4f69', '#0c101b', blackness);
  const edgeHi = mix('#9ab4d4', '#cbd5e1', blackness * 0.65);
  const rC = rng(dustSeed);

  for (const tw of towers) {
    const colP = clamp((collapseAmt - (tw.seed % 3) * 0.08) / 0.85);
    const drop = collapseAmt > 0 ? ease.power2In(colP) * tw.h * 0.72 : 0;
    const by = gy - tw.h + drop;
    const hLeft = Math.max(24, gy - by);
    const tilt = collapseAmt > 0.15 ? (tw.seed % 2 === 0 ? 1 : -1) * colP * 0.055 : 0;

    g.save();
    if (tilt) {
      g.translate(tw.x + tw.w / 2, gy); g.rotate(tilt); g.translate(-(tw.x + tw.w / 2), -gy);
    }

    if (collapseAmt > 0.08) {
      g.fillStyle = facadeBase;
      g.beginPath(); g.moveTo(tw.x, gy); g.lineTo(tw.x, by + 28);
      for (let s = 1; s <= 5; s++) {
        g.lineTo(tw.x + (tw.w * s) / 5, by + ((s + tw.seed) % 2 === 0 ? -18 : 34) * clamp(colP * 2));
      }
      g.lineTo(tw.x + tw.w, gy); g.closePath(); g.fill();
      for (let rb = 0; rb < 4; rb++) {
        const rx = tw.x + 22 + rb * ((tw.w - 44) / 3);
        seg(g, [[rx, by + 18], [rx + (rb % 2 ? 9 : -9), by - 26 - (rb % 3) * 14]], 3.5, '#94a3b8');
      }
    } else {
      g.fillStyle = facadeBase; g.fillRect(tw.x, by, tw.w, hLeft);
    }

    g.fillStyle = sideShadow; g.fillRect(tw.x + tw.w - 28, by + 24, 28, Math.max(0, hLeft - 24));
    g.fillStyle = alpha(edgeHi, 0.52); g.fillRect(tw.x, by + 24, 4, Math.max(0, hLeft - 24));

    if (collapseAmt < 0.08) {
      g.fillStyle = sideShadow; g.fillRect(tw.x + 22, by - 36, tw.w - 44, 36);
      if (tw.spire) {
        seg(g, [[tw.x + tw.w * 0.5, by - 36], [tw.x + tw.w * 0.5, by - 125]], 4, edgeHi);
        circle(g, tw.x + tw.w * 0.5, by - 125, 5, blackness > 0.5 ? '#ef4444' : '#ffffff');
      }
      if (tw.crane) {
        seg(g, [[tw.x + 40, by - 36], [tw.x + 40, by - 110], [tw.x + 170, by - 110]], 4, '#f59e0b');
        seg(g, [[tw.x + 40, by - 110], [tw.x - 10, by - 96]], 2.5, '#cbd5e1');
      }
    }

    const cols = Math.floor((tw.w - 44) / 28);
    for (let wy = by + 38; wy < gy - 32; wy += 34) {
      g.fillStyle = alpha('#070b14', 0.35); g.fillRect(tw.x + 8, wy - 6, tw.w - 38, 3);
      for (let c = 0; c < cols; c++) {
        const wx = tw.x + 16 + c * 28;
        const lit = ((c * 13 + Math.round(wy) * 7 + tw.seed * 5) % 7) > 1;
        g.fillStyle = lit ? alpha(tw.winCol, blackness > 0.5 ? 0.54 : 0.42) : alpha('#0a1120', 0.72);
        g.fillRect(wx, wy, 18, 22);
      }
    }

    if (crackAmt > 0) {
      g.strokeStyle = alpha('#ff6b4a', clamp(crackAmt) * 0.9); g.lineWidth = 3.2;
      for (let k = 0; k < 4; k++) {
        const sx = tw.x + 20 + rC() * (tw.w - 50), sy = by + 20 + rC() * Math.max(40, hLeft * 0.65);
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rC() - 0.5) * 42, sy + 55); g.lineTo(sx + (rC() - 0.5) * 52, sy + 120); g.stroke();
      }
    }
    g.restore();

    if (collapseAmt > 0.08) {
      for (let p = 0; p < 12; p++) {
        const rx = tw.x + rC() * tw.w, ry = by - 25 + rC() * 140 + colP * 90, sz = 4 + rC() * 7;
        poly(g, [[rx, ry], [rx + sz, ry + sz * 0.4], [rx + sz * 0.3, ry + sz * 1.1]], alpha('#94a3b8', 0.65));
      }
    }
  }
  if (collapseAmt > 0.08) fog(g, gy - 150, 210, '#cbd5e1', clamp(0.18 + collapseAmt * 0.44));
}

// Biome tone classifier by geographic country centroid [lon, lat] for realistic Earth continents
function earthBiomeColor(feat) {
  const c = d3Geo.geoCentroid(feat);
  if (!c || Number.isNaN(c[0])) return '#3a6e47';
  const [lon, lat] = c;
  if (lat > 68 || lat < -62) return '#dce4ed'; // Greenland / Arctic Islands & Antarctica ice
  if (lat > 54 && lon > 25) return '#2f5e40';   // Boreal Russian / Siberian taiga forest
  if ((lat > 14 && lat < 34 && lon > -14 && lon < 62) || (lat > 32 && lat < 46 && lon > 48 && lon < 98) || (lat < -18 && lat > -35 && lon > 115 && lon < 146)) {
    return '#b59862';
  }
  if (Math.abs(lat) < 16) return '#2d6a3e';
  return '#477847';
}

// TRUE Realistic Orthographic Earth Globe powered by offline d3-geo + world-atlas (zero football blobs!)
export function drawDetailedEarth(g, cx, cy, r, t, o = {}) {
  const { peelAmt = 0, showO2Tag = true, startLon = -62 } = o;

  // Soft outer Fresnel atmosphere glow fading as oxygen peels
  glow(g, cx, cy, r * 1.38, '#38bdf8', lerp(0.42, 0.10, clamp(peelAmt)));

  // Ocean Sphere: Deep Atlantic/Indian cobalt with sun specular glare from top-left daylight hemisphere
  const ocean = radGrad(g, cx - r * 0.32, cy - r * 0.12, r * 0.03, r * 1.08, [
    '#3b9ce8', '#0e4c92', '#062658', '#02091c'
  ]);
  circle(g, cx, cy, r, ocean);

  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();

  // Real Geographic Continents projected cleanly onto sphere via d3Geo.geoOrthographic()
  const lon = startLon + t * 14;
  const proj = d3Geo.geoOrthographic().translate([cx, cy]).scale(r).rotate([lon, -18, -10]).clipAngle(90);
  const path = d3Geo.geoPath(proj, g);

  if (_earthData) {
    // 1. Coastal shallow turquoise shelf glow around all landmasses
    g.save();
    g.beginPath(); path(_earthData.land);
    g.strokeStyle = 'rgba(34, 211, 238, 0.35)'; g.lineWidth = 4.5; g.stroke();
    g.restore();

    // 2. Individual countries shaded by realistic geographic biomes + fine dark natural borderlines
    for (const feat of _earthData.countries.features) {
      g.beginPath(); path(feat);
      g.fillStyle = earthBiomeColor(feat); g.fill();
      g.strokeStyle = 'rgba(10, 20, 34, 0.45)'; g.lineWidth = 0.75; g.stroke();
    }

    // 3. Real Night-Side Golden City Lights strictly over visible dark-hemisphere landmasses (right side x > cx + r*0.18!)
    const rL = rng(888);
    for (const feat of _earthData.countries.features) {
      const c = d3Geo.geoCentroid(feat);
      if (!c || Number.isNaN(c[0])) continue;
      const xy = proj(c);
      if (xy && xy[0] > cx + r * 0.14) {
        const darkFactor = clamp((xy[0] - (cx + r * 0.14)) / (r * 0.55));
        for (let k = 0; k < 4; k++) {
          const jx = xy[0] + (rL() - 0.5) * 24, jy = xy[1] + (rL() - 0.5) * 18;
          if ((jx - cx) ** 2 + (jy - cy) ** 2 < (r - 6) ** 2) {
            circle(g, jx, jy, 1.3 + rL() * 1.4, alpha('#fbbf24', 0.35 + 0.55 * darkFactor));
          }
        }
      }
    }
  }

  // 4. Dual Cloud Shells at different orbital drift speeds (translucent curly wisps, subtle so continents shine!)
  const rCl = rng(515);
  for (let layerIdx = 0; layerIdx < 2; layerIdx++) {
    const speed = layerIdx === 0 ? 22 : 38;
    const count = layerIdx === 0 ? 11 : 9;
    g.strokeStyle = layerIdx === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(224,242,254,0.20)';
    g.lineCap = 'round';
    for (let k = 0; k < count; k++) {
      const yOff = (-0.72 + (k / count) * 1.44) * r;
      const xStart = cx - r * 1.4 + ((k * 117 + t * speed + layerIdx * 90) % (r * 2.8));
      const len = 55 + rCl() * 95;
      g.lineWidth = 4 + rCl() * 6;
      g.beginPath(); g.moveTo(xStart, cy + yOff);
      g.quadraticCurveTo(xStart + len * 0.5, cy + yOff - 10 + (k % 2 ? 14 : -10), xStart + len, cy + yOff + 4);
      g.stroke();
    }
  }

  // 5. Realistic Sun-to-Night Terminator Shadow Shading (left bright sunlit side -> subtle deep shadow right side)
  const term = radGrad(g, cx - r * 0.42, cy - r * 0.25, r * 0.45, r * 1.28, [
    'rgba(0,0,0,0)', 'rgba(2,8,24,0.16)', 'rgba(1,4,14,0.88)'
  ]);
  circle(g, cx, cy, r, term);

  // Subtle thin inner blue atmospheric Fresnel scatter near edge
  const fresnel = radGrad(g, cx, cy, r * 0.84, r, [
    'rgba(56,189,248,0)', 'rgba(56,189,248,0.14)', 'rgba(126,232,255,0.42)'
  ]);
  circle(g, cx, cy, r, fresnel);
  g.restore();

  // Thin atmospheric oxygen shell + realistic O2 (red escaping) vs N2 (blue staying) dumbbell molecules
  const shellR = r + 5 + peelAmt * 98;
  ring(g, cx, cy, shellR, lerp(4, 1.8, peelAmt), alpha('#7ee8ff', clamp(0.75 - peelAmt * 0.65)));
  const rM = rng(303);
  const drawDumbbell = (mx, my, ang, col, bondCol, scale = 1, trail = 0) => {
    g.save(); g.translate(mx, my); g.rotate(ang);
    if (trail > 0) {
      g.fillStyle = linGrad(g, -trail, 0, 0, 0, [alpha(col, 0), alpha(col, 0.55)]);
      g.fillRect(-trail, -3 * scale, trail, 6 * scale);
    }
    seg(g, [[-5.5 * scale, -1.5 * scale], [5.5 * scale, -1.5 * scale]], 1.4 * scale, bondCol);
    seg(g, [[-5.5 * scale, 1.5 * scale], [5.5 * scale, 1.5 * scale]], 1.4 * scale, bondCol);
    for (const bx of [-6 * scale, 6 * scale]) {
      circle(g, bx, 0, 4.2 * scale, radGrad(g, bx - 1.4 * scale, -1.4 * scale, 0.5, 4.5 * scale, ['#ffffff', col, shade(col, -0.45)]));
    }
    g.restore();
  };
  // Nitrogen N2 molecules (~78%) jittering gently inside atmospheric boundary (staying put!)
  for (let i = 0; i < 20; i++) {
    const baseAng = rM() * Math.PI * 2, dist = r + 8 + rM() * 22;
    const jx = Math.sin(t * 7 + i * 2.1) * 3, jy = Math.cos(t * 6.3 + i * 1.7) * 3;
    drawDumbbell(cx + Math.cos(baseAng) * dist + jx, cy + Math.sin(baseAng) * dist + jy, rM() * Math.PI + t * 0.6, '#38bdf8', '#bae6fd', 0.85, 0);
  }
  // Oxygen O2 molecules (crimson dumbbells) accelerating radially outward into space with trails!
  if (peelAmt > 0.03) {
    for (let i = 0; i < 22; i++) {
      const ang = rM() * Math.PI * 2, dist = r + 14 + peelAmt * (65 + rM() * 195);
      const mx = cx + Math.cos(ang) * dist, my = cy + Math.sin(ang) * dist;
      drawDumbbell(mx, my, ang, '#ef4444', '#fca5a5', 0.95, 22 * peelAmt);
    }
  }
  if (showO2Tag && peelAmt > 0.12) {
    text(g, 'O₂ STRIPPING', cx, cy - shellR - 34, { size: 30, font: FONTS.ui, weight: 900, color: '#7ee8ff', glow: 14, glowColor: '#38bdf8', alpha: clamp((peelAmt - 0.12) * 2) });
  }
}

export function drawSuspensionBridge(g, t, o = {}) {
  const { gy = 1480, collapse = 0 } = o;
  const W = E.W, deckY = gy - 230;
  g.fillStyle = linGrad(g, 0, gy - 40, 0, E.H, ['#0c172a', '#040812']);
  g.fillRect(0, gy - 40, W, E.H - gy + 40);

  const rB = rng(512);
  for (const tx of [260, 820]) {
    const drop = collapse * 250, topY = deckY - 310 + drop;
    g.fillStyle = mix('#64748b', '#94a3b8', collapse * 0.4);
    g.beginPath(); g.moveTo(tx - 26, gy); g.lineTo(tx - 24, topY + 14); g.lineTo(tx, topY - 8); g.lineTo(tx + 24, topY + 12); g.lineTo(tx + 26, gy); g.closePath(); g.fill();
    g.fillStyle = '#0f172a'; g.fillRect(tx - 10, topY + 38, 20, 95); g.fillRect(tx - 10, deckY + 24, 20, 120);
    if (collapse > 0.08) {
      for (let i = 0; i < 14; i++) {
        const px = tx + (rB() - 0.5) * 84 * (1 + collapse), py = topY + rB() * 240, sz = 4 + rB() * 7;
        poly(g, [[px, py], [px + sz, py + 3], [px + 2, py + sz]], alpha('#cbd5e1', 0.65));
      }
    }
  }

  g.strokeStyle = collapse > 0.35 ? '#fb7185' : '#94a3b8'; g.lineWidth = 5;
  const sag = collapse * 180;
  g.beginPath(); g.moveTo(0, deckY - 120); g.quadraticCurveTo(130, deckY - 40 + sag, 260, deckY - 295 + collapse * 250); g.stroke();
  g.beginPath(); g.moveTo(260, deckY - 295 + collapse * 250);
  if (collapse < 0.35) {
    g.quadraticCurveTo(540, deckY - 20 + sag, 820, deckY - 295 + collapse * 250);
  } else {
    g.quadraticCurveTo(380, deckY + 80 + sag, 420, deckY + 210);
    g.moveTo(820, deckY - 295 + collapse * 250);
    g.quadraticCurveTo(680, deckY + 90 + sag, 650, deckY + 230);
  }
  g.stroke();

  for (let i = 0; i < 11; i++) {
    const sx = i * 100, midDist = 1 - Math.abs(i - 5) / 5.5;
    const dropY = collapse * collapse * (160 + midDist * 280), tilt = (i < 5 ? 1 : -1) * collapse * midDist * 0.45;
    if (collapse < 0.45 && i > 2 && i < 8) seg(g, [[sx + 48, deckY - 180 + sag * 0.5], [sx + 48, deckY + dropY]], 2, 'rgba(148,163,184,0.55)');
    g.save(); g.translate(sx + 48, deckY + dropY); g.rotate(tilt);
    g.fillStyle = '#475569'; g.fillRect(-48, -12, 94, 24);
    g.fillStyle = '#e2e8f0'; g.fillRect(-46, -15, 90, 4);
    g.restore();
  }
}

// Sleek Micro-Detailed Sports Sedan / Coupe (curves matching cars.jpg ref, 5-spoke alloys, brake rotors, door seams, road-reflected taillights!)
export function drawCar(g, x, y, s = 1, o = {}) {
  const { color = '#dc2626', lightsOn = true, smoke = 0, speed = 0, t = 0 } = o;
  const darkPaint = shade(color, -0.38), hiPaint = shade(color, 0.25);

  g.save(); g.translate(x, y); g.scale(s, s);
  // Crisp contact shadow + subtle wet-asphalt reflection underneath tires & chassis
  g.fillStyle = 'rgba(0,0,0,0.62)'; g.beginPath(); g.ellipse(0, 4, 118, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = alpha(color, 0.14); g.beginPath(); g.ellipse(0, 12, 88, 7, 0, 0, Math.PI * 2); g.fill();

  // Rear Crimson Taillight Reflection Cone focused onto asphalt road behind car!
  g.save(); g.globalCompositeOperation = 'lighter';
  const tailGlow = lightsOn ? 0.52 : 0.28; // brake tail glow remains dimly visible on road as car stalls!
  g.fillStyle = linGrad(g, -110, -24, -225, 10, [alpha('#ef4444', tailGlow), alpha('#ef4444', 0)]);
  g.beginPath(); g.moveTo(-108, -28); g.lineTo(-225, 8); g.lineTo(-140, 12); g.lineTo(-104, -18); g.closePath(); g.fill();
  glow(g, -112, 2, 42, '#ef4444', tailGlow * 0.7);
  if (lightsOn) {
    g.fillStyle = linGrad(g, 110, -22, 370, 4, ['rgba(254,240,138,0.52)', 'rgba(254,240,138,0)']);
    g.beginPath(); g.moveTo(110, -26); g.lineTo(370, -56); g.lineTo(370, 14); g.lineTo(108, -14); g.closePath(); g.fill();
  }
  g.restore();

  // Undercarriage rocker sill shadow
  rr(g, -104, -14, 212, 8, 3); g.fillStyle = '#090d14'; g.fill();

  // Smooth aerodynamic fastback sedan body (bezier roof, recessed front hood, curved rear haunch)
  g.fillStyle = linGrad(g, 0, -68, 0, -10, [hiPaint, color, darkPaint]);
  g.beginPath();
  g.moveTo(-110, -14);
  g.quadraticCurveTo(-114, -30, -106, -38);
  g.lineTo(-82, -44);
  g.bezierCurveTo(-58, -68, -26, -72, 18, -70); // swept fastback C->A pillar roof
  g.bezierCurveTo(44, -68, 66, -48, 86, -44);
  g.bezierCurveTo(106, -42, 114, -32, 114, -18);
  g.lineTo(108, -12);
  g.closePath();
  g.fill();

  // Subtle rim highlight along hood & roof ridge
  g.strokeStyle = alpha('#ffffff', 0.28); g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(-82, -43); g.bezierCurveTo(-56, -66, -24, -70, 18, -68); g.quadraticCurveTo(56, -46, 104, -36); g.stroke();

  // Recessed Wheel Arches (dark fender openings framing wheels cleanly)
  for (const wx of [-68, 68]) {
    g.fillStyle = '#05070c';
    g.beginPath(); g.arc(wx, -13, 25, Math.PI, 0); g.lineTo(wx + 25, -8); g.lineTo(wx - 25, -8); g.closePath(); g.fill();
  }

  // Curved Side Cabin Glass Windows + B-pillar + diagonal specular glare + Side Mirror
  g.fillStyle = '#0c1526';
  g.beginPath();
  g.moveTo(-66, -44);
  g.bezierCurveTo(-48, -63, -24, -65, 14, -64);
  g.bezierCurveTo(36, -62, 54, -46, 62, -43);
  g.closePath(); g.fill();
  // Window glare reflection streak + B-pillar divider + aerodynamic side mirror
  poly(g, [[-34, -63], [-20, -63], [-32, -44], [-46, -44]], 'rgba(186,230,253,0.22)');
  seg(g, [[-12, -64], [-10, -43]], 4.5, '#090d16');
  rr(g, 38, -46, 11, 7, 3); g.fillStyle = darkPaint; g.fill();

  // Body Door Panel Shut Line, Side Skirt Crease & Chrome Door Handle
  g.strokeStyle = alpha('#050810', 0.45); g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-12, -42); g.lineTo(-10, -16); g.stroke();
  seg(g, [[-44, -26], [38, -26]], 1.4, alpha('#050810', 0.35));
  rr(g, -28, -38, 11, 3.2, 1.5); g.fillStyle = '#cbd5e1'; g.fill();

  // Crisp LED Headlight Housing & Tail Brake Light Assembly
  poly(g, [[96, -30], [112, -32], [111, -24], [98, -23]], lightsOn ? '#fef08a' : '#334155');
  rr(g, -112, -35, 14, 7, 2.5); g.fillStyle = '#ff3b3b'; g.fill();
  rr(g, 108, -22, 6, 7, 2); g.fillStyle = '#1e293b'; g.fill(); // front grille intake

  // Multi-Spoke Alloy Wheels + Inner Brake Caliper & Rotor
  for (const wx of [-68, 68]) {
    circle(g, wx, -12, 20.5, '#09090b'); // rubber tire
    ring(g, wx, -12, 19.5, 1.5, '#1f2937');
    circle(g, wx, -12, 13.5, '#334155'); // alloy barrel
    circle(g, wx, -12, 9.5, '#1e293b');
    // Crimson brake caliper
    circle(g, wx - 4, -12, 4, '#dc2626');
    for (let sp = 0; sp < 5; sp++) {
      const ang = (sp / 5) * Math.PI * 2 + (lightsOn ? -t * 10 : 0);
      seg(g, [[wx, -12], [wx + Math.cos(ang) * 12.5, -12 + Math.sin(ang) * 12.5]], 2.6, '#cbd5e1');
    }
    circle(g, wx, -12, 3.8, '#e2e8f0');
  }

  if (smoke > 0.05) {
    for (let k = 0; k < 5; k++) {
      const ph = ((t * 1.2 + k * 0.2) % 1);
      circle(g, 82 + Math.sin(ph * 4 + k) * 14, -44 - ph * 86, 8 + ph * 18, alpha('#94a3b8', (1 - ph) * 0.45 * smoke));
    }
  }
  g.restore();
}
