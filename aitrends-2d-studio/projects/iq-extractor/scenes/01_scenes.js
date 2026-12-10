// scenes/01_scenes.js — The IQ Extractor (Comedy + Countdown Dilemma)
// 20 kinetic shots | 9:16 1080x1920 @ 45fps (~2,048 frames) | dusk | captions: false
// Canonical HERO & JAKE + cityVertical + anatomy.js + micro-detailed comedy props

import {
  E, FONTS, clamp, lerp, prog, ease, rng,
  text, circle, ring, rr, seg, backdrop, layer, cameraRig,
  talkAmount, registerShot
} from '/engine/core.js';
import {
  POSES, blendPose, blinkAt, drawFigure, bigFace
} from '/engine/rig2d.js';
import { fog, rings } from '/engine/fx2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { HERO, JAKE } from '/project/scenes/cast.js';
import { cityVertical } from '/shared_assets/city/city_vertical_CANONICAL.js';
import {
  drawIQDial, drawExamRoom, drawMicrowaveGag, drawSoupForkGag
} from '/project/scenes/sets/_iq_assets.js';

// s001 (0.00–2.40): Glowing IQ dial appears
registerShot('s001', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.40, 'dollyIn', { zoom: 0.09 });
    backdrop(g, ['#050814', '#0b1428', '#111e38']);

    layer(g, cam, 0.95, () => {
      drawIQDial(g, W * 0.5, H * 0.52, 220, lt, 100, 0);
    });

    hudHeader(g, lt, { title: 'BRAIN TRANSFER', status: 'IQ EXTRACTOR', dotColor: '#38bdf8', boxed: false, y: 235 });
  }
});

// s002 (2.40–4.08): "from anyone you touch."
registerShot('s002', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.68, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#060a18', '#0d172e', '#132240']);
    layer(g, cam, 0.4, () => cityVertical(g, lt, cam, { alpha: 0.45 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#0f172a'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, {
        x: 370, y: GY, s: 1.55, facing: 1,
        pose: POSES.point, outfit: HERO, expr: 'determined',
        talk: talkAmount(info.globalT), blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#7ee8ff' }
      });
      drawFigure(g, {
        x: 710, y: GY, s: 1.55, facing: -1,
        pose: POSES.stand, outfit: JAKE, expr: 'happy',
        blink: blinkAt(lt, 2.8), rim: { dir: [0.8, -0.5], color: '#ffc68a' }
      });
    });

    hudHeader(g, lt, { title: 'RULE', status: 'TOUCH TO EXTRACT', dotColor: '#7ee8ff', boxed: false, y: 235 });
  }
});

// s003 (4.08–5.98): "Keep it or give it away."
registerShot('s003', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.90, 'dollyOut', { zoom: 0.07 });
    backdrop(g, ['#060916', '#0c1428', '#141e38']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.48, 225, {
        outfit: HERO, expr: 'thinking', talk: talkAmount(info.globalT), blink: blinkAt(lt), rimColor: '#7ee8ff'
      });
      text(g, 'KEEP IT   OR   GIVE IT?', W * 0.5, 1490, { size: 46, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    });
  }
});

