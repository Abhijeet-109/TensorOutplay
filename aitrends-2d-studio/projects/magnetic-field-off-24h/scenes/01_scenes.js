// scenes/01_scenes.js — What If Earth's Magnetic Field Shut Off for 24 Hours?
// 16 kinetic shots | 9:16 1080x1920 @ 30fps | dusk | captions: false
// Obeys: motion-doctrine, cut-the-curve, tensor-outplay-micro-detail, AGENTS.md

import {
  E, S, FONTS, clamp, lerp, prog, ease, spring, anticipationPop,
  rng, text, circle, ring, rr, backdrop, layer, cameraRig,
  talkAmount, registerShot
} from '/engine/core.js';
import {
  POSES, pose, blendPose, blinkAt, drawFigure, bigFace
} from '/engine/rig2d.js';
import { stars, fog, rings } from '/engine/fx2d.js';
import { hudHeader, radarMap } from '/engine/ui2d.js';
import { drawWidebodyJetliner } from '/engine/longform.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
import { drawDetailedSun } from '/shared_assets/sun/sun_detailed_CANONICAL.js';
import {
  drawMagnetosphere, drawAuroraSky, drawDetailedSatellite,
  drawPowerGridSubstation, drawSpinningCompass
} from '/projects/magnetic-field-off-24h/scenes/sets/_mag_assets.js';

const HERO_OUTFIT = { top: 'hoodie', color: '#1e56a0', emblem: true, shoes: true };
const JAKE_OUTFIT = { top: 'hoodie', color: '#27ae60', head: 'capBack', headColor: '#27ae60', shoes: true, emblem: false };

function spaceBg(g, t, cam, seed = 11) {
  backdrop(g, ['#040712', '#080e24', '#0b1430']);
  layer(g, cam, 0.25, () => stars(g, t, { seed, count: 160, twinkle: 1 }));
}

function cityStreetBg(g, W, H, GY, t, cam, auroraInt = 1) {
  backdrop(g, ['#060916', '#0d1832', '#132242']);
  layer(g, cam, 0.2, () => {
    stars(g, t, { seed: 33, count: 110 });
    drawAuroraSky(g, W, H, t, auroraInt, 701);
  });
  // Distant skyline silhouette
  layer(g, cam, 0.45, () => {
    const rand = rng(518);
    g.fillStyle = '#090f20';
    for (let bx = -40; bx < W + 60; bx += 92) {
      const bh = 220 + rand() * 340;
      g.fillRect(bx, GY - bh, 80, bh);
      // Warm seeded windows
      for (let wy = GY - bh + 24; wy < GY - 30; wy += 34) {
        for (let wx = bx + 14; wx < bx + 64; wx += 24) {
          if (rand() > 0.45) {
            g.fillStyle = rand() > 0.3 ? 'rgba(255, 200, 120, 0.42)' : 'rgba(126, 232, 255, 0.28)';
            g.fillRect(wx, wy, 10, 16);
          }
        }
      }
      g.fillStyle = '#090f20';
    }
    fog(g, GY - 180, 180, '#0b152d', 0.55);
  });
  // Ground sidewalk
  layer(g, cam, 1.0, () => {
    g.fillStyle = '#111827';
    g.fillRect(-100, GY, W + 200, H - GY + 200);
    g.strokeStyle = '#334155';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-100, GY); g.lineTo(W + 200, GY); g.stroke();
  });
}

// s001 (0.00–2.45): Earth's magnetic field collapses to 0%
registerShot('s001', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.09 });
    spaceBg(g, lt, cam, 12);

    const shieldP = 1 - prog(lt, 0.35, 1.45, ease.power4Out);
    layer(g, cam, 0.9, () => {
      drawMagnetosphere(g, W * 0.5, H * 0.52, 210, lt, shieldP, 0.45);
      drawDetailedEarth(g, W * 0.5, H * 0.52, 210, lt, { spinSpeed: 14 });
    });

    hudHeader(g, lt, {
      title: 'MAGNETOSPHERE',
      status: shieldP > 0.25 ? 'ACTIVE SHIELD' : 'SHIELD: 0%',
      dotColor: shieldP > 0.25 ? '#7ee8ff' : '#ef4444',
      boxed: false,
      y: 235
    });

    text(g, 'DURATION: 24:00:00', W * 0.5, 1580, {
      size: 40, weight: 800, color: '#f5be4f', align: 'center', font: FONTS.ui
    });
  }
});

