import {
  E, S, clamp, lerp, prog, ease, talkAmount, registerShot,
  backdrop, layer, cameraRig, rr, seg, circle, ring, text, FONTS
} from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawFigure, POSES, walkPose, bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA, DOC } from '/project/scenes/cast.js';
import { cityVertical } from '/shared_assets/city/city_vertical_CANONICAL.js';
import { drawTruthAppPhone, drawOfficeCubicleSet, drawGroupChatPhone } from '/project/scenes/sets/_truth_assets.js';

// s001 (0.00–4.05): "You download an app that forces one friend to stop lying for exactly 1 hour."
registerShot('s001', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 4.05, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#060916', '#0c1328', '#151c38']);

    layer(g, cam, 1.0, () => {
      drawTruthAppPhone(g, W * 0.5, H * 0.53, 1.25, lt, {
        targetName: 'SELECT FRIEND',
        timerStr: '60:00',
        locked: false,
        statusLabel: 'TRUTH FILTER v1.0',
      });
    });

    hudHeader(g, lt, { title: 'NEW APP DOWNLOADED', status: '1 HOUR OF TRUTH', dotColor: '#38bdf8', boxed: false, y: 235 });
  }
});

// s002 (4.05–6.88): [LAUGH #1 @ 4.05–4.96] "You tap Jake as a joke."
registerShot('s002', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.83, 'dollyIn', { zoom: 0.06 });
    backdrop(g, ['#0c0d1c', '#181a34', '#261c38']);
    layer(g, cam, 0.35, () => cityVertical(g, lt, cam, { alpha: 0.45 }));

    const isLaughing = info.globalT < 5.05;
    layer(g, cam, 1.0, () => {
      g.fillStyle = '#111827'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, {
        x: 340, y: GY, s: 1.55, facing: 1,
        pose: isLaughing ? POSES.relaxed : POSES.phone,
        outfit: HERO, expr: isLaughing ? 'joy' : 'smirk',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      drawFigure(g, {
        x: 740, y: GY, s: 1.52, facing: -1,
        pose: POSES.stand, outfit: JAKE, expr: 'neutral',
        blink: blinkAt(lt, 1.8), rim: { dir: [0.8, -0.5], color: '#38bdf8' }
      });
    });

    hudHeader(g, lt, { title: 'TARGET SELECTED', status: 'TAP JAKE (JOKE)', dotColor: '#38bdf8', boxed: false, y: 235 });
  }
});

// s003 (6.88–9.82): "Instantly, he says what everyone actually thinks."
registerShot('s003', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 2.94, 'panLeft', { panX: 45 });
    backdrop(g, ['#0d1024', '#161b3a', '#241836']);
    layer(g, cam, 0.35, () => cityVertical(g, lt, cam, { alpha: 0.4 }));

    layer(g, cam, 1.0, () => {
      g.fillStyle = '#111827'; g.fillRect(-100, GY, W + 200, H - GY + 200);
      drawFigure(g, {
        x: 340, y: GY, s: 1.54, facing: 1,
        pose: POSES.explain, outfit: JAKE, expr: 'deadpan',
        talk: talkAmount(info.globalT), blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.5], color: '#22ff99' }
      });
      drawFigure(g, {
        x: 750, y: GY, s: 1.50, facing: -1,
        pose: POSES.handsOnHead, outfit: MAYA, expr: 'shocked',
        blink: blinkAt(lt, 2.2), rim: { dir: [0.8, -0.5], color: '#fbbf24' }
      });
    });

    hudHeader(g, lt, { title: 'ZERO FILTER', status: 'BRUTAL HONESTY', dotColor: '#22ff99', boxed: false, y: 235 });
  }
});

// s004 (9.82–12.00): "Pure honesty. Zero fake smiles."
registerShot('s004', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.18, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#070b18', '#0e162e', '#14223a']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.45, 220, {
        outfit: JAKE, expr: 'deadpan', talk: talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#22ff99'
      });
    });

    text(g, 'ZERO FAKE SMILES', W * 0.5, 1340, { size: 50, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    hudHeader(g, lt, { title: 'LIVE TRANSCRIPT', status: 'PURE HONESTY', dotColor: '#22ff99', boxed: false, y: 235 });
  }
});

