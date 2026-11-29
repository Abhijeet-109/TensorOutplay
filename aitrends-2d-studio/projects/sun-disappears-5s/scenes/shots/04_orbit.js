// scenes/shots/04_orbit.js — Shots s12–s16: Gravity at Light Speed & 107,000 km/h Tangent Escape
import { registerShot, E, clamp, lerp, prog, ease, cameraRig, layer, rr, text, FONTS } from '/engine/core.js';
import { bigFace, blinkAt, EXPR } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO } from '../cast.js';
import { drawDetailedSun } from '/shared_assets/sun/sun_detailed_CANONICAL.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
import { cosmicBackdrop, drawSpacetimeGrid, measuredChip } from '../sets/_cosmic_props.js';

// s12: "And it gets worse." (27.38 - 28.60s)
registerShot('s12', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 1.22, 'dollyIn');
    cosmicBackdrop(g, W, H, t);

    // FIX: shocked expression (not smiling!) — red rim for horror atmosphere
    // MC bobs slightly: adds life to bigFace close-up
    layer(g, cam, 1.0, () => {
      const bobY = H * 0.54 + Math.sin(t * 3.5) * 8;
      bigFace(g, W * 0.5, bobY, 275, {
        outfit: HERO,
        expr: EXPR.shocked,
        blink: blinkAt(t),
        rimColor: '#ef4444',
        rim2: { color: '#7ee8ff', side: 1 },
        talk: 0.6,
      });
    });

    measuredChip(g, 'WAIT FOR THE GRAVITY WAVE...', W * 0.5, 1620, {
      size: 30, color: '#fca5a5', border: 'rgba(239,68,68,0.45)',
    });
  },
});

// s13: "Gravity travels at the speed of light too." (28.60 - 31.06s)
registerShot('s13', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.46, 'dollyOut');
    cosmicBackdrop(g, W, H, t);

    const sx = 240, sy = 520, ex = 790, ey = 1220;
    const p = prog(t, 0.1, 2.1, ease.power2Out);
    const waveR = lerp(120, 920, p);

    layer(g, cam, 0.7, () => {
      drawSpacetimeGrid(g, W, H, sx, sy, clamp(p * 1.4), waveR);
      drawDetailedSun(g, { cx: sx, cy: sy, r: 110, t, vanishT: 1, showWind: false });
      drawDetailedEarth(g, ex, ey, 145, t, { startLon: 20, spinSpeed: 12 });

      // FIX: Replace cheap vertical stripe with RADIAL EXPANDING RING (like a real shockwave!)
      // Primary golden ring expanding outward
      g.save();
      const ripAlpha = clamp(1 - p * 0.65);
      g.strokeStyle = `rgba(253, 224, 71, ${ripAlpha})`;
      g.lineWidth = 12;
      g.shadowBlur = 28;
      g.shadowColor = '#fde047';
      g.beginPath(); g.arc(sx, sy, waveR, 0, Math.PI * 2); g.stroke();

      // Secondary cyan ring (slightly behind, narrower)
      g.shadowColor = '#7ee8ff';
      g.shadowBlur = 16;
      g.strokeStyle = `rgba(126, 232, 255, ${clamp(ripAlpha * 0.75)})`;
      g.lineWidth = 6;
      g.beginPath(); g.arc(sx, sy, waveR * 0.78, 0, Math.PI * 2); g.stroke();

      // Tertiary faint ring (echo)
      g.shadowBlur = 0;
      g.strokeStyle = `rgba(253, 224, 71, ${clamp(ripAlpha * 0.35)})`;
      g.lineWidth = 3;
      g.beginPath(); g.arc(sx, sy, waveR * 0.55, 0, Math.PI * 2); g.stroke();
      g.restore();
    });

    hudHeader(g, t, { title: 'GENERAL RELATIVITY', status: 'GRAVITY SPEED = c', y: 225, dotColor: '#7ee8ff', boxed: false });
    measuredChip(g, '299,792 KM/S SPACETIME RIPPLE', W * 0.5, 1620, {
      size: 30, color: '#7ee8ff', border: 'rgba(126,232,255,0.45)',
    });
  },
});

// s14: "The moment that last light wave passes," (31.06 - 33.38s)
registerShot('s14', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.32, 'dollyIn');
    cosmicBackdrop(g, W, H, t);

    const sweep = prog(t, 0.15, 1.95, ease.power3InOut);
    layer(g, cam, 0.9, () => {
      drawDetailedEarth(g, W * 0.5, H * 0.52, 300, t, { startLon: 10, spinSpeed: 10 });

      // Circular expanding gravity-cutoff ring (not vertical stripe!)
      const cutR = lerp(0, 420, sweep);
      g.save();
      g.strokeStyle = `rgba(253, 224, 71, ${clamp(1 - sweep * 0.7)})`;
      g.lineWidth = 10;
      g.shadowBlur = 22;
      g.shadowColor = '#fde047';
      g.beginPath(); g.arc(W * 0.5, H * 0.52, cutR, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = `rgba(126, 232, 255, ${clamp(0.8 - sweep * 0.6)})`;
      g.lineWidth = 5;
      g.shadowColor = '#7ee8ff';
      g.beginPath(); g.arc(W * 0.5, H * 0.52, cutR * 0.72, 0, Math.PI * 2); g.stroke();
      g.restore();
    });

    hudHeader(g, t, { title: 'GRAVITY CUTOFF', status: 'ORBITAL BOND BROKEN', y: 225, dotColor: '#fde047', boxed: false });
  },
});

