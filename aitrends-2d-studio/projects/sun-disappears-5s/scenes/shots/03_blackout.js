// scenes/shots/03_blackout.js — Shots s08–s11: Minute 8 Hits -> Pitch-Black Midnight & Solar Flatline
import { registerShot, E, clamp, lerp, prog, ease, cameraRig, layer, rr, text, FONTS } from '/engine/core.js';
import { drawFigure, blinkAt, EXPR, POSES } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawDetailedSun } from '/shared_assets/sun/sun_detailed_CANONICAL.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
import { cosmicBackdrop, daylightParkBackdrop, drawCitySkyline, drawSolarFarm, measuredChip } from '../sets/_cosmic_props.js';

// s08: "Until minute 8 hits." (16.48 - 18.46s)
registerShot('s08', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 1.98, 'impact');
    cosmicBackdrop(g, W, H, t);

    const sx = 210, sy = 480, ex = 760, ey = 1220;
    const hitP = prog(t, 0.1, 1.15, ease.power4In);

    layer(g, cam, 0.85, () => {
      drawDetailedSun(g, { cx: sx, cy: sy, r: 130, t, vanishT: 1, showWind: false });
      drawDetailedEarth(g, ex, ey, 170, t, { startLon: 15, spinSpeed: 12 });

      // Final photon wavefront slamming into Earth
      const waveR = lerp(220, 960, hitP);
      g.strokeStyle = `rgba(253, 224, 71, ${clamp(1 - hitP * 0.45)})`;
      g.lineWidth = 8;
      g.beginPath(); g.arc(sx, sy, waveR, 0, Math.PI * 2); g.stroke();
    });

    hudHeader(g, t, {
      title: 'LIGHT WAVEFRONT',
      status: hitP > 0.85 ? '08:19 · IMPACT' : '08:18 · INCOMING',
      y: 225, dotColor: hitP > 0.85 ? '#ef4444' : '#fbbf24', boxed: false,
    });
    measuredChip(g, 'FINAL PHOTONS PASSING EARTH', W * 0.5, 1620, {
      size: 32, color: '#fca5a5', border: 'rgba(239,68,68,0.45)',
    });
  },
});

// s09: "Instantly, noon turns into pitch-black midnight." (18.46 - 21.80s)
registerShot('s09', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 3.34, 'handheld');
    // Snap from bright noon (0) to pitch-black midnight (1) in 0.18s right on "Instantly"
    const darkT = prog(t, 0.08, 0.28, ease.expoOut);

    layer(g, cam, 0.4, () => daylightParkBackdrop(g, W, H, GY, t, darkT));
    layer(g, cam, 0.65, () => drawCitySkyline(g, W, H, GY, t, { darkT, blackout: 0.2 }));

    layer(g, cam, 1.0, () => {
      const mcX = 360 + Math.sin(t * 3.1) * 5;
      const jakeX = 730 - Math.sin(t * 2.8) * 6;

      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(mcX, GY + 2, 70, 11, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(jakeX, GY + 2, 70, 11, 0, 0, Math.PI * 2); g.fill();

      // FIX: MC shows WORRIED from the very start (not smiling!), then SHOCKED when dark hits
      drawFigure(g, {
        outfit: HERO, x: mcX, y: GY, s: 1.85, facing: 1,
        expr: darkT > 0.4 ? EXPR.shocked : EXPR.worried,
        blink: blinkAt(t),
        pose: darkT > 0.4 ? POSES.handsOnHead : POSES.talk,
        talk: darkT > 0.4 ? 0 : 0.5,
        rimColor: darkT > 0.4 ? '#7ee8ff' : '#ffaa00',
      });
      // JAKE: also worried from start, then panics in blackout
      drawFigure(g, {
        outfit: JAKE, x: jakeX, y: GY, s: 1.85, facing: -1,
        expr: darkT > 0.4 ? EXPR.scared : EXPR.worried,
        blink: blinkAt(t + 0.5),
        pose: darkT > 0.4 ? POSES.shrug : POSES.explain,
        talk: darkT > 0.4 ? 0 : 0.4,
        rimColor: darkT > 0.4 ? '#7ee8ff' : '#ffaa00',
      });
    });

    hudHeader(g, t, {
      title: '12:00 PM NOON',
      status: darkT > 0.5 ? '0.001 LUX · PITCH BLACK' : '100,000 LUX',
      y: 225, dotColor: darkT > 0.5 ? '#7ee8ff' : '#ffffff', boxed: false,
    });
  },
});