// s005 (12.00–14.38): [LAUGH #2 @ 12.00–13.0] "It's hilarious."
registerShot('s005', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.38, 'dollyOut', { zoom: 0.07 });
    backdrop(g, ['#120f06', '#221a0a', '#2e200e']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 225, {
        outfit: HERO, expr: 'joy',
        blink: blinkAt(lt), rimColor: '#fbbf24', sway: Math.sin(lt * 12) * 6
      });
    });

    text(g, 'HILARIOUS', W * 0.5, 1340, { size: 58, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
  }
});

// s006 (14.38–16.04): "Then your boss walks over."
registerShot('s006', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.66, 'dollyIn', { zoom: 0.07 });
    layer(g, cam, 0.9, () => drawOfficeCubicleSet(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      const bossX = lerp(920, 700, ease.power4Out(prog(lt, 0, 1.4)));
      drawFigure(g, {
        x: 320, y: GY, s: 1.54, facing: 1,
        pose: POSES.stand, outfit: HERO, expr: 'surprised',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#fbbf24' }
      });
      drawFigure(g, {
        x: bossX, y: GY, s: 1.66, facing: -1,
        pose: walkPose(lt * 1.4), outfit: DOC, expr: 'angry',
        blink: blinkAt(lt, 1.2), rim: { dir: [0.8, -0.5], color: '#ef4444' }
      });
    });

    hudHeader(g, lt, { title: 'UH OH...', status: 'YOUR BOSS WALKS OVER', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s007 (16.04–17.02): "One rule."
registerShot('s007', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 0.98, 'impact', { zoom: 0.12 });
    backdrop(g, ['#14050b', '#220914', '#2e0b1a']);

    layer(g, cam, 1.0, () => {
      ring(g, W * 0.5, H * 0.52, 185, 8, '#ef4444');
      text(g, '1 RULE', W * 0.5, H * 0.52 + 16, { size: 78, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
    });
  }
});

// s008 (17.02–19.44): "Once you tap, you cannot cancel."
registerShot('s008', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.42, 'handheld', { shakeAmp: 5 });
    backdrop(g, ['#12060c', '#200b16', '#2b0d1b']);

    layer(g, cam, 1.0, () => {
      drawTruthAppPhone(g, W * 0.5, H * 0.53, 1.24, lt, {
        targetName: 'JAKE',
        timerStr: '59:42',
        locked: true,
        danger: true,
        statusLabel: 'FILTER LOCKED',
      });
    });

    hudHeader(g, lt, { title: 'PERMANENT LOCK', status: 'CANNOT CANCEL', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s009 (19.44–21.30): "And Jake just opened his mouth..."
registerShot('s009', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.86, 'dollyIn', { zoom: 0.09 });
    backdrop(g, ['#0c0612', '#1a0a1e', '#280d26']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 225, {
        outfit: HERO, expr: 'panic', blink: blinkAt(lt),
        rimColor: '#ef4444', sway: Math.sin(lt * 10) * 3
      });
    });

    hudHeader(g, lt, { title: 'WAIT NO...', status: 'JAKE OPENED HIS MOUTH', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s010 (21.30–22.96): "...to explain why you really called in sick."
registerShot('s010', {
  draw(g, lt, info) {
    const { W, H } = E;
    const GY = H - 280;
    const cam = cameraRig(lt, 1.66, 'handheld', { shakeAmp: 5 });
    layer(g, cam, 0.9, () => drawOfficeCubicleSet(g, W, H, GY, lt));

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        x: 220, y: GY, s: 1.48, facing: 1,
        pose: POSES.handsOnHead, outfit: HERO, expr: 'panic',
        blink: blinkAt(lt), rim: { dir: [-0.8, -0.5], color: '#ef4444' }
      });
      drawFigure(g, {
        x: 520, y: GY, s: 1.48, facing: 1,
        pose: POSES.explain, outfit: JAKE, expr: 'happy',
        talk: talkAmount(info.globalT), blink: blinkAt(lt, 1.4),
        rim: { dir: [-0.8, -0.5], color: '#22ff99' }
      });
      drawFigure(g, {
        x: 820, y: GY, s: 1.62, facing: -1,
        pose: POSES.crossArms, outfit: DOC, expr: 'angry',
        blink: blinkAt(lt, 2.0), rim: { dir: [0.8, -0.5], color: '#ef4444' }
      });
    });

    hudHeader(g, lt, { title: 'EXPOSED', status: 'WHY YOU CALLED IN SICK', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s011 (22.96–25.18): "60 minutes of real truth."
registerShot('s011', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.22, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#080a18', '#12152c', '#220e1e']);

    layer(g, cam, 1.0, () => {
      ring(g, W * 0.5, H * 0.50, 210, 8, '#ef4444');
      text(g, '60:00', W * 0.5, H * 0.50 + 8, { size: 96, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
      text(g, 'REAL TRUTH', W * 0.5, H * 0.50 + 90, { size: 32, weight: 900, color: '#ef4444', align: 'center', font: FONTS.ui });
    });

    hudHeader(g, lt, { title: 'FULL HOUR', status: 'NO ESCAPE', dotColor: '#ef4444', boxed: false, y: 235 });
  }
});

// s012 (25.18–26.35): "Your boss..."
registerShot('s012', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.17, 'impact', { zoom: 0.10 });
    backdrop(g, ['#12050a', '#240a12', '#320c18']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 225, {
        outfit: DOC, expr: 'angry', blink: blinkAt(lt), rimColor: '#ef4444'
      });
    });

    text(g, 'YOUR BOSS', W * 0.5, 1340, { size: 58, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
  }
});

// s013 (26.35–27.30): "...your coworkers..."
registerShot('s013', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 0.95, 'impact', { zoom: 0.10 });
    backdrop(g, ['#0d081c', '#1a1034', '#261448']);

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.46, 225, {
        outfit: MAYA, expr: 'shocked', blink: blinkAt(lt), rimColor: '#fbbf24'
      });
    });

    text(g, 'YOUR COWORKERS', W * 0.5, 1340, { size: 52, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
  }
});

