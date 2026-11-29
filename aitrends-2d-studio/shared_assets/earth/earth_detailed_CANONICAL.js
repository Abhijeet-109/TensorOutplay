// scenes/sets/earth_detailed.js — Micro-detailed realistic d3-geo Earth Globe
import * as d3Geo from 'd3-geo';
import * as topojson from 'topojson-client';
import { E, clamp, lerp, prog, ease, mix, alpha, shade, rng, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';

// Preload offline world-atlas TopoJSON during module boot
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
} catch (err) {
  console.warn('Failed to preload world-atlas TopoJSON:', err);
}

// Biome tone classifier by geographic country centroid [lon, lat] for realistic Earth continents
function earthBiomeColor(feat) {
  const c = d3Geo.geoCentroid(feat);
  if (!c || Number.isNaN(c[0])) return '#3a6e47';
  const [lon, lat] = c;
  if (lat > 68 || lat < -62) return '#dce4ed'; // Greenland / Arctic & Antarctic ice
  if (lat > 54 && lon > 25) return '#2f5e40';   // Boreal / Siberian taiga forest
  if ((lat > 14 && lat < 34 && lon > -14 && lon < 62) || (lat > 32 && lat < 46 && lon > 48 && lon < 98) || (lat < -18 && lat > -35 && lon > 115 && lon < 146)) {
    return '#b59862'; // Sahara / Arabian / Australian deserts
  }
  if (Math.abs(lat) < 16) return '#2d6a3e';     // Equatorial rainforests
  return '#477847';                             // Temperate grasslands & woodlands
}

/**
 * Micro-detailed Earth model with real continental geography, biomes,
 * coastal shelf glow, terminator shading, night city lights, and dual cloud shells.
 */
export function drawDetailedEarth(g, cx, cy, r, t, o = {}) {
  const {
    startLon = -55,
    spinSpeed = 12,      // deg/s (0 for stopped rotation)
    stopped = false,
    showVector = false,  // Eastward supersonic momentum vector
    vectorT = 0,
    tsunamiSurge = 0,    // Inertial ocean surge factor (0..1)
  } = o;

  // Outer atmospheric blue halo / Fresnel glow
  glow(g, cx, cy, r * 1.38, '#38bdf8', 0.40);

  // Ocean Sphere: Deep Atlantic/Pacific cobalt gradient with sun specular highlight
  const ocean = radGrad(g, cx - r * 0.32, cy - r * 0.12, r * 0.03, r * 1.08, [
    '#3b9ce8', '#0e4c92', '#062658', '#02091c'
  ]);
  circle(g, cx, cy, r, ocean);

  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();

  // Rotation: If stopped, freeze rotation at startLon
  const effectiveLon = stopped ? startLon : (startLon + t * spinSpeed);
  const proj = d3Geo.geoOrthographic().translate([cx, cy]).scale(r).rotate([effectiveLon, -18, -10]).clipAngle(90);
  const path = d3Geo.geoPath(proj, g);

  if (_earthData) {
    // 1. Coastal shallow turquoise shelf glow around all landmasses
    g.save();
    g.beginPath(); path(_earthData.land);
    g.strokeStyle = 'rgba(34, 211, 238, 0.40)'; g.lineWidth = 4.5; g.stroke();
    g.restore();

    // 2. Individual countries shaded by realistic biomes + crisp subtle borders
    for (const feat of _earthData.countries.features) {
      g.beginPath(); path(feat);
      g.fillStyle = earthBiomeColor(feat); g.fill();
      g.strokeStyle = 'rgba(10, 20, 34, 0.45)'; g.lineWidth = 0.75; g.stroke();
    }

    // 3. Real Night-Side Golden City Lights over dark-hemisphere landmasses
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

  // 4. Dual Cloud Shells drifting across continents
  const rCl = rng(515);
  for (let layerIdx = 0; layerIdx < 2; layerIdx++) {
    const speed = layerIdx === 0 ? (stopped ? 10 : 24) : (stopped ? 18 : 40);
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

  // 5. Sun-to-Night Terminator Shadow (daylit left side -> dark shadow right)
  const term = radGrad(g, cx - r * 0.42, cy - r * 0.25, r * 0.45, r * 1.28, [
    'rgba(0,0,0,0)', 'rgba(2,8,24,0.16)', 'rgba(1,4,14,0.88)'
  ]);
  circle(g, cx, cy, r, term);

  // 6. Atmospheric Fresnel rim scatter
  const fresnel = radGrad(g, cx, cy, r * 0.84, r, [
    'rgba(56,189,248,0)', 'rgba(56,189,248,0.14)', 'rgba(126,232,255,0.42)'
  ]);
  circle(g, cx, cy, r, fresnel);

  // 7. Inertial Tsunami Bulge overlay when Earth halts (s006)
  if (tsunamiSurge > 0) {
    const surgeAlpha = clamp(tsunamiSurge);
    // Ocean water piling up toward poles and sweeping across continents
    g.strokeStyle = alpha('#38bdf8', surgeAlpha * 0.75);
    g.lineWidth = 14 * surgeAlpha;
    g.beginPath();
    g.arc(cx, cy, r - 8, -Math.PI * 0.35, Math.PI * 0.35);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, r - 8, Math.PI * 0.65, Math.PI * 1.35);
    g.stroke();

    // Shockwave pulse ripples radiating outward
    for (let i = 0; i < 3; i++) {
      const pulseR = r * (0.65 + 0.35 * ((t * 0.8 + i * 0.33) % 1));
      const pAlpha = (1 - ((t * 0.8 + i * 0.33) % 1)) * surgeAlpha * 0.45;
      g.strokeStyle = alpha('#7ee8ff', pAlpha);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(cx, cy, pulseR, 0, Math.PI * 2);
      g.stroke();
    }
  }

  g.restore();

  // Outer atmosphere thin rim ring
  ring(g, cx, cy, r + 4, 2.5, 'rgba(126, 232, 255, 0.7)');

  // 8. Supersonic Eastward Momentum Vector (s003)
  if (showVector) {
    const vProg = clamp(vectorT > 0 ? vectorT : 1);
    const arrowLen = 380 * vProg;
    const arrowY = cy;
    const arrowStart = cx;
    const arrowEnd = cx + arrowLen;

    // Glowing red vector trajectory
    glow(g, cx + arrowLen / 2, arrowY, 40, '#ef4444', 0.5);
    g.strokeStyle = '#ef4444';
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(arrowStart, arrowY);
    g.lineTo(arrowEnd, arrowY);
    g.stroke();

    // Sharp aerodynamic arrowhead
    g.fillStyle = '#ef4444';
    g.beginPath();
    g.moveTo(arrowEnd + 16, arrowY);
    g.lineTo(arrowEnd - 24, arrowY - 20);
    g.lineTo(arrowEnd - 16, arrowY);
    g.lineTo(arrowEnd - 24, arrowY + 20);
    g.closePath();
    g.fill();

    // Dark backing chip with red outline for label
    const chipX = cx + 220, chipY = arrowY - 65, chipW = 300, chipH = 50;
    rr(g, chipX - chipW / 2, chipY - chipH / 2, chipW, chipH, 10);
    g.fillStyle = 'rgba(15, 23, 42, 0.94)';
    g.fill();
    g.strokeStyle = '#ef4444';
    g.lineWidth = 2.5;
    g.stroke();

    text(g, '1,040 MPH (MACH 1.35)', chipX, chipY + 6, {
      size: 22, weight: 800, color: '#ffffff', align: 'center', font: FONTS.ui
    });
  }
}
