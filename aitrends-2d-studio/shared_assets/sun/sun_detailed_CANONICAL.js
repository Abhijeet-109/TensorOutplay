// shared_assets/sun/sun_detailed_CANONICAL.js — Canonical Micro-Detailed Solar Engine
// Single Source of Truth for the Sun across all studio projects.
import { E, clamp, lerp, prog, ease, mix, alpha, shade, rng, circle, ring, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';

// Precompute deterministic photosphere granulation & sunspot seeds
const _granules = (() => {
  const rand = rng(7701);
  const items = [];
  for (let i = 0; i < 190; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 0.94;
    items.push({
      x: Math.cos(a) * d,
      y: Math.sin(a) * d,
      r: 0.032 + rand() * 0.055,
      phase: rand() * Math.PI * 2,
      speed: 1.2 + rand() * 2.4,
      warm: rand(),
    });
  }
  return items;
})();

const _sunspots = [
  { lon: -0.32, lat: 0.14, r: 0.075, sat: [{ dx: 0.07, dy: 0.03, r: 0.032 }, { dx: -0.06, dy: -0.04, r: 0.026 }] },
  { lon: 0.28, lat: -0.18, r: 0.058, sat: [{ dx: 0.055, dy: -0.02, r: 0.024 }] },
  { lon: 0.55, lat: 0.08, r: 0.044, sat: [] },
];

const _loops = (() => {
  const rand = rng(9104);
  const arr = [];
  for (let i = 0; i < 9; i++) {
    arr.push({
      angle: (i / 9) * Math.PI * 2 + (rand() - 0.5) * 0.35,
      span: 0.16 + rand() * 0.18,
      height: 1.16 + rand() * 0.28,
      speed: 0.8 + rand() * 1.1,
      phase: rand() * Math.PI * 2,
    });
  }
  return arr;
})();

const _wind = (() => {
  const rand = rng(3319);
  const pts = [];
  for (let i = 0; i < 64; i++) {
    pts.push({
      angle: rand() * Math.PI * 2,
      offset: rand(),
      speed: 0.25 + rand() * 0.45,
      len: 0.08 + rand() * 0.18,
      size: 1.2 + rand() * 2.2,
    });
  }
  return pts;
})();

/**
 * Draw the Canonical Micro-Detailed Sun.
 * @param {CanvasRenderingContext2D} g
 * @param {object} o
 * @param {number} o.cx - Center X
 * @param {number} o.cy - Center Y
 * @param {number} o.r - Solar radius
 * @param {number} o.t - Time in seconds
 * @param {number} [o.vanishT=0] - 0 = full Sun, >0..1 = snapped-out dark void + ripple
 * @param {number} [o.igniteT=0] - 0..1 = violent CME re-ignition shockwave
 * @param {number} [o.cutaway=0] - 0..1 = internal core/radiative/convective cutaway
 * @param {number} [o.spin=0.06] - Solar surface rotation speed
 * @param {boolean} [o.showWind=true] - Outward solar wind streamers
 */
export function drawDetailedSun(g, o = {}) {
  const cx = o.cx ?? 540;
  const cy = o.cy ?? 780;
  const r = o.r ?? 220;
  const t = o.t ?? 0;
  const vanishT = clamp(o.vanishT ?? 0, 0, 1);
  const igniteT = clamp(o.igniteT ?? 0, 0, 1);
  const cutaway = clamp(o.cutaway ?? 0, 0, 1);
  const spin = o.spin ?? 0.06;
  const showWind = o.showWind ?? true;

  const visScale = vanishT > 0 ? lerp(1, 0.02, ease.power4Out(clamp(vanishT * 2.2, 0, 1))) : 1;
  const sunAlpha = vanishT > 0 ? clamp(1 - vanishT * 2.8, 0, 1) : 1;

  g.save();
  g.translate(cx, cy);

  // ── 1. VANISHED STATE: Dark Gravitational Void + Last Photon Ripple ──
  if (vanishT > 0) {
    const ripR = r * (0.9 + vanishT * 3.2);
    const ripA = clamp(1 - vanishT * 0.9, 0, 1);
    // Faint gravitational lensing ring where the Sun just was
    g.save();
    g.globalCompositeOperation = 'lighter';
    const lens = g.createRadialGradient(0, 0, r * 0.1, 0, 0, ripR);
    lens.addColorStop(0, 'rgba(0,0,0,0)');
    lens.addColorStop(0.65, `rgba(120,190,255,${0.18 * ripA})`);
    lens.addColorStop(0.85, `rgba(255,170,70,${0.32 * ripA})`);
    lens.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = lens;
    g.beginPath();
    g.arc(0, 0, ripR, 0, Math.PI * 2);
    g.fill();

    // Expanding "Last Light Wave" ring
    g.strokeStyle = `rgba(255, 224, 130, ${0.85 * ripA})`;
    g.lineWidth = Math.max(1.5, (1 - vanishT) * 5);
    g.beginPath();
    g.arc(0, 0, r * (1.0 + vanishT * 2.6), 0, Math.PI * 2);
    g.stroke();

    // Secondary gravitational wave ring
    g.strokeStyle = `rgba(126, 232, 255, ${0.55 * ripA})`;
    g.lineWidth = 2;
    g.setLineDash([10, 8]);
    g.beginPath();
    g.arc(0, 0, r * (0.85 + vanishT * 2.1), 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    g.restore();

    // Dark void core
    g.fillStyle = '#03050a';
    g.beginPath();
    g.arc(0, 0, r * 0.92 * (1 - vanishT * 0.15), 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = `rgba(126, 232, 255, ${0.28 * (1 - vanishT * 0.5)})`;
    g.lineWidth = 1.5;
    g.stroke();
  }

  // ── 2. ACTIVE SUN RENDERING ──
  if (sunAlpha > 0.01) {
    g.save();
    g.globalAlpha = sunAlpha;
    g.scale(visScale, visScale);

    // 2A. Volumetric Outer Corona & Helmet Streamers
    g.save();
    g.globalCompositeOperation = 'lighter';
    const coronaR = r * (2.35 + igniteT * 0.85);
    const cg = g.createRadialGradient(0, 0, r * 0.85, 0, 0, coronaR);
    cg.addColorStop(0, `rgba(255, 195, 75, ${0.58 + igniteT * 0.35})`);
    cg.addColorStop(0.28, `rgba(255, 105, 15, ${0.32 + igniteT * 0.25})`);
    cg.addColorStop(0.62, 'rgba(180, 40, 10, 0.10)');
    cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(0, 0, coronaR, 0, Math.PI * 2);
    g.fill();

    // Rotating coronal streamers (soft plasma plumes)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + t * 0.035;
      const len = r * (1.55 + 0.32 * Math.sin(t * 1.4 + i * 1.9) + igniteT * 0.65);
      const w = 0.18 + 0.06 * Math.cos(t * 0.9 + i);
      g.save();
      g.rotate(a);
      const sg = g.createLinearGradient(r * 0.9, 0, len, 0);
      sg.addColorStop(0, 'rgba(255, 200, 90, 0.24)');
      sg.addColorStop(0.5, 'rgba(255, 110, 25, 0.09)');
      sg.addColorStop(1, 'rgba(255, 60, 0, 0)');
      g.fillStyle = sg;
      g.beginPath();
      g.moveTo(r * 0.9, -r * w);
      g.quadraticCurveTo(len * 0.55, -r * w * 0.35, len, 0);
      g.quadraticCurveTo(len * 0.55, r * w * 0.35, r * 0.9, r * w);
      g.closePath();
      g.fill();
      g.restore();
    }

    // Outward Solar Wind particles
    if (showWind) {
      for (const p of _wind) {
        const cycle = (p.offset + t * p.speed * (1 + igniteT * 1.5)) % 1;
        const d0 = lerp(r * 1.04, r * 2.45, ease.power2Out ? cycle : cycle);
        const d1 = d0 + r * p.len * (0.5 + cycle);
        const pa = Math.sin(cycle * Math.PI) * 0.55;
        g.strokeStyle = `rgba(255, 210, 120, ${pa})`;
        g.lineWidth = p.size;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(Math.cos(p.angle) * d0, Math.sin(p.angle) * d0);
        g.lineTo(Math.cos(p.angle) * d1, Math.sin(p.angle) * d1);
        g.stroke();
      }
    }
    g.restore();

    // 2B. Magnetic Coronal Loops & Chromospheric Prominences (around limb)
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (const lp of _loops) {
      const a0 = lp.angle - lp.span * 0.5 + t * spin * 0.25;
      const a1 = lp.angle + lp.span * 0.5 + t * spin * 0.25;
      const am = (a0 + a1) * 0.5;
      const pulse = 0.85 + 0.15 * Math.sin(t * lp.speed + lp.phase);
      const h = r * lp.height * pulse * (1 + igniteT * 0.25);

      const x0 = Math.cos(a0) * r * 0.97;
      const y0 = Math.sin(a0) * r * 0.97;
      const x1 = Math.cos(a1) * r * 0.97;
      const y1 = Math.sin(a1) * r * 0.97;
      const cpx = Math.cos(am) * h;
      const cpy = Math.sin(am) * h;

      // Outer plasma arch glow
      g.strokeStyle = 'rgba(255, 88, 12, 0.35)';
      g.lineWidth = Math.max(3, r * 0.036);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cpx, cpy, x1, y1);
      g.stroke();

      // Inner hot filament core
      g.strokeStyle = 'rgba(255, 232, 165, 0.82)';
      g.lineWidth = Math.max(1.2, r * 0.012);
      g.stroke();

      // Traveling plasma knot along Bezier loop
      const u = (t * lp.speed * 0.45 + lp.phase) % 1;
      const iu = 1 - u;
      const kx = iu * iu * x0 + 2 * iu * u * cpx + u * u * x1;
      const ky = iu * iu * y0 + 2 * iu * u * cpy + u * u * y1;
      g.fillStyle = '#fff8dc';
      g.beginPath();
      g.arc(kx, ky, Math.max(1.8, r * 0.016), 0, Math.PI * 2);
      g.fill();
    }

    // Chromosphere dense spicule limb rim
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2 + t * 0.08;
      const spH = r * (1.015 + 0.025 * Math.sin(t * 5.2 + i * 2.3));
      g.strokeStyle = i % 2 === 0 ? 'rgba(255, 90, 15, 0.65)' : 'rgba(255, 200, 75, 0.55)';
      g.lineWidth = Math.max(1.5, r * 0.018);
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
      g.lineTo(Math.cos(a) * spH, Math.sin(a) * spH);
      g.stroke();
    }
    g.restore();

    // 2C. Photosphere Base Disc with Physical Limb Darkening
    g.save();
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.clip();

    const discG = g.createRadialGradient(-r * 0.14, -r * 0.14, r * 0.05, 0, 0, r);
    discG.addColorStop(0, '#fffce6');
    discG.addColorStop(0.38, '#ffd94a');
    discG.addColorStop(0.72, '#ff8e1c');
    discG.addColorStop(0.92, '#d94108');
    discG.addColorStop(1, '#7a1600');
    g.fillStyle = discG;
    g.fillRect(-r, -r, r * 2, r * 2);

    // Animated Convection Granulation Cells
    const rotShift = (t * spin) % 2;
    for (const gr of _granules) {
      const gx = ((gr.x + rotShift + 1) % 2 - 1) * r;
      const gy = gr.y * r;
      if (gx * gx + gy * gy > r * r * 0.98) continue;
      const pulse = 0.5 + 0.5 * Math.sin(t * gr.speed + gr.phase);
      const grR = gr.r * r * (0.82 + 0.25 * pulse);
      const cellG = g.createRadialGradient(gx, gy, 0, gx, gy, grR);
      if (gr.warm > 0.45) {
        cellG.addColorStop(0, `rgba(255, 250, 210, ${0.34 * pulse})`);
        cellG.addColorStop(0.65, `rgba(255, 165, 45, ${0.14 * pulse})`);
        cellG.addColorStop(1, 'rgba(180, 50, 0, 0)');
      } else {
        cellG.addColorStop(0, `rgba(195, 65, 5, ${0.26 * (1 - pulse * 0.4)})`);
        cellG.addColorStop(1, 'rgba(140, 30, 0, 0)');
      }
      g.fillStyle = cellG;
      g.beginPath();
      g.arc(gx, gy, grR, 0, Math.PI * 2);
      g.fill();
    }

    // Active Sunspot Groups (Umbra + Penumbra + Bright Faculae)
    for (const sp of _sunspots) {
      const lon = sp.lon + t * spin;
      const sx = Math.sin(lon) * Math.cos(sp.lat) * r * 0.92;
      const sy = Math.sin(sp.lat) * r * 0.92;
      const foreshorten = Math.cos(lon);
      if (foreshorten <= 0.12) continue;

      const drawSpot = (ox, oy, sr) => {
        g.save();
        g.translate(ox, oy);
        g.scale(Math.max(0.25, foreshorten), 1);
        // Faculae bright rim
        g.fillStyle = 'rgba(255, 252, 225, 0.55)';
        g.beginPath();
        g.arc(0, 0, sr * 1.45, 0, Math.PI * 2);
        g.fill();
        // Penumbra
        g.fillStyle = 'rgba(105, 28, 4, 0.82)';
        g.beginPath();
        g.arc(0, 0, sr * 1.15, 0, Math.PI * 2);
        g.fill();
        // Dark Umbra core
        g.fillStyle = '#1b0600';
        g.beginPath();
        g.arc(0, 0, sr * 0.62, 0, Math.PI * 2);
        g.fill();
        g.restore();
      };

      drawSpot(sx, sy, sp.r * r);
      for (const sat of sp.sat) {
        drawSpot(sx + sat.dx * r * foreshorten, sy + sat.dy * r, sat.r * r);
      }
    }

    // 2D. Internal Solar Cutaway (Core + Radiative + Convective Zones)
    if (cutaway > 0.02) {
      g.save();
      g.globalAlpha = cutaway * sunAlpha;
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, r * 0.99, -Math.PI * 0.5, 0);
      g.closePath();
      g.clip();

      // Convective Zone
      g.fillStyle = '#c83b04';
      g.fillRect(0, -r, r, r);
      // Radiative Zone
      g.fillStyle = '#ff9d2e';
      g.beginPath();
      g.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      g.fill();
      // Thermonuclear Fusion Core (15M °C)
      const coreG = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.28);
      coreG.addColorStop(0, '#ffffff');
      coreG.addColorStop(0.55, '#a8e6ff');
      coreG.addColorStop(1, '#ffdd55');
      g.fillStyle = coreG;
      g.beginPath();
      g.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    g.restore(); // end photosphere clip

    // 2E. Violent CME / Re-Ignition Shockwave Ring
    if (igniteT > 0.01) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      const shockR = r * (1.0 + igniteT * 2.8);
      const shockA = clamp(1 - igniteT, 0, 1);
      g.strokeStyle = `rgba(255, 220, 130, ${0.95 * shockA})`;
      g.lineWidth = Math.max(2, (1 - igniteT) * 14);
      g.beginPath();
      g.arc(0, 0, shockR, 0, Math.PI * 2);
      g.stroke();

      g.strokeStyle = `rgba(126, 232, 255, ${0.65 * shockA})`;
      g.lineWidth = Math.max(1.5, (1 - igniteT) * 6);
      g.beginPath();
      g.arc(0, 0, shockR * 0.82, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    g.restore(); // end active sun
  }

  g.restore();
}
