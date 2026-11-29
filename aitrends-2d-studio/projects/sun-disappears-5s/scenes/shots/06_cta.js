// scenes/shots/06_cta.js — Shots s20–s24: Question-Lock & Zero-Box Editorial CTA
import { registerShot, E, clamp, lerp, prog, ease, alpha, cameraRig, layer, rr, text, FONTS } from '/engine/core.js';
import { drawFigure, drawFigureFront, blinkAt, EXPR, POSES } from '/engine/rig2d.js';
import { realisticFire } from '/engine/fx2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
import { cosmicBackdrop, drawAuroraSky, drawCitySkyline, measuredChip } from '../sets/_cosmic_props.js';

// s20: "So what breaks civilization first in those five seconds?" (48.16 - 51.26s)
registerShot('s20', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 3.10, 'dollyIn');
    cosmicBackdrop(g, W, H, t);
    layer(g, cam, 0.45, () => drawAuroraSky(g, W, H, t, 0.85));
    layer(g, cam, 0.65, () => drawCitySkyline(g, W, H, GY, t, { darkT: 1, blackout: 0.5 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(W * 0.5, GY + 2, 72, 12, 0, 0, Math.PI * 2); g.fill();

      // FIX: MC faces camera — worried expression — actively narrating with TALK
      // Body sway to feel alive
      const swayX = W * 0.5 + Math.sin(t * 2.8) * 10;
      drawFigureFront(g, {
        outfit: HERO, x: swayX, y: GY, s: 1.95,
        expr: EXPR.worried, blink: blinkAt(t),
        rimColor: '#34d399',
        talk: 0.55 + Math.sin(t * 5.2) * 0.3,
      });
    });

    hudHeader(g, t, { title: '5 SECONDS · 3 THREATS', status: 'WHAT BREAKS FIRST?', y: 225, dotColor: '#ffffff', boxed: false });
  },
});

// s21: "The darkness," (51.26 - 52.70s)
registerShot('s21', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 1.44, 'dollyIn');
    cosmicBackdrop(g, W, H, t);
    layer(g, cam, 0.85, () => drawCitySkyline(g, W, H, GY, t, { darkT: 1, blackout: 0.95 }));
    measuredChip(g, '01 · INSTANT BLACKOUT', W * 0.5, 520, {
      size: 40, color: '#7ee8ff', border: 'rgba(126,232,255,0.6)',
    });
  },
});

// s22: "the orbit shift," (52.70 - 53.76s)
registerShot('s22', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 1.06, 'panLeft');
    cosmicBackdrop(g, W, H, t);
    layer(g, cam, 0.9, () => {
      drawDetailedEarth(g, W * 0.5, H * 0.52, 230, t, { startLon: -30, spinSpeed: 14 });
    });
    measuredChip(g, '02 · 107,000 KM/H DRIFT', W * 0.5, 520, {
      size: 40, color: '#fbbf24', border: 'rgba(251,191,36,0.6)',
    });
  },
});

// s23: "or pure human panic?" (53.76 - 55.10s)
registerShot('s23', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 1.34, 'handheld');
    cosmicBackdrop(g, W, H, t);
    layer(g, cam, 0.5, () => drawAuroraSky(g, W, H, t, 0.9));
    layer(g, cam, 0.7, () => drawCitySkyline(g, W, H, GY, t, { darkT: 1, blackout: 0.85 }));

    layer(g, cam, 1.0, () => {
      // Burning car hood (grounded)
      g.fillStyle = '#1e293b';
      g.fillRect(760, GY - 75, 220, 75);
      g.fillStyle = '#0f172a';
      g.beginPath(); g.arc(810, GY, 24, 0, Math.PI * 2); g.fill();
      realisticFire(g, 870, GY - 70, 150, 180, t);

      // Grounded shadows
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(270, GY + 2, 66, 11, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(540, GY + 2, 66, 11, 0, 0, Math.PI * 2); g.fill();

      // FIX: JAKE & MAYA full panic — RED rim for horror atmosphere, handsOnHead pose
      const jakeSwayX = 270 + Math.sin(t * 6.5) * 7;
      const mayaSwayX = 540 - Math.sin(t * 5.8 + 1) * 6;
      drawFigure(g, {
        outfit: JAKE, x: jakeSwayX, y: GY, s: 1.85, facing: 1,
        expr: EXPR.scared, pose: POSES.handsOnHead,
        blink: blinkAt(t), rimColor: '#ef4444',
        talk: 0.7,
      });
      drawFigure(g, {
        outfit: MAYA, x: mayaSwayX, y: GY, s: 1.85, facing: -1,
        expr: EXPR.panic, pose: POSES.handsOnHead,
        blink: blinkAt(t + 0.3), rimColor: '#ef4444',
        talk: 0.5,
      });
    });

    measuredChip(g, '03 · PURE HUMAN PANIC', W * 0.5, 520, {
      size: 40, color: '#f87171', border: 'rgba(239,68,68,0.6)',
    });
  },
});