// s014 (27.30–28.10): "...your group chat."
registerShot('s014', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 0.80, 'dollyIn', { zoom: 0.08 });
    backdrop(g, ['#060a16', '#0c162c', '#14203c']);

    layer(g, cam, 1.0, () => {
      drawGroupChatPhone(g, W * 0.5, H * 0.53, 1.24, lt);
    });

    hudHeader(g, lt, { title: 'GROUP CHAT', status: 'EVERYONE KNOWS', dotColor: '#38bdf8', boxed: false, y: 235 });
  }
});

// s015 (28.10–30.86): "Now it asks, who's next?"
registerShot('s015', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.76, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#0e0814', '#1a0e24', '#28102c']);

    layer(g, cam, 1.0, () => {
      drawTruthAppPhone(g, W * 0.5, H * 0.53, 1.24, lt, {
        targetName: "WHO'S NEXT?",
        timerStr: '00:10',
        locked: false,
        promptMode: true,
        statusLabel: 'SELECT NEXT TARGET',
        bottomLabel: 'TAP OR DELETE',
      });
    });

    hudHeader(g, lt, { title: 'NEW PROMPT', status: "WHO'S NEXT?", dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s016 (30.86–33.34): "10, 9, 8..."
registerShot('s016', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 2.48, 'handheld', { shakeAmp: 6 });
    backdrop(g, ['#12050b', '#220914', '#300b1a']);

    const num = lt < 0.82 ? 10 : lt < 1.64 ? 9 : 8;
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.36, 205, {
        outfit: HERO, expr: 'panic', blink: blinkAt(lt),
        rimColor: '#ef4444', sway: Math.sin(lt * 12) * 4
      });
      text(g, `${num}`, W * 0.5, 1440, { size: 195, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s017 (33.34–35.24): "Tap a friend, or delete it."
registerShot('s017', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.90, 'dollyIn', { zoom: 0.07 });
    backdrop(g, ['#070a16', '#0f162a', '#161428']);

    layer(g, cam, 1.0, () => {
      rr(g, 90, 620, 410, 420, 28);
      g.fillStyle = 'rgba(251,191,36,0.14)'; g.fill();
      g.strokeStyle = '#fbbf24'; g.lineWidth = 4; g.stroke();
      text(g, 'TAP A FRIEND', 295, 815, { size: 42, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
      text(g, 'CHAOS MODE', 295, 875, { size: 24, weight: 800, color: '#fde68a', align: 'center', font: FONTS.ui });

      rr(g, 580, 620, 410, 420, 28);
      g.fillStyle = 'rgba(34,255,153,0.14)'; g.fill();
      g.strokeStyle = '#22ff99'; g.lineWidth = 4; g.stroke();
      text(g, 'DELETE APP', 785, 815, { size: 42, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
      text(g, 'END THE CURSE', 785, 875, { size: 24, weight: 800, color: '#86efac', align: 'center', font: FONTS.ui });
    });

    hudHeader(g, lt, { title: 'FINAL CHOICE', status: 'DECIDE NOW', dotColor: '#fbbf24', boxed: false, y: 235 });
  }
});

// s018 (35.24–37.05): "3, 2, 1..."
registerShot('s018', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 1.81, 'impact', { zoom: 0.12 });
    backdrop(g, ['#18050b', '#2a0814', '#380a1a']);

    const num = lt < 0.60 ? 3 : lt < 1.20 ? 2 : 1;
    layer(g, cam, 1.0, () => {
      drawTruthAppPhone(g, W * 0.5, H * 0.42, 0.92, lt, {
        targetName: 'TIME UP',
        timerStr: `00:0${num}`,
        locked: true,
        danger: true,
        statusLabel: 'AUTO-SELECTING...',
        bottomLabel: 'DECIDE NOW',
      });
      text(g, `${num}`, W * 0.5, 1490, { size: 190, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title });
    });
  }
});

// s019 (37.05–41.80): [LAUGH #3 @ 37.05–38.30] "Send this to the friend who wouldn't survive one hour of truth."
registerShot('s019', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 4.75, 'dollyIn', { zoom: 0.05 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    const isLaughing = info.globalT < 38.45;
    layer(g, cam, 0.5, () => {
      ring(g, W * 0.5, H * 0.34, 295, 1.5, 'rgba(251, 191, 36, 0.22)');
      ring(g, W * 0.5, H * 0.34, 370, 1.5, 'rgba(34, 255, 153, 0.22)');
    });

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.34, 205, {
        outfit: HERO,
        expr: isLaughing ? 'joy' : 'smirk',
        talk: isLaughing ? 0 : talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#ffc68a',
        sway: isLaughing ? Math.sin(lt * 12) * 6 : Math.sin(lt * 3) * 2
      });
    });

    text(g, 'TAP SOMEONE?', W * 0.25, 1300, { size: 46, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, 'CHAOS MODE', W * 0.25, 1362, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });
    text(g, 'OR DELETE APP', W * 0.75, 1300, { size: 46, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    text(g, 'PLAY IT SAFE', W * 0.75, 1362, { size: 28, weight: 700, color: '#86efac', align: 'center', font: FONTS.ui });

    const pulse = 0.75 + 0.25 * Math.sin(lt * 6);
    text(g, 'SEND TO YOUR HONEST FRIEND', W * 0.5, 1530, {
      size: 36, weight: 900, color: `rgba(255,255,255,${pulse})`, align: 'center', font: FONTS.ui
    });
  }
});

