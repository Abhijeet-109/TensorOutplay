// shared_assets/moon/moon_detailed.js — Micro-detailed deterministic 2D Canvas Moon
import { clamp, lerp, ease, alpha, rng, glow as drawGlow, circle, ring, radGrad, linGrad } from '/engine/core.js';

// Precompute organic Lunar Maria coastlines in normalized unit-disk coords [-1, 1]
function makeMarePoly(cx, cy, rx, ry, rot, ptsCount, seed) {
  const rand = rng(seed);
  const pts = [];
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  for (let i = 0; i < ptsCount; i++) {
    const a = (i / ptsCount) * Math.PI * 2;
    const wobble =
      1 +
      0.16 * Math.sin(a * 2 + p1) +
      0.11 * Math.cos(a * 3 + p2) +
      0.07 * Math.sin(a * 5 + p3) +
      (rand() - 0.5) * 0.08;
    const lx = Math.cos(a) * rx * wobble;
    const ly = Math.sin(a) * ry * wobble;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    pts.push([cx + lx * cosR - ly * sinR, cy + lx * sinR + ly * cosR]);
  }
  return pts;
}

const _maria = [
  // Oceanus Procellarum (vast western basalt sea)
  { name: 'Procellarum', cx: -0.37, cy: -0.04, pts: makeMarePoly(-0.37, -0.04, 0.34, 0.44, -0.22, 24, 101), tone: '#4d5463', depth: 0.72 },
  // Mare Imbrium (north-west circular basin)
  { name: 'Imbrium', cx: -0.16, cy: -0.34, pts: makeMarePoly(-0.16, -0.34, 0.25, 0.22, 0.18, 22, 202), tone: '#464d5c', depth: 0.78 },
  // Mare Serenitatis (north-central)
  { name: 'Serenitatis', cx: 0.16, cy: -0.27, pts: makeMarePoly(0.16, -0.27, 0.17, 0.16, -0.15, 18, 303), tone: '#4a5160', depth: 0.75 },
  // Mare Tranquillitatis (central-east)
  { name: 'Tranquillitatis', cx: 0.27, cy: -0.04, pts: makeMarePoly(0.27, -0.04, 0.18, 0.15, 0.32, 18, 404), tone: '#434a58', depth: 0.80 },
  // Mare Fecunditatis
  { name: 'Fecunditatis', cx: 0.45, cy: 0.10, pts: makeMarePoly(0.45, 0.10, 0.13, 0.16, -0.25, 16, 505), tone: '#4b5261', depth: 0.70 },
  // Mare Crisium (isolated oval in northeast)
  { name: 'Crisium', cx: 0.56, cy: -0.25, pts: makeMarePoly(0.56, -0.25, 0.095, 0.078, 0.12, 14, 606), tone: '#3f4654', depth: 0.85 },
  // Mare Nectaris
  { name: 'Nectaris', cx: 0.30, cy: 0.24, pts: makeMarePoly(0.30, 0.24, 0.11, 0.10, 0.1, 14, 707), tone: '#49505f', depth: 0.72 },
  // Mare Nubium
  { name: 'Nubium', cx: -0.16, cy: 0.29, pts: makeMarePoly(-0.16, 0.29, 0.18, 0.14, -0.28, 16, 808), tone: '#505766', depth: 0.65 },
  // Mare Humorum
  { name: 'Humorum', cx: -0.44, cy: 0.28, pts: makeMarePoly(-0.44, 0.28, 0.11, 0.10, 0.25, 14, 909), tone: '#474e5d', depth: 0.74 },
  // Mare Frigoris (northern strip)
  { name: 'Frigoris', cx: -0.02, cy: -0.63, pts: makeMarePoly(-0.02, -0.63, 0.34, 0.065, -0.05, 18, 1010), tone: '#525968', depth: 0.62 },
];

