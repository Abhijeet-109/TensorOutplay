import {
  E, clamp, lerp, prog, ease, talkAmount, registerShot,
  backdrop, layer, cameraRig, rr, seg, circle, ring, text, FONTS
} from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawFigure, POSES, bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawStrange, drawStrangeFaceCloseUp } from '/shared_assets/cast/strange_CANONICAL.js';
import { drawDoom, drawDoomMaskCloseUp } from '/shared_assets/cast/doom_CANONICAL.js';
import {
  drawSanctumLibrary, drawUnderworldGates, drawDemonBargainSet,
  drawSoulScale, drawLatverianThroneSet, drawKineticDoomCaption
} from '/project/scenes/sets/_doom_assets.js';

// s001 (0.00–3.78): "To talk to the underworld, you'd need to be a powerful magician."
// HERO narrating & pointing to Dr. Strange!
registerShot('s001', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 3.78, 'dollyIn', { zoom: 0.07 });
    layer(g, cam, 0.85, () => drawSanctumLibrary(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 245, y: GY, s: 2.35, facing: 1,
        pose: POSES.point, outfit: HERO, expr: 'determined',
        talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      drawStrange(g, {
        x: 720, y: GY, s: 3.1, facing: -1, angle: 'threeQuarter',
        pose: 'raise', arcane: 1.15, spin: lt * 1.8, sway: Math.sin(lt * 2.5) * 4,
        rimColor: '#ff9a3c'
      });
    });

    hudHeader(g, lt, { title: 'THE UNDERWORLD', status: 'POWERFUL MAGICIAN', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s002 (3.78–7.30): "Not a good one — one of the best alive."
registerShot('s002', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 3.52, 'dollyOut', { zoom: 0.06 });
    layer(g, cam, 0.85, () => drawSanctumLibrary(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 225, y: GY, s: 2.35, facing: 1,
        pose: POSES.explain, outfit: HERO, expr: 'surprised',
        talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      drawStrange(g, {
        x: 700, y: GY, s: 3.25, angle: 'front',
        pose: 'dual', arcane: 1.25, eye: 1.0, spin: lt * 2.4, sway: Math.sin(lt * 3) * 5,
        rimColor: '#ff9a3c'
      });
    });

    hudHeader(g, lt, { title: 'SORCERER SUPREME', status: 'BEST ALIVE', dotColor: '#ff9a3c', boxed: false, y: 235 });
  }
});