// s10: "Stars snap on across the sky." (21.80 - 24.10s)
registerShot('s10', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 2.30, 'dollyOut');
    const starPop = prog(t, 0.20, 0.85, ease.power4Out);
    cosmicBackdrop(g, W, H, t, { starAlpha: lerp(0.35, 1.0, starPop) });

    layer(g, cam, 0.65, () => drawCitySkyline(g, W, H, GY + 280, t, { darkT: 1, blackout: 0.4 }));
    hudHeader(g, t, { title: 'NOON SKY', status: 'MILKY WAY VISIBLE', y: 225, dotColor: '#bae6fd', boxed: false });
    measuredChip(g, 'ATMOSPHERIC SCATTERING · ZERO', W * 0.5, 1835, {
      size: 32, color: '#a5b4fc', border: 'rgba(165,180,252,0.45)',
    });
  },
});

// s11: "Every solar panel on Earth flatlines at once." (24.10 - 27.38s)
registerShot('s11', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 3.28, 'dollyIn');
    const deadT = prog(t, 1.15, 1.75, ease.power4Out);

    cosmicBackdrop(g, W, H, t);
    layer(g, cam, 0.85, () => drawSolarFarm(g, W, H, GY, t, deadT));

    // FIX §10 issue 5: Move bars DOWN to y=1500 so they NEVER cover solar panels
    // Solar panels sit roughly y=800–1350, bars start at y=1500 for safe clearance
    const fill1 = prog(t, 0.15, 1.00, ease.power4Out);
    const fill2 = deadT > 0.05 ? lerp(1, 0, deadT) : fill1;
    const bx = 140, bw = W - 280;

    g.save();
    g.fillStyle = 'rgba(11,18,34,0.92)';
    rr(g, bx - 30, 1500, bw + 60, 280, 18); g.fill();
    g.strokeStyle = 'rgba(148,163,184,0.35)'; g.lineWidth = 2; g.stroke();

    text(g, 'NORMAL DAY OUTPUT · 100%', bx, 1548, { size: 30, weight: 800, font: FONTS.ui, color: '#86efac', align: 'left' });
    g.fillStyle = '#1e293b'; rr(g, bx, 1576, bw, 34, 8); g.fill();
    g.fillStyle = '#22c55e'; rr(g, bx, 1576, bw * fill1, 34, 8); g.fill();

    const livePct = Math.round(fill2 * 100);
    text(g, `LIVE SOLAR GRID · ${livePct} MW`, bx, 1660, { size: 30, weight: 800, font: FONTS.ui, color: deadT > 0.5 ? '#fca5a5' : '#fde047', align: 'left' });
    g.fillStyle = '#1e293b'; rr(g, bx, 1686, bw, 34, 8); g.fill();
    g.fillStyle = deadT > 0.5 ? '#ef4444' : '#fbbf24';
    rr(g, bx, 1686, Math.max(18, bw * fill2), 34, 8); g.fill();
    g.restore();

    hudHeader(g, t, {
      title: 'GLOBAL SOLAR GRID',
      status: deadT > 0.5 ? 'FLATLINE · 0 MW' : 'ONLINE',
      y: 225, dotColor: deadT > 0.5 ? '#ef4444' : '#22c55e', boxed: false,
    });
  },
});