// Precompute 38 multi-scale craters (hero craters + 32 seeded craters)
const _craters = (() => {
  const rand = rng(7331);
  const list = [
    // Tycho — iconic southern crater with dramatic bright radial ejecta rays
    { x: -0.14, y: 0.56, r: 0.088, rays: 15, rayLen: 0.88, hero: true, peak: true, seed: 11 },
    // Copernicus — bright central-west crater with ejecta rays
    { x: -0.27, y: -0.05, r: 0.076, rays: 11, rayLen: 0.48, hero: true, peak: true, seed: 22 },
    // Kepler — smaller bright ray crater
    { x: -0.50, y: -0.03, r: 0.048, rays: 8, rayLen: 0.34, hero: true, peak: false, seed: 33 },
    // Aristarchus — brightest spot on the lunar near side
    { x: -0.58, y: -0.27, r: 0.044, rays: 6, rayLen: 0.22, hero: true, bright: true, seed: 44 },
    // Plato — dark-floored northern crater
    { x: -0.10, y: -0.58, r: 0.062, rays: 0, rayLen: 0, darkFloor: true, seed: 55 },
    // Clavius — large southern highland basin
    { x: -0.18, y: 0.72, r: 0.095, rays: 0, rayLen: 0, peak: false, seed: 66 },
  ];

  // Generate 32 additional seeded medium & micro craters
  for (let i = 0; i < 32; i++) {
    let x = 0, y = 0;
    for (let tries = 0; tries < 12; tries++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * 0.86;
      x = Math.cos(a) * d;
      y = Math.sin(a) * d;
      if (Math.hypot(x - -0.14, y - 0.56) > 0.12) break;
    }
    const r = i < 10 ? 0.034 + rand() * 0.028 : 0.013 + rand() * 0.021;
    list.push({
      x,
      y,
      r,
      rays: 0,
      rayLen: 0,
      darkFloor: rand() > 0.75,
      bright: rand() > 0.82,
      seed: 100 + i * 17,
    });
  }

  // Pre-bake ray angles for ray craters so draw() has zero randomness
  for (const c of list) {
    if (c.rays > 0) {
      const rRand = rng(c.seed + 500);
      c.rayAngles = [];
      for (let k = 0; k < c.rays; k++) {
        const baseA = (k / c.rays) * Math.PI * 2 + (rRand() - 0.5) * 0.26;
        const len = c.rayLen * (0.48 + rRand() * 0.56);
        const width = 0.012 + rRand() * 0.022;
        c.rayAngles.push({ a: baseA, len, width, alpha: 0.18 + rRand() * 0.24 });
      }
    }
  }
  return list;
})();

// Precompute deterministic regolith micro-grain texture (240 specks)
const _regolithGrain = (() => {
  const rand = rng(9182);
  const specks = [];
  for (let i = 0; i < 240; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 0.94;
    specks.push({
      x: Math.cos(a) * d,
      y: Math.sin(a) * d,
      r: 0.005 + rand() * 0.016,
      light: rand() > 0.48,
      a: 0.04 + rand() * 0.09,
    });
  }
  return specks;
})();

// Precompute implosion/vanish starlight snap streaks
const _vanishStreaks = (() => {
  const rand = rng(5521);
  const arr = [];
  for (let i = 0; i < 20; i++) {
    arr.push({
      a: (i / 20) * Math.PI * 2 + (rand() - 0.5) * 0.18,
      len: 0.7 + rand() * 0.85,
      w: 1.5 + rand() * 2.5,
      delay: rand() * 0.18,
    });
  }
  return arr;
})();

function traceSmoothPoly(g, pts, cx, cy, r) {
  const n = pts.length;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % n];
    const mx = cx + ((p0[0] + p1[0]) * 0.5) * r;
    const my = cy + ((p0[1] + p1[1]) * 0.5) * r;
    if (i === 0) {
      const pPrev = pts[n - 1];
      g.moveTo(cx + ((pPrev[0] + p0[0]) * 0.5) * r, cy + ((pPrev[1] + p0[1]) * 0.5) * r);
    }
    g.quadraticCurveTo(cx + p0[0] * r, cy + p0[1] * r, mx, my);
  }
  g.closePath();
}

/**
 * Draws a micro-detailed, deterministic 3D Moon with Maria, multi-scale craters,
 * Tycho ejecta rays, regolith micro-grain, phase terminator, and vanish implosion FX.
 *
 * @param {CanvasRenderingContext2D} g
 * @param {number} cx
 * @param {number} cy
 * @param {number} r
 * @param {number} t
 * @param {object} [o]
 */