// s020 (41.80–45.20): "Do you tap someone else, or delete the app?"
registerShot('s020', {
  draw(g, lt, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, 3.40, 'dollyIn', { zoom: 0.05 });
    backdrop(g, ['#060814', '#0c1022', '#160c20']);

    layer(g, cam, 0.5, () => {
      ring(g, W * 0.5, H * 0.34, 295, 1.5, 'rgba(251, 191, 36, 0.22)');
      ring(g, W * 0.5, H * 0.34, 370, 1.5, 'rgba(34, 255, 153, 0.22)');
    });

    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, H * 0.34, 205, {
        outfit: JAKE, expr: 'annoyed',
        blink: blinkAt(lt), rimColor: '#22ff99',
        sway: Math.sin(lt * 3) * 2
      });
    });

    text(g, 'TAP SOMEONE?', W * 0.25, 1300, { size: 46, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title });
    text(g, 'CHAOS MODE', W * 0.25, 1362, { size: 28, weight: 700, color: '#fde68a', align: 'center', font: FONTS.ui });
    text(g, 'OR DELETE APP', W * 0.75, 1300, { size: 46, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });
    text(g, 'PLAY IT SAFE', W * 0.75, 1362, { size: 28, weight: 700, color: '#86efac', align: 'center', font: FONTS.ui });

    const pulse = 0.75 + 0.25 * Math.sin(lt * 6);
    text(g, 'COMMENT YOUR CHOICE', W * 0.5, 1530, {
      size: 36, weight: 900, color: `rgba(255,255,255,${pulse})`, align: 'center', font: FONTS.ui
    });
  }
});
