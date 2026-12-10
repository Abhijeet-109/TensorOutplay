// scenes/01_scenes.js — The Height Slider (Comedy + Countdown Dilemma)
// 20 kinetic shots | 9:16 1080x1920 @ 45fps (~1,823 frames) | dusk | captions: false
// Canonical HERO, JAKE, SARA + cityVertical + micro-detailed comedy props

import {
  E, FONTS, clamp, lerp, prog, ease,
  text, circle, ring, rr, seg, backdrop, layer, cameraRig,
  talkAmount, registerShot
} from '/engine/core.js';
import {
  POSES, blendPose, walkPose, blinkAt, drawFigure, bigFace
} from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO, JAKE } from '/project/scenes/cast.js';
import { drawSara } from '/shared_assets/cast/sara_CANONICAL.js';
import { cityVertical } from '/shared_assets/city/city_vertical_CANONICAL.js';
import {
  drawHeightSliderUI, drawBoutiqueMirror, drawKitchenFridgeGag, drawHighShelfGag
} from '/project/scenes/sets/_height_assets.js';

// s001 (0.00–2.15): Glowing +8 CM Height Slider
registerShot('s001', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.15, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#050814', '#0b1428', '#111e38']);

    const cm = lerp(0, 8, prog(lt, 0.3, 1.8, ease.power4Out));
    layer(g, cam, 0.95, () => {
      drawHeightSliderUI(g, W * 0.5, H * 0.52, 460, lt, cm, 0);
    });

    hudHeader(g, lt, { title: 'HEIGHT TRANSFER', status: 'BORROW +8 CM', dotColor: '#38bdf8', boxed: false, y: 235 });
  }
});

// s002 (2.15–4.00): "of height from any friend."
registerShot('s002', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.85, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#060a18', '#0d172e', '#132240']);
    layer(g, cam, 0.4, () => cityVertical(g, lt, cam, { alpha: 0.45 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#0f172a'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, { x: 380, y: GY, s: 1.55, facing: 1, pose: POSES.phone, outfit: HERO, expr: 'smirk', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#7ee8ff' } });
      drawFigure(g, { x: 700, y: GY, s: 1.48, facing: -1, pose: POSES.stand, outfit: JAKE, expr: 'happy', blink: blinkAt(lt, 2.9), rim: { dir: [0.8, -0.5], color: '#ffc68a' } });
    });

    hudHeader(g, lt, { title: 'TARGET: FRIEND', status: 'SELECT CONTACT', dotColor: '#7ee8ff', boxed: false, y: 235 });
  }
});