export function drawDetailedMoon(g, cx, cy, r, t = 0, o = {}) {
  const {
    glow = 0.85,
    vanishProg = 0,
    phase = 1,
    shadowSide = 'right',
    lightAngle = -Math.PI * 0.72,
    alpha: overallAlpha = 1,
    tint = '#dbe6f7',
  } = o;

  const vp = clamp(vanishProg, 0, 1);
  if (overallAlpha <= 0.005) return;

  // Implosion scale & opacity curve when vanishProg > 0
  let bodyScale = 1;
  let bodyAlpha = overallAlpha;
  if (vp > 0) {
    if (vp < 0.25) {
      bodyScale = lerp(1, 1.07, ease.power2Out(vp / 0.25));
    } else {
      const k = ease.power4In((vp - 0.25) / 0.75);
      bodyScale = lerp(1.07, 0.0, k);
      bodyAlpha *= clamp(1 - (vp - 0.45) / 0.52, 0, 1);
    }
  }

  const mr = r * bodyScale;
  const lx = Math.cos(lightAngle);
  const ly = Math.sin(lightAngle);

  // 1. Cast Glow / Moonlight Halo (fades during vanish)
  if (glow > 0.01 && bodyAlpha > 0.01 && mr > 2) {
    const haloIntensity = glow * bodyAlpha * clamp(phase, 0.15, 1);
    drawGlow(g, cx, cy, mr * 2.15, '#9bb8e8', 0.22 * haloIntensity);
    drawGlow(g, cx, cy, mr * 1.48, tint, 0.32 * haloIntensity);
  }

  // 2. Moon Sphere Body
  if (mr > 1.5 && bodyAlpha > 0.01) {
    g.save();
    g.globalAlpha *= bodyAlpha;

    // Layer 1: 3D Spherical Regolith Base Gradient + Limb Darkening
    const baseGrad = radGrad(
      g,
      cx + lx * mr * 0.34,
      cy + ly * mr * 0.34,
      mr * 0.05,
      mr * 1.05,
      [
        [0, '#f3f5f8'],
        [0.35, '#d6dae2'],
        [0.72, '#9fa6b4'],
        [0.92, '#6c7382'],
        [1, '#3d4350'],
      ]
    );
    circle(g, cx, cy, mr, baseGrad);

    // Clip all surface features inside lunar disk
    g.save();
    g.beginPath();
    g.arc(cx, cy, mr, 0, Math.PI * 2);
    g.clip();

    // Layer 2: Authentic Lunar Maria (Dark Basalt Seas)
    for (const m of _maria) {
      g.save();
      g.globalAlpha *= m.depth * 0.74;
      traceSmoothPoly(g, m.pts, cx, cy, mr);
      const mGrad = radGrad(
        g,
        cx + m.cx * mr - lx * mr * 0.06,
        cy + m.cy * mr - ly * mr * 0.06,
        mr * 0.02,
        mr * 0.42,
        [
          [0, '#363d4b'],
          [0.7, m.tone],
          [1, '#666e7e'],
        ]
      );
      g.fillStyle = mGrad;
      g.fill();
      // Subtle basalt basin rim shelf
      g.strokeStyle = alpha('#8891a2', 0.22);
      g.lineWidth = Math.max(1, mr * 0.012);
      g.stroke();
      g.restore();
    }

    // Layer 3: Precomputed Regolith Micro-Grain Texture
    for (const sp of _regolithGrain) {
      g.fillStyle = sp.light ? alpha('#f8fafc', sp.a) : alpha('#2d3340', sp.a);
      g.beginPath();
      g.arc(cx + sp.x * mr, cy + sp.y * mr, sp.r * mr, 0, Math.PI * 2);
      g.fill();
    }

    // Layer 4: Tycho / Copernicus / Kepler Ejecta Rays (under crater rims)
    g.save();
    g.globalCompositeOperation = 'screen';
    for (const c of _craters) {
      if (!c.rayAngles) continue;
      const x0 = cx + c.x * mr;
      const y0 = cy + c.y * mr;
      for (const ray of c.rayAngles) {
        const ex = x0 + Math.cos(ray.a) * ray.len * mr;
        const ey = y0 + Math.sin(ray.a) * ray.len * mr;
        const rg = linGrad(g, x0, y0, ex, ey, [
          [0, alpha('#f1f5f9', ray.alpha)],
          [0.45, alpha('#e2e8f0', ray.alpha * 0.48)],
          [1, alpha('#cbd5e1', 0)],
        ]);
        g.strokeStyle = rg;
        g.lineWidth = Math.max(0.8, ray.width * mr);
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(ex, ey);
        g.stroke();
      }
    }
    g.restore();

    // Layer 5: 38 Multi-Scale Craters (Interior Floor Shadow + Sunlit Rim Highlight)
    for (const c of _craters) {
      const cr = c.r * mr;
      if (cr < 0.9) continue;
      const x0 = cx + c.x * mr;
      const y0 = cy + c.y * mr;

      // Bright ejecta halo around hero craters
      if (c.hero) {
        const halo = radGrad(g, x0, y0, cr * 0.85, cr * 2.1, [
          [0, alpha('#f8fafc', c.bright ? 0.34 : 0.22)],
          [1, alpha('#f8fafc', 0)],
        ]);
        circle(g, x0, y0, cr * 2.1, halo);
      }

      // Outer crater rim ambient occlusion
      g.fillStyle = alpha('#272c38', 0.28);
      g.beginPath();
      g.arc(x0 - lx * cr * 0.1, y0 - ly * cr * 0.1, cr * 1.07, 0, Math.PI * 2);
      g.fill();

      // Concave crater floor: shadowed on light-facing inner wall, lit on opposite inner wall
      const floorDark = c.darkFloor ? '#353b48' : '#575e6e';
      const floorMid = c.darkFloor ? '#4b5261' : '#858d9c';
      const floorLit = c.bright ? '#eef2f6' : '#c6ccd8';
      const fGrad = linGrad(
        g,
        x0 + lx * cr,
        y0 + ly * cr,
        x0 - lx * cr,
        y0 - ly * cr,
        [
          [0, floorDark],
          [0.52, floorMid],
          [1, floorLit],
        ]
      );
      circle(g, x0, y0, cr, fGrad);

      // Sunlit rim highlight arc (facing key light)
      g.strokeStyle = alpha('#f8fafc', c.hero ? 0.72 : 0.45);
      g.lineWidth = Math.max(0.8, cr * 0.16);
      g.beginPath();
      g.arc(x0, y0, cr * 0.96, lightAngle - 1.15, lightAngle + 1.15);
      g.stroke();

      // Shadowed rim inner crescent (opposite key light)
      g.strokeStyle = alpha('#1e222c', 0.55);
      g.lineWidth = Math.max(0.7, cr * 0.14);
      g.beginPath();
      g.arc(x0, y0, cr * 0.92, lightAngle + Math.PI - 1.1, lightAngle + Math.PI + 1.1);
      g.stroke();

      // Central peak for Tycho & Copernicus
      if (c.peak && cr > 4) {
        const pk = radGrad(g, x0 + lx * cr * 0.08, y0 + ly * cr * 0.08, 0, cr * 0.24, [
          [0, '#eef2f7'],
          [0.6, '#8a92a1'],
          [1, alpha('#3a404d', 0)],
        ]);
        circle(g, x0, y0, cr * 0.24, pk);
      }
    }

    // Layer 6: Spherical Form Shadow & Limb Darkening
    const limb = radGrad(g, cx + lx * mr * 0.18, cy + ly * mr * 0.18, mr * 0.55, mr * 1.01, [
      [0, 'rgba(0,0,0,0)'],
      [0.72, 'rgba(8,12,24,0.16)'],
      [1, 'rgba(4,7,16,0.62)'],
    ]);
    circle(g, cx, cy, mr, limb);

    // Optional Phase Terminator (0 = new moon, 1 = full moon)
    const ph = clamp(phase, 0, 1);
    if (ph < 0.985) {
      const dir = shadowSide === 'left' ? -1 : 1;
      g.save();
      g.fillStyle = 'rgba(4, 8, 20, 0.91)';
      g.beginPath();
      // Outer dark semicircle
      g.arc(cx, cy, mr * 1.02, dir > 0 ? -Math.PI / 2 : Math.PI / 2, dir > 0 ? Math.PI / 2 : -Math.PI / 2, false);
      // Inner terminator ellipse
      const rx = Math.abs(1 - ph * 2) * mr * 1.02;
      const crescent = ph < 0.5;
      g.ellipse(
        cx,
        cy,
        rx,
        mr * 1.02,
        0,
        dir > 0 ? Math.PI / 2 : -Math.PI / 2,
        dir > 0 ? -Math.PI / 2 : Math.PI / 2,
        dir > 0 ? !crescent : !crescent
      );
      g.closePath();
      g.fill();
      g.restore();
    }

    // Layer 7: Controlled Imperfection — Subtle Surface Dust Haze
    const dust = radGrad(g, cx - mr * 0.25, cy + mr * 0.3, 0, mr * 0.75, [
      [0, 'rgba(220,230,245,0.05)'],
      [1, 'rgba(0,0,0,0)'],
    ]);
    circle(g, cx, cy, mr, dust);

    g.restore(); // end moon clip

    // Layer 8: Cool Silver Atmospheric Rim Light + Specular Glint
    g.save();
    g.strokeStyle = alpha('#dce8ff', 0.42 * clamp(phase + 0.2, 0, 1));
    g.lineWidth = Math.max(1.5, mr * 0.028);
    g.beginPath();
    g.arc(cx, cy, mr - 1, lightAngle - 1.35, lightAngle + 1.35);
    g.stroke();

    // Subtle cool cyan bounce rim on opposite edge
    g.strokeStyle = alpha('#7dd3fc', 0.16);
    g.lineWidth = Math.max(1, mr * 0.018);
    g.beginPath();
    g.arc(cx, cy, mr - 1, lightAngle + Math.PI - 0.9, lightAngle + Math.PI + 0.9);
    g.stroke();
    g.restore();

    g.restore();
  }

  // 3. Vanish Implosion Shockwave & Starlight Snap (vanishProg > 0.25)
  if (vp > 0.25) {
    const sp = clamp((vp - 0.25) / 0.75, 0, 1);
    const waveR = r * lerp(0.15, 2.35, ease.power3Out(sp));
    const waveAlpha = (1 - ease.power2In(sp)) * overallAlpha;

    g.save();
    g.globalCompositeOperation = 'lighter';

    // Expanding silver-cyan shockwave ring
    if (waveAlpha > 0.01) {
      ring(g, cx, cy, waveR, Math.max(1.5, r * 0.045 * (1 - sp * 0.7)), alpha('#bae6fd', waveAlpha * 0.75));
      ring(g, cx, cy, waveR * 0.78, Math.max(1, r * 0.02), alpha('#f8fafc', waveAlpha * 0.45));
    }

    // Inward suction / starlight snap streaks
    const flash = Math.sin(clamp((vp - 0.55) / 0.45, 0, 1) * Math.PI);
    if (flash > 0.02) {
      const starR = r * 0.65 * flash;
      drawGlow(g, cx, cy, r * 0.9 * flash, '#e0f2fe', 0.65 * flash * overallAlpha);
      // 4-point diffraction starlight snap
      g.fillStyle = alpha('#ffffff', 0.92 * flash * overallAlpha);
      g.beginPath();
      g.moveTo(cx, cy - starR);
      g.quadraticCurveTo(cx + starR * 0.06, cy - starR * 0.06, cx + starR, cy);
      g.quadraticCurveTo(cx + starR * 0.06, cy + starR * 0.06, cx, cy + starR);
      g.quadraticCurveTo(cx - starR * 0.06, cy + starR * 0.06, cx - starR, cy);
      g.quadraticCurveTo(cx - starR * 0.06, cy - starR * 0.06, cx, cy - starR);
      g.closePath();
      g.fill();

      for (const st of _vanishStreaks) {
        const k = clamp((sp - st.delay) / 0.65, 0, 1);
        if (k <= 0 || k >= 1) continue;
        const r0 = r * lerp(1.1, 0.05, ease.power2In(k));
        const r1 = r0 + r * 0.35 * st.len * (1 - k);
        g.strokeStyle = alpha('#e2e8f0', (1 - k) * 0.55 * overallAlpha);
        g.lineWidth = st.w;
        g.beginPath();
        g.moveTo(cx + Math.cos(st.a) * r0, cy + Math.sin(st.a) * r0);
        g.lineTo(cx + Math.cos(st.a) * r1, cy + Math.sin(st.a) * r1);
        g.stroke();
      }
    }
    g.restore();
  }
}
