// scenes/01_scenes.js — The Silent Cure Pill (Countdown Dilemma)
// 20 kinetic shots | 9:16 1080x1920 @ 45fps (~2,093 frames) | dusk | captions: false
// Canonical imports + micro-detailed Mom character + earshot SFX

import {
  E, FONTS, clamp, lerp, prog, ease, rng,
  text, circle, ring, rr, seg, backdrop, layer, cameraRig,
  talkAmount, registerShot
} from '/engine/core.js';
import {
  POSES, blendPose, walkPose, blinkAt, drawFigure, bigFace
} from '/engine/rig2d.js';
import { fog, rings } from '/engine/fx2d.js';
import { hudHeader, ecgMonitor } from '/engine/ui2d.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { HERO, DOC } from '/project/scenes/cast.js';
import { cityVertical } from '/shared_assets/city/city_vertical_CANONICAL.js';
import { drawMother, drawMotherBigFace } from '/shared_assets/cast/mother_CANONICAL.js';
import {
  drawGlowPill, drawHospitalRoom, drawDinnerMemory
} from '/project/scenes/sets/_pill_assets.js';

// Persistent dilemma countdown clock badge (top-right safe corner)
function persistentClock(g, secsLeft, danger = false) {
  const col = danger ? '#ef4444' : '#f5be4f';
  text(g, danger ? `00:0${Math.max(0, secsLeft)}` : '24:00', E.W - 140, 210, {
    size: 36, weight: 900, color: col, align: 'center', font: FONTS.ui
  });
}

// s001 (0.00–2.40): Doctors hand you one white pill
registerShot('s001', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.40, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#060c18', '#0c182c', '#12223c']);

    layer(g, cam, 0.9, () => drawHospitalRoom(g, W, H, GY, lt, { momInBed: true, momExpr: 'sad' }));
    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 280, y: GY, s: 1.50, facing: 1,
        pose: POSES.point, outfit: DOC, expr: 'determined',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#7ee8ff' }
      });
      drawFigure(g, {
        x: 560, y: GY, s: 1.50, facing: -1,
        pose: POSES.holdFront, outfit: HERO, expr: 'worried',
        talk: talkAmount(info.globalT), blink: blinkAt(lt, 3.1),
        rim: { dir: [0.8, -0.5], color: '#ffc68a' }
      });
      // Glowing pill between hands
      drawGlowPill(g, 415, GY - 235, 0.24, lt, { showScratch: false });
    });

    hudHeader(g, lt, { title: 'EXPERIMENTAL CURE', status: '1 PILL = 30 YEARS', dotColor: '#7ee8ff', boxed: false, y: 235 });
  }
});

// s002 (2.40–3.82): that cures your mother forever.
registerShot('s002', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.42, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#07101f', '#0d1c34', '#132846']);

    layer(g, cam, 1.0, () => {
      drawMotherBigFace(g, W * 0.5, H * 0.50, 235, {
        expr: 'loving', blink: blinkAt(lt), rimColor: '#ffc68a', tear: true
      });
    });

    hudHeader(g, lt, { title: 'PATIENT', status: 'YOUR MOTHER', dotColor: '#93c5fd', boxed: false, y: 235 });
  }
});

// s003 (3.82–5.32): Notice the scratch.
registerShot('s003', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.50, 'dollyIn', { zoom: 0.14 });
    backdrop(g, ['#050814', '#0b1224', '#101830']);

    layer(g, cam, 1.0, () => {
      drawGlowPill(g, W * 0.5, H * 0.52, 1.65, lt, { flipP: 0, showScratch: true });
    });

    hudHeader(g, lt, { title: 'CAPSULE DETAIL', status: 'NOTICE THE SCRATCH', dotColor: '#f5be4f', boxed: false, y: 235 });
  }
});

// s004 (5.32–7.28): 30 healthy years.
registerShot('s004', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.96, 'dollyOut', { zoom: 0.08 });
    backdrop(g, ['#1a1106', '#2e1d0a', '#42280d']);

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: W * 0.5, y: GY, s: 1.58, facing: 1,
        pose: blendPose('stand', 'cheer', prog(lt, 0.1, 0.9)),
        outfit: HERO, expr: 'happy', talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rim: { dir: [0.8, -0.5], color: '#fbbf24' }
      });
    });

    hudHeader(g, lt, { title: 'THE PROMISE', status: '+30 HEALTHY YEARS', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s005 (7.28–9.64): One swallow erases her illness.
registerShot('s005', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.36, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#06131a', '#0c2430', '#123240']);

    layer(g, cam, 0.95, () => {
      drawHumanAnatomyLayer(g, 'organs', W * 0.5, H * 0.54, 1.15, lt, {});
      rings(g, W * 0.5, H * 0.48, lt, { count: 3, r0: 40, r1: 280, color: '#22ff99' });
    });

    hudHeader(g, lt, { title: 'CELLULAR REPAIR', status: 'ILLNESS ERASED', dotColor: '#22ff99', boxed: false, y: 235 });
  }
});