// s002 (2.45–4.86): "you wouldn't burn to death." — HERO deadpan on street
registerShot('s002', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyOut', { zoom: 0.07 });
    cityStreetBg(g, W, H, GY, lt, cam, 0.45);

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: W * 0.5, y: GY, s: 1.55, facing: 1,
        pose: blendPose('stand', 'explain', prog(lt, 0.2, 0.9)),
        outfit: HERO_OUTFIT,
        expr: 'worried',
        talk: talkAmount(info.globalT),
        blink: blinkAt(lt),
        rim: { dir: [0.8, -0.5], color: '#ffc68a' },
        rim2: { dir: [-0.8, -0.4], color: '#22ff99' }
      });
    });

    hudHeader(g, lt, {
      title: 'SURFACE RADIATION',
      status: 'STILL SHIELDED',
      dotColor: '#22ff99',
      boxed: false,
      y: 235
    });
    text(g, 'ATMOSPHERE: 101.3 kPa INTACT', W * 0.5, 1715, {
      size: 32, weight: 700, color: '#7ee8ff', align: 'center', font: FONTS.ui
    });
  }
});

// s003 (4.86–7.40): "You'd walk outside and see neon-green"
registerShot('s003', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'panLeft', { panX: 70 });
    const aur = lerp(0.5, 1.25, prog(lt, 0.1, 1.6, ease.power4Out));
    cityStreetBg(g, W, H, GY, lt, cam, aur);

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: W * 0.38, y: GY, s: 1.55, facing: 1,
        pose: blendPose('stand', 'pointUp', prog(lt, 0.25, 0.95)),
        outfit: HERO_OUTFIT,
        expr: 'shocked',
        talk: talkAmount(info.globalT),
        blink: blinkAt(lt),
        look: [0.2, -0.8],
        rim: { dir: [0.8, -0.5], color: '#ffc68a' },
        rim2: { dir: [-0.8, -0.5], color: '#22ff99' }
      });
    });

    hudHeader(g, lt, {
      title: 'UPPER ATMOSPHERE',
      status: 'NEON AURORAS',
      dotColor: '#22ff99',
      boxed: false,
      y: 235
    });
  }
});

// s004 (7.40–10.20): "auroras glowing over the equator."
registerShot('s004', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.08 });
    spaceBg(g, lt, cam, 44);

    layer(g, cam, 0.9, () => {
      drawDetailedEarth(g, W * 0.5, H * 0.54, 245, lt, { spinSpeed: 14 });
      // Equatorial & global glowing green aurora ring across Earth
      const pulse = 0.7 + 0.3 * Math.sin(lt * 5);
      g.save();
      g.strokeStyle = `rgba(34, 255, 153, ${0.85 * pulse})`;
      g.lineWidth = 14;
      g.shadowColor = '#22ff99';
      g.shadowBlur = 28;
      g.beginPath();
      g.ellipse(W * 0.5, H * 0.54, 255, 58, -0.18, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = `rgba(168, 85, 247, ${0.55 * pulse})`;
      g.lineWidth = 8;
      g.beginPath();
      g.ellipse(W * 0.5, H * 0.54 - 75, 232, 46, -0.18, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    });

    hudHeader(g, lt, {
      title: 'GLOBAL SKY GLOW',
      status: 'EQUATORIAL AURORA',
      dotColor: '#22ff99',
      boxed: false,
      y: 235
    });
  }
});

// s005 (10.20–12.60): "Jake grabs his phone to film the free light show."
registerShot('s005', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.08 });
    cityStreetBg(g, W, H, GY, lt, cam, 1.15);

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: W * 0.45, y: GY, s: 1.58, facing: 1,
        pose: blendPose('stand', 'phone', prog(lt, 0.1, 0.6)),
        outfit: JAKE_OUTFIT,
        expr: 'happy',
        talk: talkAmount(info.globalT),
        blink: blinkAt(lt),
        rim: { dir: [0.8, -0.5], color: '#ffc68a' },
        rim2: { dir: [-0.8, -0.4], color: '#22ff99' }
      });
      // Glowing smartphone prop in hand
      const px = W * 0.45 + 62;
      const py = GY - 265;
      g.save();
      g.fillStyle = '#0f172a';
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 3;
      rr(g, px, py, 34, 56, 6); g.fill(); g.stroke();
      g.fillStyle = '#22ff99';
      rr(g, px + 4, py + 5, 26, 44, 3); g.fill();
      g.restore();
    });

    // Spinning compass HUD top-right
    drawSpinningCompass(g, W - 180, 420, 72, lt, 1);
    text(g, 'COMPASS: ERRATIC', W - 180, 520, {
      size: 30, weight: 800, color: '#f5be4f', align: 'center', font: FONTS.ui
    });
  }
});