// s004 (5.98–7.80): "You tap your best friend Jake."
registerShot('s004', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.82, 'panLeft', { panX: 50 });
    backdrop(g, ['#080d1c', '#101c36', '#182a4e']);
    layer(g, cam, 0.4, () => cityVertical(g, lt, cam, { alpha: 0.4 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#0f172a'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, {
        x: 410, y: GY, s: 1.55, facing: 1,
        pose: POSES.point, outfit: HERO, expr: 'smirk',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      drawFigure(g, {
        x: 660, y: GY, s: 1.55, facing: -1,
        pose: POSES.wave, outfit: JAKE, expr: 'happy',
        blink: blinkAt(lt, 2.9), rim: { dir: [0.8, -0.5], color: '#ffc68a' }
      });
      if (lt > 0.9) rings(g, 540, GY - 250, lt - 0.9, { count: 2, r0: 20, r1: 180, color: '#fbbf24' });
    });

    hudHeader(g, lt, { title: 'TARGET: JAKE', status: 'TRANSFER INITIATED', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s005 (7.80–11.02): "Boom! 50 IQ points jump straight into your brain."
registerShot('s005', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 3.22, 'dollyIn', { zoom: 0.1 });
    backdrop(g, ['#090f1e', '#141e36', '#241e12']);

    const iqNow = lerp(100, 150, prog(lt, 0.2, 2.2, ease.power4Out));
    layer(g, cam, 0.95, () => {
      drawHumanAnatomyLayer(g, 'xray', W * 0.5, H * 0.63, 1.02, lt, {});
      drawIQDial(g, W * 0.5, 505, 110, lt, iqNow, 0);
    });

    hudHeader(g, lt, { title: 'NEURAL SURGE', status: '+50 IQ GAINED', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s006 (11.02–12.60): "You ace every exam."
registerShot('s006', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.58, 'dollyOut', { zoom: 0.07 });
    layer(g, cam, 0.95, () => drawExamRoom(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: W * 0.5, y: GY, s: 1.52, facing: 1,
        pose: POSES.cheer, outfit: HERO, expr: 'joy',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#22ff99' }
      });
    });

    hudHeader(g, lt, { title: '150 IQ GENIUS', status: '100% EVERY EXAM', dotColor: '#22ff99', boxed: false, y: 235 });
  }
});

// s007 (12.60–14.96): "Build a startup. Everything clicks."
registerShot('s007', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.36, 'panRight', { panX: 70 });
    backdrop(g, ['#0d182e', '#1a2d4c', '#2b3f5e']);
    layer(g, cam, 0.4, () => cityVertical(g, lt, cam, { alpha: 0.55 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#111827'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, {
        x: W * 0.42, y: GY, s: 1.54, facing: 1,
        pose: POSES.explain, outfit: HERO, expr: 'happy',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      // Rising stock chart hologram
      rr(g, 560, GY - 480, 380, 260, 14);
      g.fillStyle = 'rgba(15, 23, 42, 0.85)'; g.fill();
      g.strokeStyle = '#22ff99'; g.lineWidth = 3; g.stroke();
      seg(g, [[600, GY - 270], [680, GY - 310], [760, GY - 340], [880, GY - 440]], 7, '#22ff99');
      text(g, 'STARTUP: $1B', 750, GY - 250, { size: 30, weight: 900, color: '#22ff99', align: 'center', font: FONTS.ui });
    });

    hudHeader(g, lt, { title: 'GENIUS ERA', status: 'EVERYTHING CLICKS', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s008 (14.96–16.26): "Then you look at Jake."
registerShot('s008', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.30, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070a16', '#0e1428', '#181424']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.48, 225, {
        outfit: HERO, expr: 'realization', blink: blinkAt(lt), rimColor: '#ffc68a'
      });
    });

    hudHeader(g, lt, { title: 'MEANWHILE...', status: 'LOOK AT JAKE', dotColor: '#f5be4f', boxed: false, y: 235 });
  }
});