// s003 (7.30–9.30): "Say you pull it off. Years of study..."
registerShot('s003', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.00, 'dollyIn', { zoom: 0.09 });
    backdrop(g, ['#090612', '#170f26', '#281834']);

    layer(g, cam, 1.0, () => {
      drawStrangeFaceCloseUp(g, W * 0.5, H * 0.50, 225, { angle: 'threeQuarter', collar: true, rimColor: '#ff9a3c' });
    });

    hudHeader(g, lt, { title: 'YEARS OF STUDY', status: 'FORBIDDEN TEXTS', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s004 (9.30–11.20): "...the perfect ritual..."
registerShot('s004', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 1.90, 'dollyIn', { zoom: 0.08 });
    layer(g, cam, 0.85, () => drawSanctumLibrary(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawStrange(g, {
        x: W * 0.5, y: GY, s: 4.1, angle: 'front',
        pose: 'dual', arcane: 1.45, eye: 1.2, spin: lt * 3.8, sway: Math.sin(lt * 4) * 6,
        rimColor: '#fbbf24'
      });
    });

    hudHeader(g, lt, { title: 'ARCANE CIRCLE', status: 'THE PERFECT RITUAL', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s005 (11.20–13.34): "...the gates crack open."
registerShot('s005', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 2.14, 'handheld', { shakeAmp: 6 });
    const crack = ease.power4Out(prog(lt, 0, 1.9));
    layer(g, cam, 0.9, () => drawUnderworldGates(g, W, H, GY, lt, { crack, emerald: false }));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 235, y: GY, s: 2.25, facing: 1,
        pose: POSES.handsOnHead, outfit: HERO, expr: 'shocked',
        talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rim: { dir: [0.8, -0.5], color: '#ef4444' }
      });
      drawStrange(g, {
        x: 780, y: GY, s: 2.95, facing: -1, angle: 'threeQuarter',
        pose: 'raise', arcane: 1.1, spin: lt * 2.2, rimColor: '#ef4444'
      });
    });

    hudHeader(g, lt, { title: 'BREACH', status: 'GATES CRACK OPEN', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s006 (13.34–15.98): "You still wouldn't hear a thing."
registerShot('s006', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 2.64, 'dollyIn', { zoom: 0.06 });
    backdrop(g, ['#06040a', '#120810', '#1e0a12']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 215, {
        outfit: HERO, expr: 'skeptical', talk: talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#ef4444'
      });
    });

    hudHeader(g, lt, { title: 'DEAD SILENCE', status: 'NOT A SOUND', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s007 (15.98–17.60): "Demons don't answer mortals."
registerShot('s007', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 1.62, 'dollyIn', { zoom: 0.08 });
    layer(g, cam, 0.9, () => drawDemonBargainSet(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawStrange(g, {
        x: W * 0.5, y: GY, s: 3.1, angle: 'back',
        sway: Math.sin(lt * 3) * 4, rimColor: '#ef4444'
      });
    });

    hudHeader(g, lt, { title: 'THE ABYSS', status: "DEMONS DON'T ANSWER", dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s008 (17.60–21.58): "They bargain, and every bargain costs you something."
registerShot('s008', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 3.98, 'dollyIn', { zoom: 0.06 });
    layer(g, cam, 0.85, () => drawDemonBargainSet(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 240, y: GY, s: 2.35, facing: 1,
        pose: POSES.explain, outfit: HERO, expr: 'realization',
        talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      drawSoulScale(g, 710, GY - 230, 1.25, lt);
    });

    hudHeader(g, lt, { title: 'THE COST', status: 'EVERY BARGAIN HURTS', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s009 (21.58–24.44): "Because hell doesn't answer to just anyone."
// Tight dolly into dark gate -> crimson flickers into emerald!
registerShot('s009', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 2.86, 'dollyIn', { zoom: 0.12 });
    const isEmerald = lt > 2.25;
    layer(g, cam, 1.0, () => {
      drawUnderworldGates(g, W, H, GY, lt, { crack: lerp(0.25, 0.08, prog(lt, 0, 2.2)), emerald: isEmerald });
    });
  }
});

// s010 (24.44–26.32): "It answers — TO ME."
registerShot('s010', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.88, 'impact', { zoom: 0.14 });
    backdrop(g, ['#010503', '#03120c', '#062015']);

    const eyeGlow = ease.power4Out(prog(lt, 0.35, 1.1));
    layer(g, cam, 1.0, () => {
      drawDoomMaskCloseUp(g, W * 0.5, H * 0.44, 240, { eyeGlow, hood: true, rimColor: '#22ff66' });
    });

    if (lt > 0.45) {
      drawKineticDoomCaption(g, 'TO ME.', 1420, lt - 0.45, { size: 155, color: '#22ff66' });
    }
  }
});

// s011 (26.32–28.60): Bass Drop 1 — Full Heroic Doom Reveal
registerShot('s011', {
  draw(g, lt, info) {
    const { W, H } = E; const GY = H - 260;
    const cam = cameraRig(lt, 2.28, 'dollyOut', { zoom: 0.10 });
    layer(g, cam, 0.85, () => drawLatverianThroneSet(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.5, angle: 'front',
        pose: 'raise', arcane: 1.5, sway: Math.sin(lt * 8) * 7, rimColor: '#22ff66'
      });
    });

    drawKineticDoomCaption(g, 'FOR I', 290, lt, { size: 138, color: '#ffffff' });
  }
});

// s012 (28.60–30.75): "FOR I AM DOOM."
registerShot('s012', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.15, 'impact', { zoom: 0.14 });
    backdrop(g, ['#010704', '#051a10', '#0a2b1a']);

    const word = lt < 0.70 ? 'I' : lt < 1.35 ? 'AM' : 'DOOM.';
    layer(g, cam, 1.0, () => {
      drawDoomMaskCloseUp(g, W * 0.5, H * 0.45, 250, {
        angle: 'threeQuarter', yaw: lerp(0.55, -0.25, prog(lt, 0, 2.15)),
        eyeGlow: 1.3, hood: true, rimColor: '#22ff66'
      });
    });

    drawKineticDoomCaption(g, word, 1450, lt % 0.7, { size: word === 'DOOM.' ? 175 : 150, color: '#22ff66' });
  }
});

// s013–s021: High-Speed Bass-Synced Aura-Farming Phonk Montage!
// s013 (30.75–32.18): Continuous 3D Yaw Orbit + Cape Billow
registerShot('s013', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 260;
    const cam = cameraRig(lt, 1.43, 'dollyIn', { zoom: 0.12 });
    layer(g, cam, 0.85, () => drawLatverianThroneSet(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.7, yaw: lerp(-0.85, 0.85, prog(lt, 0, 1.43)),
        pose: 'crossArms', sway: Math.sin(lt * 10) * 8, rimColor: '#22ff66'
      });
    });
  }
});