// s003 (4.00–5.74): "You slide it up before your date."
registerShot('s003', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.74, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#120d06', '#24180a', '#36220e']);

    const cm = lerp(0, 8, prog(lt, 0.15, 1.4, ease.power4Out));
    layer(g, cam, 1.0, () => {
      drawHeightSliderUI(g, W * 0.5, H * 0.52, 460, lt, cm, 0);
    });

    hudHeader(g, lt, { title: 'DATE NIGHT', status: 'SLIDE TO MAX', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s004 (5.74–7.90): "Instantly, you hit 6 foot 2."
registerShot('s004', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.16, 'dollyOut', { zoom: 0.07 });
    backdrop(g, ['#140e06', '#281b0a', '#3d280e']);

    const hScale = lerp(1.48, 1.78, prog(lt, 0.1, 1.1, ease.power4Out));
    layer(g, cam, 1.0, () => {
      g.fillStyle = '#1c140b'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, { x: W * 0.5, y: GY, s: hScale, facing: 1, pose: POSES.cheer, outfit: HERO, expr: 'joy', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' } });
    });

    hudHeader(g, lt, { title: 'UPGRADED', status: "6'2\" LOCKED", dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s005 (7.90–9.08): "Clothes fit better."
registerShot('s005', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.18, 'dollyIn', { zoom: 0.06 });
    layer(g, cam, 0.9, () => drawBoutiqueMirror(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, { x: 370, y: GY, s: 1.76, facing: 1, pose: POSES.relaxed, outfit: HERO, expr: 'smirk', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' } });
    });

    hudHeader(g, lt, { title: 'FIT CHECK', status: 'TAILORED LOOK', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s006 (9.08–10.78): "Everyone turns their head." (HERO walking past Sara smiling)
registerShot('s006', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.70, 'panRight', { panX: 70 });
    backdrop(g, ['#120d18', '#22172e', '#322042']);
    layer(g, cam, 0.4, () => cityVertical(g, lt, cam, { alpha: 0.5 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#111827'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, { x: lerp(300, 480, prog(lt, 0, 1.70)), y: GY, s: 1.76, facing: 1, pose: walkPose(lt * 1.4), outfit: HERO, expr: 'joy', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' } });
      drawFigure(g, { x: 740, y: GY, s: 1.18, facing: -1, pose: POSES.shrug, outfit: JAKE, expr: 'surprised', blink: blinkAt(lt, 2.7), rim: { dir: [0.8, -0.5], color: '#fbbf24' } });
    });

    hudHeader(g, lt, { title: 'STREET PRESENCE', status: 'HEAD TURNER', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s007 (10.78–12.00): "Then Jake walks in."
registerShot('s007', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.22, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070a16', '#0e1428', '#181424']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.48, 225, { outfit: HERO, expr: 'realization', blink: blinkAt(lt), rimColor: '#ffc68a' });
    });

    hudHeader(g, lt, { title: 'WAIT A SECOND...', status: 'JAKE WALKS IN', dotColor: '#f5be4f', boxed: false, y: 235 });
  }
});

// s008 (12.00–13.96): "His hoodie drags on the floor."
registerShot('s008', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.96, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#080c18', '#11182c', '#1c1220']);

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#0f172a'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      // Tiny shrunk Jake with oversized dragging green hoodie!
      drawFigure(g, { x: W * 0.5, y: GY, s: 1.05, facing: 1, pose: POSES.sad, outfit: JAKE, expr: 'sad', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ef4444' } });
      // Oversized cloth hem pooling on floor
      g.fillStyle = '#1e8449';
      rr(g, W * 0.5 - 58, GY - 18, 116, 22, 10); g.fill();
    });

    hudHeader(g, lt, { title: 'SIDE EFFECT', status: 'JAKE: -8 CM', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s009 (13.96–16.84): "One rule. You cannot spread it across strangers."
registerShot('s009', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.88, 'handheld', { shakeAmp: 4 });
    backdrop(g, ['#070a16', '#12182c', '#1f101e']);

    layer(g, cam, 1.0, () => {
      rr(g, W * 0.5 - 240, H * 0.52 - 170, 480, 340, 18);
      g.fillStyle = '#1e293b'; g.fill(); g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.stroke();
      text(g, 'STRANGERS: 0 CM', W * 0.5, H * 0.52 - 58, { size: 42, weight: 900, color: '#e2e8f0', align: 'center', font: FONTS.ui });
      seg(g, [[W * 0.5 - 56, H * 0.52 + 22], [W * 0.5 + 56, H * 0.52 + 114]], 14, '#ef4444');
      seg(g, [[W * 0.5 + 56, H * 0.52 + 22], [W * 0.5 - 56, H * 0.52 + 114]], 14, '#ef4444');
    });

    hudHeader(g, lt, { title: 'RULE #1', status: '1 FRIEND ONLY', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s010 (16.84–19.04): "You cannot undo it after midnight."
registerShot('s010', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.20, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070914', '#121528', '#20101c']);

    layer(g, cam, 1.0, () => {
      ring(g, W * 0.5, H * 0.52, 185, 8, '#ef4444');
      text(g, '12:00 AM', W * 0.5, H * 0.52, { size: 68, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
      text(g, 'PERMANENT LOCK', W * 0.5, H * 0.52 + 78, { size: 30, weight: 800, color: '#ef4444', align: 'center', font: FONTS.ui });
    });

    hudHeader(g, lt, { title: 'RULE #2', status: 'NO UNDO AFTER 12AM', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s011 (19.04–22.00): "He just dropped 8 cm below his shelf."
registerShot('s011', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.96, 'handheld', { shakeAmp: 4 });
    layer(g, cam, 0.9, () => drawHighShelfGag(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      const jumpY = GY - Math.abs(Math.sin(lt * 7)) * 55;
      drawFigure(g, { x: 460, y: jumpY, s: 1.05, facing: 1, pose: POSES.reach, outfit: JAKE, expr: 'annoyed', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ef4444' } });
    });

    hudHeader(g, lt, { title: 'STRUGGLE', status: '8 CM TOO SHORT', dotColor: '#f5be4f', boxed: false, y: 235 });
  }
});

// s012 (22.00–23.78): "6 foot 2 for life."
registerShot('s012', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.78, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#120e06', '#241a0a', '#36260e']);

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#1c140b'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, { x: W * 0.5, y: GY, s: 1.78, facing: 1, pose: POSES.stand, outfit: HERO, expr: 'determined', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' } });
    });

    hudHeader(g, lt, { title: 'OPTION A', status: "6'2\" FOR LIFE", dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s013 (23.78–26.68): "Or Jake needing a step stool for the fridge."
registerShot('s013', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.90, 'dollyIn', { zoom: 0.07 });
    layer(g, cam, 0.9, () => drawKitchenFridgeGag(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      // Shrunk Jake standing on top step of stool reaching for freezer
      drawFigure(g, { x: 450, y: GY - 110, s: 1.05, facing: 1, pose: POSES.pointUp, outfit: JAKE, expr: 'angry', blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ef4444' } });
    });

    hudHeader(g, lt, { title: 'OPTION B', status: 'STEP STOOL FOR FRIDGE', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s014 (26.68–28.22): "The slider flashes red."
registerShot('s014', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.54, 'impact', { zoom: 0.11 });
    backdrop(g, ['#12050b', '#220914', '#300b1a']);

    layer(g, cam, 1.0, () => {
      drawHeightSliderUI(g, W * 0.5, H * 0.52, 460, lt, 8, 1);
    });

    hudHeader(g, lt, { title: 'TIMER ACTIVE', status: 'SLIDER FLASHING RED', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s015 (28.22–30.22): "10, 9, 8."
registerShot('s015', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.00, 'dollyIn', { zoom: 0.09 });
    backdrop(g, ['#0d050c', '#1a0814', '#280b1a']);

    const num = 10 - Math.min(2, Math.floor(lt / 0.67));
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.44, 215, { outfit: HERO, expr: 'panic', blink: blinkAt(lt), rimColor: '#ef4444' });
      text(g, `${num}`, W * 0.5, 1460, { size: 175, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s016 (30.22–31.30): "Keep your height."
registerShot('s016', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.08, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#0d0a06', '#1e160a', '#2c200e']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 220, { outfit: HERO, expr: 'determined', rimColor: '#fbbf24' });
      text(g, 'KEEP 6\'2"', W * 0.5, 1470, { size: 58, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    });
  }
});

// s017 (31.30–32.88): "Or save Jake."
registerShot('s017', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.58, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#06120c', '#0b2218', '#103022']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 220, { outfit: JAKE, expr: 'sad', rimColor: '#22ff99' });
      text(g, 'OR SAVE JAKE', W * 0.5, 1470, { size: 56, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    });
  }
});

// s018 (32.88–34.80): "3, 2, 1."
registerShot('s018', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.92, 'dollyIn', { zoom: 0.13 });
    backdrop(g, ['#10040a', '#240712', '#38091a']);

    const num = 3 - Math.min(2, Math.floor(lt / 0.64));
    layer(g, cam, 1.0, () => {
      drawHeightSliderUI(g, W * 0.5, H * 0.42, 340, lt, 8, 1);
      text(g, `${num}`, W * 0.5, 1470, { size: 190, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s019 (34.80–37.50): "Send this to the short friend"
registerShot('s019', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.70, 'dollyIn', { zoom: 0.06 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.34, 205, { outfit: JAKE, expr: 'annoyed', blink: blinkAt(lt), rimColor: '#fbbf24' });
    });

    text(g, 'KEEP 6\'2"?', W * 0.25, 1300, { size: 52, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, '+8 CM FOR LIFE', W * 0.25, 1362, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });
    text(g, 'OR GIVE BACK', W * 0.75, 1300, { size: 52, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    text(g, 'RETURN JAKE\'S HEIGHT', W * 0.75, 1362, { size: 28, weight: 700, color: '#86efac', align: 'center', font: FONTS.ui });
  }
});

// s020 (37.50–40.50): "you'd never steal a centimeter from."
registerShot('s020', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 3.00, 'dollyIn', { zoom: 0.05 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    layer(g, cam, 0.5, () => {
      ring(g, W * 0.5, H * 0.34, 295, 1.5, 'rgba(251, 191, 36, 0.22)');
      ring(g, W * 0.5, H * 0.34, 370, 1.5, 'rgba(34, 255, 153, 0.22)');
    });

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.34, 205, {
        outfit: HERO, expr: 'joy', talk: talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#ffc68a', sway: Math.sin(lt * 10) * 6
      });
    });

    text(g, 'KEEP 6\'2"?', W * 0.25, 1300, { size: 52, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, '+8 CM FOR LIFE', W * 0.25, 1362, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });
    text(g, 'OR GIVE BACK', W * 0.75, 1300, { size: 52, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    text(g, 'RETURN JAKE\'S HEIGHT', W * 0.75, 1362, { size: 28, weight: 700, color: '#86efac', align: 'center', font: FONTS.ui });

    const pulse = 0.75 + 0.25 * Math.sin(lt * 6);
    text(g, 'SEND TO YOUR SHORT FRIEND', W * 0.5, 1530, {
      size: 38, weight: 900, color: `rgba(255,255,255,${pulse})`, align: 'center', font: FONTS.ui
    });
  }
});