// s009 (16.26–18.52): "He is sitting at 50 IQ."
registerShot('s009', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.26, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#080c18', '#11182c', '#1c1220']);

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#0f172a'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      // Heavy glass storefront door with "PULL" sign while Jake pushes it!
      g.fillStyle = 'rgba(56, 189, 248, 0.18)';
      g.strokeStyle = '#64748b'; g.lineWidth = 6;
      rr(g, 580, GY - 540, 260, 540, 8); g.fill(); g.stroke();
      rr(g, 635, GY - 420, 150, 62, 8); g.fillStyle = '#ef4444'; g.fill();
      text(g, 'PULL', 710, GY - 388, { size: 38, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });

      drawFigure(g, {
        x: 470, y: GY, s: 1.55, facing: 1,
        pose: POSES.point, outfit: JAKE, expr: 'confused',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ef4444' }
      });
      drawIQDial(g, 240, 480, 115, lt, 50, 0);
    });

    hudHeader(g, lt, { title: 'SIDE EFFECT', status: 'JAKE: 50 IQ', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s010 (18.52–21.24): "One rule. You cannot refill him from strangers."
registerShot('s010', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.72, 'handheld', { shakeAmp: 4 });
    backdrop(g, ['#070a16', '#12182c', '#1f101e']);

    layer(g, cam, 1.0, () => {
      rr(g, W * 0.5 - 240, H * 0.52 - 170, 480, 340, 18);
      g.fillStyle = '#1e293b'; g.fill(); g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.stroke();
      text(g, 'STRANGERS: +0 IQ', W * 0.5, H * 0.52, { size: 42, weight: 900, color: '#e2e8f0', align: 'center', font: FONTS.ui });
      seg(g, [[W * 0.5 - 190, H * 0.52 - 120], [W * 0.5 + 190, H * 0.52 + 120]], 16, '#ef4444');
      seg(g, [[W * 0.5 + 190, H * 0.52 - 120], [W * 0.5 - 190, H * 0.52 + 120]], 16, '#ef4444');
    });

    hudHeader(g, lt, { title: 'RULE #1', status: 'NO REFILLS', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s011 (21.24–23.20): "You cannot split it back slowly."
registerShot('s011', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.96, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070914', '#121528', '#20101c']);

    layer(g, cam, 1.0, () => {
      drawIQDial(g, W * 0.5, H * 0.52, 185, lt, 150, 0.8);
      seg(g, [[W * 0.5 - 160, H * 0.52 - 160], [W * 0.5 + 160, H * 0.52 + 160]], 16, '#ef4444');
      seg(g, [[W * 0.5 + 160, H * 0.52 - 160], [W * 0.5 - 160, H * 0.52 + 160]], 16, '#ef4444');
    });

    hudHeader(g, lt, { title: 'RULE #2', status: 'ALL OR NOTHING', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s012 (23.20–25.96): "Jake just tried to microwave ice cream with a lid on."
registerShot('s012', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.76, 'handheld', { shakeAmp: 5 });
    layer(g, cam, 0.95, () => drawMicrowaveGag(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 250, y: GY, s: 1.54, facing: 1,
        pose: POSES.cheer, outfit: JAKE, expr: 'happy',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fde047' }
      });
    });

    hudHeader(g, lt, { title: '50 IQ MOMENT', status: 'MICROWAVE ICE CREAM', dotColor: '#f5be4f', boxed: false, y: 235 });
  }
});

// s013 (25.96–28.36): "A billion dollar offer sits in your inbox."
registerShot('s013', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.40, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#071214', '#0e2422', '#14332a']);

    layer(g, cam, 1.0, () => {
      rr(g, 130, 560, W - 260, 420, 24);
      g.fillStyle = '#0f172a'; g.fill(); g.strokeStyle = '#22ff99'; g.lineWidth = 5; g.stroke();
      text(g, 'NEW EMAIL · OFFER', W * 0.5, 650, { size: 34, weight: 800, color: '#94a3b8', align: 'center', font: FONTS.ui });
      text(g, '$1,000,000,000', W * 0.5, 790, { size: 84, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
      text(g, 'SIGN CONTRACT NOW', W * 0.5, 895, { size: 32, weight: 800, color: '#fbbf24', align: 'center', font: FONTS.ui });
    });

    hudHeader(g, lt, { title: 'OPTION A', status: '$1 BILLION OFFER', dotColor: '#22ff99', boxed: false, y: 235 });
  }
});

// s014 (28.36–32.22): "Or your best friend smiling with a fork in his soup."
registerShot('s014', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 3.86, 'dollyIn', { zoom: 0.07 });
    layer(g, cam, 0.9, () => drawSoupForkGag(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 290, y: GY, s: 1.54, facing: 1,
        pose: POSES.holdFront, outfit: JAKE, expr: 'smile',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ffc68a' }
      });
    });

    hudHeader(g, lt, { title: 'OPTION B', status: 'FORK IN HIS SOUP', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s015 (32.22–33.74): "The dial starts locking."
registerShot('s015', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.52, 'impact', { zoom: 0.12 });
    backdrop(g, ['#12050b', '#220914', '#300b1a']);

    layer(g, cam, 1.0, () => {
      drawIQDial(g, W * 0.5, H * 0.52, 230, lt, 150, 1);
    });

    hudHeader(g, lt, { title: 'TIMER ACTIVE', status: 'DIAL LOCKING', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s016 (33.74–35.90): "Ten, nine, eight..."
registerShot('s016', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.16, 'dollyIn', { zoom: 0.09 });
    backdrop(g, ['#0d050c', '#1a0814', '#280b1a']);

    const num = 10 - Math.min(2, Math.floor(lt / 0.72));
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.44, 215, { outfit: HERO, expr: 'panic', blink: blinkAt(lt), rimColor: '#ef4444' });
      text(g, `${num}`, W * 0.5, 1460, { size: 175, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s017 (35.90–38.40): "Keep your genius. Or save Jake."
registerShot('s017', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.50, 'handheld', { shakeAmp: 5 });
    backdrop(g, ['#0a0612', '#170a1c', '#240c22']);

    layer(g, cam, 1.0, () => {
      if (lt < 1.25) {
        bigFace(g, W * 0.5, H * 0.46, 220, { outfit: HERO, expr: 'determined', rimColor: '#fbbf24' });
        text(g, 'KEEP 150 IQ', W * 0.5, 1470, { size: 54, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
      } else {
        bigFace(g, W * 0.5, H * 0.46, 220, { outfit: JAKE, expr: 'smile', rimColor: '#22ff99' });
        text(g, 'OR SAVE JAKE', W * 0.5, 1470, { size: 54, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
      }
    });
  }
});

// s018 (38.40–40.58): "Three. Two. One."
registerShot('s018', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.18, 'dollyIn', { zoom: 0.13 });
    backdrop(g, ['#10040a', '#240712', '#38091a']);

    const num = 3 - Math.min(2, Math.floor(lt / 0.72));
    layer(g, cam, 1.0, () => {
      drawIQDial(g, W * 0.5, H * 0.42, 180, lt, 150, 1);
      text(g, `${num}`, W * 0.5, 1450, { size: 190, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s019 (40.58–43.00): "Send this to the friend who needs"
registerShot('s019', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.42, 'dollyIn', { zoom: 0.06 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.42, 215, {
        outfit: JAKE, expr: 'confused', talk: 0, blink: blinkAt(lt), rimColor: '#fbbf24'
      });
    });

    text(g, 'KEEP +50 IQ?', W * 0.25, 1280, { size: 50, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, '150 IQ · $1B OFFER', W * 0.25, 1342, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });
    text(g, 'OR GIVE BACK', W * 0.75, 1280, { size: 50, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    text(g, 'SAVE JAKE FROM 50 IQ', W * 0.75, 1342, { size: 28, weight: 700, color: '#86efac', align: 'center', font: FONTS.ui });
  }
});

// s020 (43.00–45.50): "urgent plus 50 IQ most." (Binary Choice + DM Share Roast Lock)
registerShot('s020', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.50, 'dollyIn', { zoom: 0.05 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    layer(g, cam, 0.5, () => {
      ring(g, W * 0.5, H * 0.40, 310, 1.5, 'rgba(251, 191, 36, 0.22)');
      ring(g, W * 0.5, H * 0.40, 390, 1.5, 'rgba(34, 255, 153, 0.22)');
    });

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.40, 215, {
        outfit: HERO, expr: 'panic', talk: talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#ffc68a', sway: Math.sin(lt * 5) * 4
      });
    });

    text(g, 'KEEP +50 IQ?', W * 0.25, 1280, { size: 50, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, '150 IQ · $1B OFFER', W * 0.25, 1342, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });

    text(g, 'OR GIVE BACK', W * 0.75, 1280, { size: 50, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    text(g, 'SAVE JAKE FROM 50 IQ', W * 0.75, 1342, { size: 28, weight: 700, color: '#86efac', align: 'center', font: FONTS.ui });

    const pulse = 0.75 + 0.25 * Math.sin(lt * 6);
    text(g, 'SEND TO A FRIEND WHO NEEDS +50 IQ', W * 0.5, 1505, {
      size: 36, weight: 900, color: `rgba(255,255,255,${pulse})`, align: 'center', font: FONTS.ui
    });
  }
});
