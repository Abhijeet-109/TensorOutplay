// scenes/shots/05_snapback.js — Shots s17–s19: Violent Solar Re-Ignition, Auroras & Orbit Shift
import { registerShot, E, clamp, lerp, prog, ease, cameraRig, layer, text, FONTS } from '/engine/core.js';
import { realisticFire } from '/engine/fx2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawDetailedSun } from '/shared_assets/sun/sun_detailed_CANONICAL.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
import { cosmicBackdrop, drawAuroraSky, drawCitySkyline, measuredChip } from '../sets/_cosmic_props.js';

// s17: "Five seconds later, the sun snaps back," (40.02 - 42.40s)
registerShot('s17', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.38, 'impact');
    cosmicBackdrop(g, W, H, t);

    // Snap-back ignition at t = 1.05s ("snaps back")
    const snapP = prog(t, 0.95, 2.25, ease.expoOut);
    const vanishT = t < 0.95 ? 1 : 0;

    layer(g, cam, 0.9, () => {
      drawDetailedSun(g, {
        cx: W * 0.5, cy: H * 0.50, r: 235, t,
        vanishT, igniteT: snapP, showWind: true,
      });
    });

    hudHeader(g, t, {
      title: 'T+05.00 SECONDS',
      status: snapP > 0.05 ? 'SOLAR RE-IGNITION' : '05.00s REACHED',
      y: 225, dotColor: snapP > 0.05 ? '#fde047' : '#7ee8ff', boxed: false,
    });
  },
});

// s18: "unleashing a violent magnetic shockwave across the sky" (42.40 - 45.64s)
registerShot('s18', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 3.24, 'panRight');
    cosmicBackdrop(g, W, H, t);

    const auroraP = prog(t, 0.15, 2.20, ease.power3Out);
    layer(g, cam, 0.45, () => drawAuroraSky(g, W, H, t, auroraP));
    layer(g, cam, 0.75, () => drawCitySkyline(g, W, H, GY, t, { darkT: 1, blackout: 0.35 }));

    // Magnetic shockwave arc sweeping sky
    layer(g, cam, 0.95, () => {
      const sy = lerp(350, 920, prog(t, 0.2, 2.8, ease.power2Out));
      g.strokeStyle = 'rgba(34, 211, 238, 0.65)';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, sy);
      g.quadraticCurveTo(W * 0.5, sy - 140, W, sy);
      g.stroke();
    });

    hudHeader(g, t, { title: 'GEOMAGNETIC STORM', status: 'GLOBAL AURORAS', y: 225, dotColor: '#34d399', boxed: false });
    measuredChip(g, 'MAGNETOSPHERE SHOCKWAVE', W * 0.5, 1835, {
      size: 32, color: '#6ee7b7', border: 'rgba(52,211,153,0.45)',
    });
  },
});

// s19: "and permanently shifting Earth's orbit." (45.64 - 48.16s)
registerShot('s19', {
  draw(g, t, info) {
    const { W, H } = E;
    const cam = cameraRig(t, 2.52, 'dollyOut');
    cosmicBackdrop(g, W, H, t);

    const cx = W * 0.5, cy = H * 0.50;
    const shiftP = prog(t, 0.20, 2.00, ease.power4Out);

    layer(g, cam, 0.85, () => {
      g.save();

      // FIX: OLD orbit — thick dashed cyan, clearly labeled
      g.strokeStyle = 'rgba(126, 232, 255, 0.60)';
      g.lineWidth = 4;
      g.setLineDash([14, 10]);
      g.beginPath(); g.arc(cx, cy, 330, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);

      // OLD ORBIT label
      text(g, 'OLD ORBIT', cx + 345, cy - 115, {
        size: 28, weight: 800, font: FONTS.ui, color: '#7ee8ff', align: 'left',
      });

      // NEW orbit — solid amber ellipse, animates from old orbit position
      const newCX = cx + 38 * shiftP;
      const newCY = cy - 22 * shiftP;
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 5;
      g.shadowBlur = 12;
      g.shadowColor = '#fbbf24';
      g.beginPath();
      g.ellipse(newCX, newCY, 375, 318, 0.2, 0, Math.PI * 2);
      g.stroke();
      g.shadowBlur = 0;

      // NEW ORBIT label (only appears after shift starts)
      if (shiftP > 0.25) {
        const labelAlpha = clamp((shiftP - 0.25) / 0.3);
        g.globalAlpha = labelAlpha;
        text(g, `NEW ORBIT +149 KM`, newCX + 390, newCY + 85, {
          size: 28, weight: 800, font: FONTS.ui, color: '#fde047', align: 'left',
        });
        g.globalAlpha = 1;
      }

      // Earth dot travelling along the NEW orbit
      const eAngle = 0.4 + t * 0.22;
      drawDetailedEarth(g,
        newCX + 375 * Math.cos(eAngle),
        newCY + 318 * Math.sin(eAngle),
        72, t, { startLon: 0, spinSpeed: 14 }
      );

      drawDetailedSun(g, { cx, cy, r: 92, t, showWind: true });
      g.restore();
    });

    hudHeader(g, t, { title: 'NEW ELLIPTICAL PATH', status: '+149 KM OFFSET', y: 225, dotColor: '#fbbf24', boxed: false });
    measuredChip(g, 'PERMANENT ORBITAL SHIFT', W * 0.5, 1620, {
      size: 32, color: '#fde047', border: 'rgba(251,191,36,0.45)',
    });
  },
});