// s014 (32.18–33.62): Doom Emerges Through Emerald-Shattered Underworld Gate
registerShot('s014', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 260;
    const cam = cameraRig(lt, 1.44, 'impact', { zoom: 0.13 });
    layer(g, cam, 0.85, () => drawUnderworldGates(g, W, H, GY, lt, { crack: 0.95, emerald: true }));
    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.5, angle: 'front',
        pose: 'stand', sway: Math.sin(lt * 9) * 7, rimColor: '#22ff66'
      });
    });
  }
});

// s015 (33.62–35.06): Strange vs Doom Split Clash!
registerShot('s015', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 1.44, 'handheld', { shakeAmp: 7 });
    backdrop(g, ['#120814', '#081410', '#030806']);

    layer(g, cam, 1.0, () => {
      drawStrange(g, {
        x: 280, y: GY, s: 3.1, facing: 1, angle: 'threeQuarter',
        pose: 'raise', arcane: 1.3, spin: lt * 5, rimColor: '#ff9a3c'
      });
      drawDoom(g, {
        x: 790, y: GY, s: 3.3, facing: -1, angle: 'threeQuarter',
        pose: 'raise', arcane: 1.5, sway: Math.sin(lt * 10) * 6, rimColor: '#22ff66'
      });
    });
  }
});

// s016 (35.06–36.48): Macro Mask Side-to-Front Sweep
registerShot('s016', {
  draw(g, lt) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.42, 'dollyOut', { zoom: 0.11 });
    backdrop(g, ['#020805', '#061a11', '#092418']);
    layer(g, cam, 1.0, () => {
      drawDoomMaskCloseUp(g, W * 0.5, H * 0.46, 255, {
        yaw: lerp(1.3, 0.0, ease.power4Out(prog(lt, 0, 1.42))),
        eyeGlow: 1.4, hood: true, rimColor: '#22ff66'
      });
    });
  }
});

// s017 (36.48–37.90): Doom Crossed Arms Low-Angle Authority
registerShot('s017', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 250;
    const cam = cameraRig(lt, 1.42, 'dollyIn', { zoom: 0.10 });
    layer(g, cam, 0.85, () => drawLatverianThroneSet(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.8, angle: 'threeQuarter', facing: 1,
        pose: 'crossArms', sway: Math.sin(lt * 8) * 6, rimColor: '#22ff66'
      });
    });
  }
});

// s018 (37.90–39.32): Demon Abyss Surrenders in Emerald Fire
registerShot('s018', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 260;
    const cam = cameraRig(lt, 1.42, 'impact', { zoom: 0.12 });
    layer(g, cam, 0.85, () => drawDemonBargainSet(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.5, angle: 'front',
        pose: 'raise', arcane: 1.6, sway: Math.sin(lt * 10) * 7, rimColor: '#22ff66'
      });
    });
  }
});

// s019 (39.32–40.75): Back-to-3/4 Cape Turn
registerShot('s019', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 260;
    const cam = cameraRig(lt, 1.43, 'dollyIn', { zoom: 0.09 });
    layer(g, cam, 0.85, () => drawLatverianThroneSet(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.7, yaw: lerp(Math.PI, 0.55, ease.power4Out(prog(lt, 0, 1.43))),
        pose: 'stand', sway: Math.sin(lt * 9) * 8, rimColor: '#22ff66'
      });
    });
  }
});

// s020 (40.75–42.18): Macro Emerald Eye Flare
registerShot('s020', {
  draw(g, lt) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.43, 'impact', { zoom: 0.14 });
    backdrop(g, ['#010503', '#04140d', '#082417']);
    layer(g, cam, 1.0, () => {
      drawDoomMaskCloseUp(g, W * 0.5, H * 0.46, 265, { eyeGlow: 1.6, hood: true, rimColor: '#22ff66' });
    });
  }
});

// s021 (42.18–43.80): Final Heroic Silhouette + Debate CTA
registerShot('s021', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 280;
    const cam = cameraRig(lt, 1.62, 'dollyIn', { zoom: 0.07 });
    layer(g, cam, 0.85, () => drawLatverianThroneSet(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawDoom(g, {
        x: W * 0.5, y: GY, s: 4.5, angle: 'front',
        pose: 'crossArms', sway: Math.sin(lt * 6) * 5, rimColor: '#22ff66'
      });
    });

    text(g, 'STRANGE OR DOOM?', W * 0.5, 255, { size: 62, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
    text(g, 'WHO RULES THE UNDERWORLD?', W * 0.5, 325, { size: 30, weight: 800, color: '#22ff66', align: 'center', font: FONTS.ui });
  }
});