// s006 (12.60–14.36): "Bad idea." — Jake bigFace realization -> scared + NO SIGNAL
registerShot('s006', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'impact', { zoom: 0.12 });
    backdrop(g, ['#070a18', '#0f172a', '#160b18']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.48, 250, {
        outfit: JAKE_OUTFIT,
        expr: lt < 0.65 ? 'realization' : 'scared',
        talk: talkAmount(info.globalT),
        blink: blinkAt(lt),
        rimColor: '#ffc68a',
        rimSide: 1,
        sway: Math.sin(lt * 7) * 5
      });
    });

    text(g, 'BAD IDEA.', W * 0.5, 1520, {
      size: 64, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title
    });
  }
});

// s007 (14.36–17.30): "Without that invisible shield, solar winds slam"
registerShot('s007', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'panRight', { panX: 90 });
    spaceBg(g, lt, cam, 77);

    layer(g, cam, 0.85, () => {
      drawDetailedSun(g, { cx: -60, cy: H * 0.52, r: 340, t: lt, igniteT: 0.35 });
      drawMagnetosphere(g, W * 0.72, H * 0.52, 160, lt, 0, 1);
    });

    hudHeader(g, lt, {
      title: 'SOLAR WIND',
      status: '500 KM/S IMPACT',
      dotColor: '#f5be4f',
      boxed: false,
      y: 235
    });
  }
});

// s008 (17.30–20.34): "straight into orbit at 500 kilometers per second."
registerShot('s008', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.1 });
    spaceBg(g, lt, cam, 88);

    layer(g, cam, 0.9, () => {
      drawMagnetosphere(g, W * 0.55, H * 0.52, 220, lt, 0, 1);
      drawDetailedEarth(g, W * 0.55, H * 0.52, 220, lt, { spinSpeed: 12 });
    });

    hudHeader(g, lt, {
      title: 'LOW EARTH ORBIT',
      status: 'ZERO DEFLECTION',
      dotColor: '#ef4444',
      boxed: false,
      y: 235
    });
  }
});

// s009 (20.34–21.85): "Satellites glitch,"
registerShot('s009', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'handheld', { shakeAmp: 6 });
    spaceBg(g, lt, cam, 99);

    layer(g, cam, 0.95, () => {
      drawDetailedSatellite(g, W * 0.5, H * 0.52, 1.45, lt, 1.0);
    });

    hudHeader(g, lt, {
      title: 'RADIATION HIT',
      status: 'BIT-FLIP GLITCH',
      dotColor: '#ef4444',
      boxed: false,
      y: 235
    });
  }
});

// s010 (21.85–23.15): "GPS dies,"
registerShot('s010', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#050814', '#0b1226', '#101830']);

    layer(g, cam, 0.95, () => {
      radarMap(g, lt, {
        x: W * 0.5 - 320, y: H * 0.5 - 260, w: 640, h: 520,
        title: 'GPS NAVIGATION',
        blips: [[0.3, 0.4], [0.7, 0.65], [0.45, 0.72]]
      });
      text(g, 'SIGNAL LOST', W * 0.5, H * 0.5 + 310, {
        size: 52, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title
      });
    });

    hudHeader(g, lt, {
      title: 'NAVIGATION',
      status: 'GPS OFFLINE',
      dotColor: '#ef4444',
      boxed: false,
      y: 235
    });
  }
});

// s011 (23.15–24.94): "planes lose navigation mid-air."
registerShot('s011', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'panRight', { panX: 80 });
    backdrop(g, ['#060916', '#0d1832', '#132242']);
    layer(g, cam, 0.25, () => drawAuroraSky(g, W, H, lt, 0.9, 911));

    layer(g, cam, 0.95, () => {
      const px = lerp(240, 820, prog(lt, 0, 1.79));
      const py = H * 0.54 + Math.sin(lt * 4) * 18;
      drawWidebodyJetliner(g, px, py, 1.55, -0.08 + Math.sin(lt * 3) * 0.06, lt, {});
    });

    hudHeader(g, lt, {
      title: 'AVIATION',
      status: 'COMMS BLACKOUT',
      dotColor: '#f5be4f',
      boxed: false,
      y: 235
    });
  }
});

// s012 (24.94–28.48): "High-voltage power grids start overheating from surging currents."
registerShot('s012', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'handheld', { shakeAmp: 5 });
    backdrop(g, ['#090612', '#1b0c18', '#241016']);
    layer(g, cam, 0.25, () => drawAuroraSky(g, W, H, lt, 0.75, 512));

    const overloadP = prog(lt, 0.2, 2.8, ease.power4Out);
    layer(g, cam, 1.0, () => {
      drawPowerGridSubstation(g, W, H, GY, lt, overloadP);
    });

    hudHeader(g, lt, {
      title: 'POWER GRID',
      status: 'GIC OVERLOAD',
      dotColor: '#ef4444',
      boxed: false,
      y: 235
    });
  }
});