// s24: Zero-Box Editorial Luxury CTA (55.10 - 56.42s)
registerShot('s24', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 1.32, 'dollyOut');
    cosmicBackdrop(g, W, H, t);
    layer(g, cam, 0.45, () => drawAuroraSky(g, W, H, t, 0.95));

    // Subtle orbital hairline backdrop rings
    g.save();
    g.strokeStyle = 'rgba(126, 232, 255, 0.16)';
    g.lineWidth = 1.8;
    g.beginPath(); g.arc(W * 0.5, 900, 320, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(W * 0.5, 900, 420, 0, Math.PI * 2); g.stroke();
    g.restore();

    // FIX: Bigger MC, s=2.1, faces camera with REALIZATION, talks actively
    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(W * 0.5, GY + 2, 80, 13, 0, 0, Math.PI * 2); g.fill();
      drawFigureFront(g, {
        outfit: HERO, x: W * 0.5, y: GY, s: 2.1,
        expr: EXPR.realization, blink: blinkAt(t),
        rimColor: '#34d399',
        talk: 0.5 + Math.sin(t * 5) * 0.3,
      });
    });

    // FIX: Zero-Box Editorial Luxury CTA — LARGER TEXT, 3 SEPARATE CHIPS (not one line)
    g.save();

    // Pulsing cyan dot + tracked eyebrow
    const dotA = 0.55 + 0.45 * Math.sin(t * 6);
    g.fillStyle = alpha('#7ee8ff', dotA);
    g.beginPath(); g.arc(W * 0.5 - 170, 310, 7, 0, Math.PI * 2); g.fill();
    text(g, 'COMMENT BELOW', W * 0.5 + 10, 310, {
      size: 32, weight: 800, font: FONTS.ui, color: '#7ee8ff', align: 'center', baseline: 'middle',
    });

    // FIX: Big bare hook question — 84px (was 68px)
    text(g, 'Which breaks first?', W * 0.5, 410, {
      size: 84, weight: 900, font: FONTS.ui, color: '#ffffff', align: 'center', baseline: 'middle',
    });

    // Single fading hairline horizontal rule
    const hr = g.createLinearGradient(140, 0, W - 140, 0);
    hr.addColorStop(0, 'rgba(255,255,255,0)');
    hr.addColorStop(0.5, 'rgba(255,255,255,0.45)');
    hr.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = hr; g.lineWidth = 2;
    g.beginPath(); g.moveTo(140, 475); g.lineTo(W - 140, 475); g.stroke();

    // FIX: 3 SEPARATE large editorial chips (not one tiny line)
    // Chip 1 — Darkness (cyan)
    const ch1A = clamp((t - 0.1) / 0.25);
    g.globalAlpha = ch1A;
    g.fillStyle = 'rgba(126,232,255,0.14)';
    g.strokeStyle = 'rgba(126,232,255,0.65)';
    g.lineWidth = 2;
    rr(g, W * 0.5 - 220, 510, 440, 70, 14); g.fill(); g.stroke();
    text(g, '☀️  DARKNESS', W * 0.5, 545, {
      size: 48, weight: 900, font: FONTS.ui, color: '#7ee8ff', align: 'center', baseline: 'middle',
    });

    // Chip 2 — Orbit Shift (amber)
    const ch2A = clamp((t - 0.25) / 0.25);
    g.globalAlpha = ch2A;
    g.fillStyle = 'rgba(251,191,36,0.14)';
    g.strokeStyle = 'rgba(251,191,36,0.65)';
    rr(g, W * 0.5 - 220, 600, 440, 70, 14); g.fill(); g.stroke();
    text(g, '🌍  ORBIT SHIFT', W * 0.5, 635, {
      size: 48, weight: 900, font: FONTS.ui, color: '#fbbf24', align: 'center', baseline: 'middle',
    });

    // Chip 3 — Panic (red)
    const ch3A = clamp((t - 0.4) / 0.25);
    g.globalAlpha = ch3A;
    g.fillStyle = 'rgba(239,68,68,0.14)';
    g.strokeStyle = 'rgba(239,68,68,0.65)';
    rr(g, W * 0.5 - 220, 690, 440, 70, 14); g.fill(); g.stroke();
    text(g, '😱  PANIC', W * 0.5, 725, {
      size: 48, weight: 900, font: FONTS.ui, color: '#f87171', align: 'center', baseline: 'middle',
    });

    g.globalAlpha = 1;

    // Clean frosted-glass circular Like tap
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 1.8;
    g.beginPath(); g.arc(W * 0.5, 820, 52, 0, Math.PI * 2); g.fill(); g.stroke();
    text(g, '👍', W * 0.5, 820, { size: 40, align: 'center', baseline: 'middle' });
    g.restore();
  },
});