// s006 (9.64–11.26): You picture her laughing at dinner,
registerShot('s006', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.62, 'panLeft', { panX: 45 });
    layer(g, cam, 0.9, () => drawDinnerMemory(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawMother(g, {
        x: 340, y: GY, s: 1.48, facing: 1,
        pose: POSES.talk, expr: 'joy', talk: 0.8, blink: blinkAt(lt), rimColor: '#fbbf24'
      });
      drawFigure(g, {
        x: 740, y: GY, s: 1.50, facing: -1,
        pose: POSES.cheer, outfit: HERO, expr: 'happy',
        blink: blinkAt(lt, 2.9), rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
    });

    hudHeader(g, lt, { title: 'FUTURE MEMORY', status: 'LAUGHING AT DINNER', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s007 (11.26–14.50): walking pain-free, finally growing old.
registerShot('s007', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 3.24, 'panRight', { panX: 85 });
    backdrop(g, ['#1b1208', '#33200d', '#472d12']);
    layer(g, cam, 0.45, () => cityVertical(g, lt, cam, { alpha: 0.45 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#1f1610';
      g.fillRect(-100, GY, W + 200, H - GY + 200);
      const walkX = lerp(340, 620, prog(lt, 0, 3.24));
      drawMother(g, {
        x: walkX - 90, y: GY, s: 1.48, facing: 1,
        pose: walkPose(lt * 1.4), expr: 'smile', blink: blinkAt(lt), rimColor: '#fbbf24'
      });
      drawFigure(g, {
        x: walkX + 90, y: GY, s: 1.50, facing: 1,
        pose: walkPose(lt * 1.4 + 0.5), outfit: HERO, expr: 'smile',
        blink: blinkAt(lt, 3.0), rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
    });

    hudHeader(g, lt, { title: 'FUTURE MEMORY', status: 'PAIN-FREE TOGETHER', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s008 (14.50–16.14): Then you flip the pill over.
registerShot('s008', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.64, 'dollyIn', { zoom: 0.1 });
    backdrop(g, ['#060814', '#0e1326', '#1b0f1e']);

    const flipP = prog(lt, 0.25, 1.45, ease.power4Out);
    layer(g, cam, 1.0, () => {
      drawGlowPill(g, W * 0.5, H * 0.52, 1.60, lt, { flipP, auraColor: '#ef4444' });
    });

    hudHeader(g, lt, { title: 'WAIT...', status: 'FLIP THE PILL', dotColor: '#f5be4f', boxed: false, y: 235 });
  }
});

// s009 (16.14–18.04): Your name is carved on the back.
registerShot('s009', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.90, 'impact', { zoom: 0.12 });
    backdrop(g, ['#09050c', '#180a16', '#260d1c']);

    layer(g, cam, 1.0, () => {
      drawGlowPill(g, W * 0.5, H * 0.52, 1.85, lt, { flipP: 1, label: 'YOU', auraColor: '#ef4444' });
    });

    hudHeader(g, lt, { title: 'CARVED IN RED', status: 'YOUR OWN NAME', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s010 (18.04–20.18): One rule, no half doses.
registerShot('s010', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.14, 'handheld', { shakeAmp: 4 });
    backdrop(g, ['#070a16', '#12182c', '#1c1020']);

    layer(g, cam, 1.0, () => {
      drawGlowPill(g, W * 0.5, H * 0.52, 1.45, lt, { flipP: 0, showScratch: false, auraColor: '#ef4444' });
      // Dashed cut line + red X
      seg(g, [[W * 0.5, H * 0.52 - 140], [W * 0.5, H * 0.52 + 140]], 5, '#f5be4f');
      seg(g, [[W * 0.5 - 160, H * 0.52 - 140], [W * 0.5 + 160, H * 0.52 + 140]], 16, '#ef4444');
      seg(g, [[W * 0.5 + 160, H * 0.52 - 140], [W * 0.5 - 160, H * 0.52 + 140]], 16, '#ef4444');
    });

    hudHeader(g, lt, { title: 'RULE #1', status: 'NO HALF DOSES', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s011 (20.18–22.88): No recordings can rebuild what it wipes.
registerShot('s011', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.70, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070914', '#101528', '#1b1122']);

    layer(g, cam, 1.0, () => {
      // Polaroid / Video card crossed out
      rr(g, W * 0.5 - 220, H * 0.52 - 190, 440, 380, 18);
      g.fillStyle = '#1e293b'; g.fill();
      g.strokeStyle = '#64748b'; g.lineWidth = 4; g.stroke();
      text(g, 'REC  ●  FAMILY VIDEOS', W * 0.5, H * 0.52 - 120, { size: 32, weight: 800, color: '#e2e8f0', align: 'center', font: FONTS.ui });
      text(g, 'DIARY  ·  PHOTOS', W * 0.5, H * 0.52 + 20, { size: 34, weight: 800, color: '#94a3b8', align: 'center', font: FONTS.ui });
      // Red X wipe
      seg(g, [[W * 0.5 - 180, H * 0.52 - 150], [W * 0.5 + 180, H * 0.52 + 150]], 16, '#ef4444');
      seg(g, [[W * 0.5 + 180, H * 0.52 - 150], [W * 0.5 - 180, H * 0.52 + 150]], 16, '#ef4444');
    });

    hudHeader(g, lt, { title: 'RULE #2', status: 'NO RECORDINGS WORK', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s012 (22.88–26.04): Saving her deletes every memory you ever shared with her.
registerShot('s012', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 3.16, 'dollyIn', { zoom: 0.1 });
    backdrop(g, ['#050712', '#0b1022', '#170a1c']);

    const wipeP = prog(lt, 0.2, 2.6, ease.power4Out);
    layer(g, cam, 0.95, () => {
      drawHumanAnatomyLayer(g, 'xray', W * 0.5, H * 0.56, 1.15, lt, {});
      // Glowing memory nodes in head dimming out to dark
      const rand = rng(9201);
      for (let i = 0; i < 18; i++) {
        const ang = rand() * Math.PI * 2;
        const rad = 20 + rand() * 58;
        const nx = W * 0.5 + Math.cos(ang) * rad * 0.85;
        const ny = H * 0.56 - 405 + Math.sin(ang) * rad * 0.65;
        const alive = i / 18 > wipeP;
        circle(g, nx, ny, alive ? 7 : 4, alive ? '#fbbf24' : '#334155');
      }
    });

    hudHeader(g, lt, { title: 'THE COST', status: 'MEMORIES: ERASED', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s013 (26.04–28.98): 30 years of her life, zero memories of her face.
registerShot('s013', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.94, 'dollyOut', { zoom: 0.06 });
    backdrop(g, ['#080a16', '#101528', '#1a1024']);

    layer(g, cam, 1.0, () => {
      // Top: Mom +30 YRS
      drawMotherBigFace(g, W * 0.5, H * 0.29, 130, { expr: 'smile', rimColor: '#fbbf24' });
      text(g, '+30 YEARS FOR HER', W * 0.5, H * 0.29 + 245, { size: 36, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.ui });

      // Divider
      seg(g, [[140, H * 0.49], [W - 140, H * 0.49]], 3, 'rgba(255,255,255,0.2)');

      // Bottom: HERO 0 MEMORIES
      bigFace(g, W * 0.5, H * 0.65, 130, { outfit: HERO, expr: 'scared', rimColor: '#ef4444' });
      text(g, '0 MEMORIES FOR YOU', W * 0.5, H * 0.65 + 245, { size: 36, weight: 900, color: '#ef4444', align: 'center', font: FONTS.ui });
    });
  }
});

// s014 (28.98–31.30): She squeezes your hand and whispers,
registerShot('s014', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.32, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#07101f', '#0d1b30', '#132744']);

    layer(g, cam, 0.9, () => drawHospitalRoom(g, W, H, GY, lt, { momInBed: true, momExpr: 'bittersweet' }));
    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 390, y: GY, s: 1.50, facing: 1,
        pose: POSES.reach, outfit: HERO, expr: 'sad',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ffc68a' }
      });
    });

    hudHeader(g, lt, { title: 'INTENSIVE CARE', status: 'SHE HOLDS ON', dotColor: '#93c5fd', boxed: false, y: 235 });
  }
});

// s015 (31.30–33.50): Take it. I just want you happy.
registerShot('s015', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.20, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#0a1222', '#132038', '#1b2b48']);

    layer(g, cam, 1.0, () => {
      drawMotherBigFace(g, W * 0.5, H * 0.48, 240, {
        expr: 'bittersweet', talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rimColor: '#ffc68a', tear: true
      });
    });

    text(g, '"I JUST WANT YOU HAPPY."', W * 0.5, 1480, {
      size: 40, weight: 800, color: '#f4efe6', align: 'center', font: FONTS.ui
    });
  }
});

// s016 (33.50–34.92): The heart monitor drops.
registerShot('s016', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.42, 'impact', { zoom: 0.1 });
    backdrop(g, ['#12060c', '#200a12', '#2d0c18']);

    layer(g, cam, 0.95, () => {
      ecgMonitor(g, lt, {
        x: W * 0.5 - 380, y: H * 0.5 - 240, w: 760, h: 460,
        bpm: Math.round(lerp(72, 38, prog(lt, 0, 1.42))),
        sysBp: Math.round(lerp(118, 68, prog(lt, 0, 1.42))),
        diaBp: Math.round(lerp(78, 40, prog(lt, 0, 1.42))),
        color: '#ef4444'
      });
    });

    hudHeader(g, lt, { title: 'CARDIAC ALERT', status: 'VITALS DROPPING', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s017 (34.92–36.96): Ten, nine, eight,
registerShot('s017', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.04, 'dollyIn', { zoom: 0.09 });
    backdrop(g, ['#0d050c', '#1a0814', '#280b1a']);

    const num = 10 - Math.min(2, Math.floor(lt / 0.68));
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.45, 210, {
        outfit: HERO, expr: 'panic', blink: blinkAt(lt), rimColor: '#ef4444'
      });
      text(g, `${num}`, W * 0.5, 1460, { size: 170, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s018 (36.96–39.56): 30 years for her. A stranger to you.
registerShot('s018', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.60, 'handheld', { shakeAmp: 6 });
    backdrop(g, ['#0a0612', '#170a1c', '#240c22']);

    layer(g, cam, 1.0, () => {
      if (lt < 1.3) {
        drawMotherBigFace(g, W * 0.5, H * 0.47, 225, { expr: 'loving', rimColor: '#fbbf24', tear: true });
        text(g, '30 YEARS FOR HER', W * 0.5, 1480, { size: 48, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
      } else {
        bigFace(g, W * 0.5, H * 0.47, 225, { outfit: HERO, expr: 'terrified', rimColor: '#ef4444' });
        text(g, 'A STRANGER TO YOU', W * 0.5, 1480, { size: 48, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
      }
    });
  }
});

// s019 (39.56–41.58): Three, two, one.
registerShot('s019', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.02, 'dollyIn', { zoom: 0.13 });
    backdrop(g, ['#10040a', '#240712', '#38091a']);

    const num = 3 - Math.min(2, Math.floor(lt / 0.67));
    layer(g, cam, 1.0, () => {
      drawGlowPill(g, W * 0.5, H * 0.42, 1.20, lt, { flipP: 1, label: 'YOU', auraColor: '#ef4444' });
      text(g, `${num}`, W * 0.5, 1450, { size: 190, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s020 (41.58–46.50): Do you cure your mother or keep your memories? What would you choose?
registerShot('s020', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 4.92, 'dollyIn', { zoom: 0.05 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    layer(g, cam, 0.5, () => {
      ring(g, W * 0.5, H * 0.40, 310, 1.5, 'rgba(251, 191, 36, 0.22)');
      ring(g, W * 0.5, H * 0.40, 390, 1.5, 'rgba(239, 68, 68, 0.22)');
    });

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.40, 215, {
        outfit: HERO, expr: 'panic', talk: talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#ffc68a', sway: Math.sin(lt * 5) * 4
      });
    });

    // Forced binary choice labels (CURE HER? / OR REMEMBER) + pulsing comment icon
    text(g, 'CURE HER?', W * 0.25, 1280, { size: 52, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, '+30 YEARS · 0 MEMORIES', W * 0.25, 1342, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });

    text(g, 'OR REMEMBER', W * 0.75, 1280, { size: 52, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    text(g, 'KEEP MEMORIES · LOSE HER', W * 0.75, 1342, { size: 28, weight: 700, color: '#fca5a5', align: 'center', font: FONTS.ui });

    const pulse = 0.75 + 0.25 * Math.sin(lt * 6);
    text(g, '💬  WHAT WOULD YOU CHOOSE?', W * 0.5, 1510, {
      size: 40, weight: 900, color: `rgba(255,255,255,${pulse})`, align: 'center', font: FONTS.ui
    });
  }
});