// s013 (28.48–32.10): "24 hours isn't long enough to strip Earth's atmosphere."
registerShot('s013', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyOut', { zoom: 0.08 });
    spaceBg(g, lt, cam, 131);

    layer(g, cam, 0.9, () => {
      drawDetailedEarth(g, W * 0.5, H * 0.52, 235, lt, { spinSpeed: 10 });
      // Crisp blue protective atmosphere halo
      ring(g, W * 0.5, H * 0.52, 250, 8, 'rgba(56, 189, 248, 0.75)');
    });

    hudHeader(g, lt, {
      title: '24-HOUR LIMIT',
      status: 'AIR STAYS INTACT',
      dotColor: '#7ee8ff',
      boxed: false,
      y: 235
    });
    text(g, 'STRIPPING TAKES 100M+ YEARS', W * 0.5, 1600, {
      size: 32, weight: 700, color: '#94a3b8', align: 'center', font: FONTS.ui
    });
  }
});

// s014 (32.10–35.90): "Unless the sun fires a solar storm before the clock hits zero."
registerShot('s014', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.14 });
    spaceBg(g, lt, cam, 141);

    const cmeP = prog(lt, 0.25, 3.2, ease.power4Out);
    layer(g, cam, 0.9, () => {
      drawDetailedSun(g, { cx: W * 0.5, cy: H * 0.52, r: 235, t: lt, igniteT: cmeP });
      rings(g, W * 0.5, H * 0.52, lt, { count: 3, r0: 245, r1: 540, color: '#ef4444' });
    });

    hudHeader(g, lt, {
      title: 'SOLAR STORM RISK',
      status: 'CME ERUPTION',
      dotColor: '#ef4444',
      boxed: false,
      y: 235
    });
    const secsLeft = Math.max(0, 5 - Math.floor(lt * 1.3));
    text(g, `00:0${secsLeft}`, W * 0.5, 1675, {
      size: 64, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title
    });
  }
});

// s015 (35.90–38.30): "With zero warning, do you trust the grid, board that flight,"
registerShot('s015', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070b18', '#0f172a', '#1a1024']);

    layer(g, cam, 0.95, () => {
      // Top half (clipped): Grid
      g.save();
      g.beginPath(); g.rect(0, 0, W, H * 0.50); g.clip();
      drawPowerGridSubstation(g, W, H * 0.50, H * 0.47, lt, 0.85);
      g.restore();

      // Clean split divider
      g.strokeStyle = 'rgba(126, 232, 255, 0.35)';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, H * 0.50); g.lineTo(W, H * 0.50); g.stroke();

      // Bottom half: Jetliner through aurora sky
      g.save();
      g.beginPath(); g.rect(0, H * 0.50, W, H * 0.50); g.clip();
      drawWidebodyJetliner(g, lerp(280, 780, prog(lt, 0, 2.4)), H * 0.69, 1.25, -0.05, lt, {});
      g.restore();
    });

    text(g, 'GRID', W * 0.5, 310, { size: 58, weight: 900, color: '#f5be4f', align: 'center', font: FONTS.title });
    text(g, 'FLIGHT', W * 0.5, 1610, { size: 58, weight: 900, color: '#7ee8ff', align: 'center', font: FONTS.title });
  }
});

// s016 (38.30–41.50): "or go off grid?" — Zero-box editorial Question-Lock
registerShot('s016', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, info.shot.end - info.shot.start, 'dollyIn', { zoom: 0.06 });
    backdrop(g, ['#060814', '#0b1024', '#121836']);

    // Subtle orbital hairline rings behind MC (Zero-Box Editorial Luxury)
    layer(g, cam, 0.5, () => {
      ring(g, W * 0.5, H * 0.46, 330, 1.5, 'rgba(126, 232, 255, 0.16)');
      ring(g, W * 0.5, H * 0.46, 410, 1.5, 'rgba(255, 198, 138, 0.12)');
    });

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 235, {
        outfit: HERO_OUTFIT,
        expr: 'panic',
        talk: talkAmount(info.globalT),
        blink: blinkAt(lt),
        rimColor: '#ffc68a',
        rimSide: -1,
        sway: Math.sin(lt * 5) * 4
      });
    });

    // Clean bare editorial options (zero chunky alert banners)
    text(g, 'COMMENT YOUR MOVE', W * 0.5, 1400, {
      size: 30, weight: 800, color: '#7ee8ff', align: 'center', font: FONTS.ui, spacing: 4
    });
    text(g, 'GRID  ·  FLIGHT  ·  OFF-GRID', W * 0.5, 1485, {
      size: 52, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title
    });
  }
});
