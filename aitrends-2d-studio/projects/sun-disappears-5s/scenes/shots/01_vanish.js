// scenes/shots/01_vanish.js — Shots s01–s04: The Vanish & The 8-Minute Lie
import { registerShot, E, clamp, lerp, prog, ease, alpha, cameraRig, layer, text, rr, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, blinkAt, EXPR, POSES } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO } from '../cast.js';
import { drawDetailedSun } from '/shared_assets/sun/sun_detailed_CANONICAL.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
import { cosmicBackdrop, daylightParkBackdrop, measuredChip } from '../sets/_cosmic_props.js';

// s01: "If the sun vanished for just 5 seconds," (0.00 - 2.46s)
registerShot('s01', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.46, 'dollyIn');
    cosmicBackdrop(g, W, H, t);

    // Sun snaps out right at t = 0.60s ("vanished")
    const vanishT = prog(t, 0.60, 1.45, ease.power4Out);
    layer(g, cam, 0.8, () => {
      drawDetailedSun(g, { cx: W * 0.5, cy: H * 0.50, r: 240, t, vanishT, showWind: true });
    });

    // Editorial header
    hudHeader(g, t, {
      title: 'SOLAR VANISH EVENT',
      status: vanishT > 0.05 ? '5.00 SECONDS' : 'T-MINUS 00:00',
      y: 230, dotColor: vanishT > 0.05 ? '#ef4444' : '#fbbf24', boxed: false,
    });

    // Live 5.00s countdown chip at telemetry tier
    const secLeft = vanishT > 0 ? clamp(5.0 - prog(t, 0.60, 2.40) * 1.2, 3.8, 5.0).toFixed(2) : '5.00';
    measuredChip(g, `DURATION · ${secLeft}s`, W * 0.5, 1620, {
      size: 36, color: '#fde68a', border: 'rgba(251,191,36,0.45)',
    });
  },
});

// s02: "you wouldn't even notice." (2.46 - 4.88s)
registerShot('s02', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 2.42, 'dollyOut');
    layer(g, cam, 0.4, () => daylightParkBackdrop(g, W, H, GY, t, 0));

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(W * 0.5, GY + 2, 72, 12, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: W * 0.5, y: GY, s: 1.9, facing: 1,
        expr: EXPR.smile, blink: blinkAt(t),
        pose: POSES.phone || POSES.relaxed,
        rimColor: '#ffaa00',
        talk: 0,
      });
    });

    measuredChip(g, 'SURFACE LUX · 100,000 LM', W * 0.5, 1835, {
      size: 30, color: '#bae6fd', border: 'rgba(56,189,248,0.45)',
    });
  },
});

// s03: "Right now, you're looking at sunlight that left the sun" (4.88 - 7.40s)
registerShot('s03', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.52, 'panRight');
    cosmicBackdrop(g, W, H, t);

    const sx = 240, sy = 500, ex = 820, ey = 1320;
    layer(g, cam, 0.7, () => {
      drawDetailedSun(g, { cx: sx, cy: sy, r: 155, t, showWind: true });
      drawDetailedEarth(g, ex, ey, 145, t, { startLon: -20, spinSpeed: 12 });
    });

    // Curved Bezier photon transit arc + animated light packets
    layer(g, cam, 1.0, () => {
      const cpx = 760, cpy = 690;
      g.save();
      g.strokeStyle = 'rgba(253, 224, 71, 0.32)';
      g.lineWidth = 4;
      g.setLineDash([14, 12]);
      g.beginPath();
      g.moveTo(sx + 115, sy + 115);
      g.quadraticCurveTo(cpx, cpy, ex - 100, ey - 100);
      g.stroke();
      g.setLineDash([]);

      for (let i = 0; i < 4; i++) {
        const u = (t * 0.65 + i * 0.25) % 1;
        const iu = 1 - u;
        const px = iu * iu * (sx + 115) + 2 * iu * u * cpx + u * u * (ex - 100);
        const py = iu * iu * (sy + 115) + 2 * iu * u * cpy + u * u * (ey - 100);
        const gr = g.createRadialGradient(px, py, 2, px, py, 26);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(0.4, '#fde047');
        gr.addColorStop(1, 'rgba(253,224,71,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(px, py, 26, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    });

    hudHeader(g, t, { title: 'DISTANCE · 1 AU', status: '149.6 MILLION KM', y: 225, dotColor: '#fde047', boxed: false });
    measuredChip(g, 'PHOTON TRANSIT IN PROGRESS', W * 0.5, 1620, {
      size: 32, color: '#fde047', border: 'rgba(253,224,71,0.45)',
    });
  },
});

// s04: "8 minutes and 19 seconds ago." (7.40 - 9.88s)
registerShot('s04', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.48, 'dollyIn');
    cosmicBackdrop(g, W, H, t);

    const p = prog(t, 0.15, 2.10, ease.power4Out);
    const mins = Math.floor(lerp(0, 8, p));
    const secs = Math.floor(lerp(0, 19, p));

    layer(g, cam, 0.9, () => {
      // Orbital light speed ring gauge
      const cx = W * 0.5, cy = H * 0.48, R = 290;
      g.strokeStyle = 'rgba(255,255,255,0.12)';
      g.lineWidth = 18;
      g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();

      g.strokeStyle = '#fbbf24';
      g.lineWidth = 18;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(cx, cy, R, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * p);
      g.stroke();

      text(g, `0${mins}:${secs < 10 ? '0' : ''}${secs}`, cx, cy - 18, {
        size: 112, weight: 900, font: FONTS.ui, color: '#fffbeb', align: 'center', baseline: 'middle',
      });
      text(g, 'LIGHT TRAVEL DELAY', cx, cy + 72, {
        size: 30, weight: 800, font: FONTS.ui, color: '#fbbf24', align: 'center', baseline: 'middle',
      });
    });

    measuredChip(g, 'SPEED OF LIGHT · 299,792 KM/S', W * 0.5, 1620, {
      size: 32, color: '#7ee8ff', border: 'rgba(126,232,255,0.45)',
    });
  },
});