// s15: "Earth loses its leash, flying straight into deep space" (33.38 - 36.58s)
registerShot('s15', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 3.20, 'panRight');
    cosmicBackdrop(g, W, H, t);

    const sx = 200, sy = 760;
    const breakP = prog(t, 0.45, 2.90, ease.power3In);
    const ex = lerp(520, 890, breakP);
    const ey = lerp(1080, 740, breakP);

    layer(g, cam, 0.85, () => {
      // Original curved orbital path (snapping)
      g.save();
      g.strokeStyle = 'rgba(126, 232, 255, 0.45)';
      g.lineWidth = 4;
      g.setLineDash([12, 10]);
      g.beginPath();
      g.arc(sx, sy, 460, -0.5, 0.85);
      g.stroke();
      g.setLineDash([]);

      // Tangent escape line
      g.strokeStyle = '#ef4444';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(520, 1080);
      g.lineTo(ex, ey);
      g.stroke();
      g.restore();

      drawDetailedSun(g, { cx: sx, cy: sy, r: 95, t, vanishT: 1, showWind: false });
      drawDetailedEarth(g, ex, ey, 120, t, { startLon: -15, spinSpeed: 14 });
    });

    hudHeader(g, t, { title: 'TANGENT ESCAPE', status: 'INERTIA TAKES OVER', y: 225, dotColor: '#ef4444', boxed: false });
    measuredChip(g, 'ZERO GRAVITATIONAL TETHER', W * 0.5, 1620, {
      size: 32, color: '#fca5a5', border: 'rgba(239,68,68,0.45)',
    });
  },
});

// s16: "at 107,000 kilometers per hour." (36.58 - 40.02s)
registerShot('s16', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 3.44, 'dollyIn');
    cosmicBackdrop(g, W, H, t);

    const cx = W * 0.5, cy = 740, R = 225;
    layer(g, cam, 0.9, () => {
      drawDetailedEarth(g, cx, cy, R, t, { startLon: 5, spinSpeed: 15 });

      // FIX: Orbital coil path AROUND Earth — rear arc behind, front arc above
      const vecP = prog(t, 0.15, 1.35, ease.power4Out);

      g.save();
      // === REAR ARC (behind Earth — clip to outside Earth circle) ===
      g.save();
      g.beginPath();
      // Create clipping region = everything OUTSIDE Earth
      g.rect(0, 0, W, H);
      g.arc(cx, cy, R - 10, 0, Math.PI * 2, true); // anticlockwise = exclude interior
      g.clip();
      // Draw the rear-arc portion (bottom-left sweep going under/behind Earth)
      const rearEnd = lerp(Math.PI * 0.95, Math.PI * 1.72, vecP);
      g.strokeStyle = 'rgba(251,191,36,0.55)';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.setLineDash([18, 9]);
      g.beginPath();
      g.arc(cx, cy, R * 1.18, Math.PI * 0.95, rearEnd);
      g.stroke();
      g.setLineDash([]);
      g.restore();

      // === FRONT ARC (above/in front of Earth — always visible) ===
      const frontStart = Math.PI * 1.72;
      const frontEnd = lerp(frontStart, Math.PI * 2.68, Math.max(0, vecP - 0.4) / 0.6);
      if (vecP > 0.4) {
        g.strokeStyle = '#fbbf24';
        g.lineWidth = 8;
        g.lineCap = 'round';
        g.shadowBlur = 16;
        g.shadowColor = '#fbbf24';
        g.beginPath();
        g.arc(cx, cy, R * 1.18, frontStart, frontEnd);
        g.stroke();
        g.shadowBlur = 0;
      }

      // Arrowhead at tip when arc is mostly complete
      if (vecP > 0.78) {
        const arrAngle = frontEnd + Math.PI * 0.5;
        const ax = cx + R * 1.18 * Math.cos(frontEnd);
        const ay = cy + R * 1.18 * Math.sin(frontEnd);
        g.fillStyle = '#fbbf24';
        g.save();
        g.translate(ax, ay);
        g.rotate(arrAngle);
        g.beginPath();
        g.moveTo(0, -18);
        g.lineTo(-10, 12);
        g.lineTo(10, 12);
        g.closePath();
        g.fill();
        g.restore();
      }
      g.restore();
    });

    // Speed Comparison Bar
    const barP = prog(t, 0.25, 2.50, ease.power4Out);
    const bx = 140, bw = W - 280;
    g.save();
    g.fillStyle = 'rgba(11,18,34,0.92)';
    rr(g, bx - 30, 1140, bw + 60, 320, 18); g.fill();
    g.strokeStyle = 'rgba(251,191,36,0.4)'; g.lineWidth = 2; g.stroke();

    text(g, 'FIGHTER JET · 2,400 KM/H', bx, 1195, { size: 30, weight: 800, font: FONTS.ui, color: '#94a3b8', align: 'left' });
    g.fillStyle = '#1e293b'; rr(g, bx, 1225, bw, 32, 8); g.fill();
    g.fillStyle = '#38bdf8'; rr(g, bx, 1225, Math.max(28, bw * 0.04 * barP), 32, 8); g.fill();

    text(g, 'EARTH IN SPACE · 107,000 KM/H', bx, 1305, { size: 30, weight: 800, font: FONTS.ui, color: '#fde047', align: 'left' });
    g.fillStyle = '#1e293b'; rr(g, bx, 1335, bw, 36, 8); g.fill();
    g.fillStyle = '#ef4444'; rr(g, bx, 1335, bw * barP, 36, 8); g.fill();
    g.restore();

    measuredChip(g, '+149 KM OFF-ORBIT IN 5s', W * 0.5, 1620, {
      size: 32, color: '#fde047', border: 'rgba(251,191,36,0.5)',
    });
  },
});
