// age-transfer — 9:16 1080x1920 @ 60fps, Seamless Question-Loop (Canonical Mother + Integrated Hair + Continuous Loop Audio)
import { E, clamp, lerp, prog, ease, text, circle, alpha, talkAmount, cameraRig, layer, registerShot } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt, breathe, POSES } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawMother } from '/shared_assets/cast/mother_CANONICAL.js';
import {
  drawLoopMCAnchor,
  drawLivingRoom,
  drawAgeSlider,
  drawMedicalWalker,
  drawYouthStream,
  drawMotherHairTransform,
  drawMirrorScene,
  drawIntegratedSilverHair,
} from '/project/scenes/sets/_age_assets.js';

const W = 1080, H = 1920, GY = 1460;

// Local-space pose: clutching aching lower back (NOT handsOnHead!)
const POSE_CLUTCH_BACK = {
  ...POSES.stand,
  eF: [-14, -124],
  hF: [-18, -96],
  eB: [-16, -126],
  hB: [-14, -98],
};

function groundShadow(g, x, y, s = 1) {
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(x, y + 2, 34 * s, 6 * s, 0, 0, Math.PI * 2);
  g.fill();
}

// 0.00-2.98s: EXACT loop match-cut from s012, lip-synced, then smooth dollyOut into story
registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.dur || 2.98;
    const zoom = lerp(1.0, 0.74, ease.inOut(prog(lt, 2.05, dur)));
    drawLoopMCAnchor(g, W, H, HERO, info.globalT, talkAmount(info.globalT), 'worried', zoom);
  },
});

// 2.98-6.10s: Glowing Age Slider appears between MC (25) and Canonical Frail Mother (70) + walker
registerShot('s002', {
  draw(g, lt, info) {
    const dur = info.dur || 3.12;
    const cam = cameraRig(lt, dur, 'dollyIn');
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 250, GY, 1.85);
      drawFigure(g, {
        x: 250, y: GY, s: 1.85, facing: 1,
        pose: breathe(POSES.stand, lt, 0.8),
        outfit: HERO, expr: 'surprised', blink: blinkAt(lt),
      });
      groundShadow(g, 830, GY, 1.8);
      drawMother(g, {
        x: 830, y: GY, s: 1.8, facing: -1, rot: -0.09,
        pose: breathe(POSES.reach, lt, 0.6),
        expr: 'sad', blink: blinkAt(lt, 3.2, 0.13, 0.5) ? 1 : 0,
        silverAmt: 1.0, glasses: true,
      });
      drawMedicalWalker(g, 715, GY, 1.35, 0);
      const pop = ease.outBack(prog(lt, 0.1, 0.7));
      g.save();
      g.translate(540, 880);
      g.scale(pop, pop);
      drawAgeSlider(g, 0, 0, 340, 0, false, lt);
      g.restore();
    });
    hudHeader(g, lt, { title: 'ONE RULE', status: '1 YEAR FROM YOU = 1 YEAR TO HER', dotColor: '#fbbf24', boxed: false, y: 215 });
  },
});

// 6.10-9.38s: HERO drags slider (0 -> 4.5 yrs), youth energy stream flows into Mother
registerShot('s003', {
  draw(g, lt, info) {
    const dur = info.dur || 3.28;
    const cam = cameraRig(lt, dur, 'panRight');
    const yrs = lerp(0, 4.5, ease.inOut(prog(lt, 0.3, 2.8)));
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawYouthStream(g, 290, 1140, 800, 1120, lt, 0.9);
      groundShadow(g, 260, GY, 1.85);
      drawFigure(g, {
        x: 260, y: GY, s: 1.85, facing: 1,
        pose: POSES.point, outfit: HERO, expr: 'neutral', blink: blinkAt(lt),
      });
      groundShadow(g, 825, GY, 1.8);
      const mRot = lerp(-0.09, -0.04, prog(lt, 0.5, 2.8));
      drawMother(g, {
        x: 825, y: GY, s: 1.8, facing: -1, rot: mRot,
        pose: POSES.reach, expr: 'bittersweet', blink: blinkAt(lt, 3.4, 0.12, 0.7) ? 1 : 0,
        silverAmt: 0.9, glasses: true,
      });
      drawMedicalWalker(g, 710, GY, 1.35, 0);
      drawAgeSlider(g, 540, 870, 340, yrs, false, lt);
    });
    hudHeader(g, lt, { title: 'YOU: 25  |  MOM: 70', status: 'DRAGGING YOUTH ACROSS', dotColor: '#38bdf8', boxed: false, y: 215 });
  },
});

// 9.38-12.46s: +5 years — walker tips over & hits the floor with gravity + bounce
registerShot('s004', {
  draw(g, lt, info) {
    const dur = info.dur || 3.08;
    const cam = cameraRig(lt, dur, 'dollyIn');
    const dropP = prog(lt, 0.7, 1.45);
    const fallRot = -lerp(0, Math.PI * 0.48, ease.power2In(dropP));
    const bounceY = dropP >= 1 ? Math.abs(Math.sin((lt - 1.45) * 14)) * Math.exp(-(lt - 1.45) * 6) * 26 : 0;
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawYouthStream(g, 280, 1140, 800, 1100, lt, 1.0);
      groundShadow(g, 250, GY, 1.85);
      drawFigure(g, {
        x: 250, y: GY, s: 1.85, facing: 1, pose: POSES.point,
        outfit: HERO, expr: 'happy', blink: blinkAt(lt),
      });
      groundShadow(g, 820, GY, 1.85);
      const mRot = lerp(-0.04, 0, prog(lt, 0.5, 1.4));
      drawMother(g, {
        x: 820, y: GY, s: 1.85, facing: -1, rot: mRot,
        pose: posesAt(lt, [[0, 'reach'], [0.9, 'stand']], 0.35),
        expr: 'loving', blink: blinkAt(lt) ? 1 : 0,
        silverAmt: 0.75, glasses: lt < 1.2,
      });
      drawMedicalWalker(g, 690, GY - bounceY, 1.35, fallRot);
      drawAgeSlider(g, 540, 850, 330, lerp(4.5, 6.0, prog(lt, 0, 2.2)), false, lt);
    });
    hudHeader(g, lt, { title: '+5 YEARS GIVEN', status: 'MOM STANDS ON HER OWN', dotColor: '#fbbf24', boxed: false, y: 215 });
  },
});

// 12.46-15.54s: +20 years — Canonical Mother's silver-grey hair morphs smoothly into glossy black
registerShot('s005', {
  draw(g, lt, info) {
    const dur = info.dur || 3.08;
    const cam = cameraRig(lt, dur, 'dollyIn');
    const pYoung = ease.inOut(prog(lt, 0.4, 2.3));
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawMotherHairTransform(g, 540, 880, 225, pYoung, lt, 'loving');
    });
    hudHeader(g, lt, { title: `+${Math.round(lerp(5, 20, pYoung))} YEARS TRANSFERRED`, status: 'GRAY HAIR TURNS BLACK', dotColor: '#fbbf24', boxed: false, y: 215 });
  },
});

// 15.54-17.30s: Canonical Mother stands tall at 50 (jet-black hair, healthy reveal)
registerShot('s006a', {
  draw(g, lt, info) {
    const dur = info.dur || 1.76;
    const cam = cameraRig(lt, dur, 'dollyOut');
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 540, GY, 2.05);
      drawMother(g, {
        x: 540, y: GY, s: 2.05, facing: -1,
        pose: breathe(POSES.stand, lt, 1.0),
        expr: 'loving', blink: blinkAt(lt) ? 1 : 0, silverAmt: 0.0, glasses: false,
      });
    });
    hudHeader(g, lt, { title: 'MOM: AGE 50', status: 'COMPLETELY HEALTHY', dotColor: '#34d399', boxed: false, y: 215 });
  },
});

// 17.30-19.20s: Canonical Mother laughing joyfully with arms raised
registerShot('s006b', {
  draw(g, lt, info) {
    const dur = info.dur || 1.90;
    const cam = cameraRig(lt, dur, 'panLeft');
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 540, GY, 2.05);
      drawMother(g, {
        x: 540, y: GY, s: 2.05, facing: 1,
        pose: posesAt(lt, [[0, 'stand'], [0.4, 'handsUp']], 0.35),
        expr: 'loving', blink: blinkAt(lt, 2.8, 0.12) ? 1 : 0, silverAmt: 0.0, glasses: false,
      });
    });
    hudHeader(g, lt, { title: '+20 YEARS TO MOM', status: 'FULL OF LIFE AGAIN', dotColor: '#34d399', boxed: false, y: 215 });
  },
});

// 19.20-21.90s: HERO steps in front of the hallway mirror and catches reflection
registerShot('s007', {
  draw(g, lt, info) {
    const dur = info.dur || 2.70;
    const cam = cameraRig(lt, dur, 'dollyIn');
    const ageProg = prog(lt, 0.6, 2.6) * 0.45;
    layer(g, cam, 1.0, () => drawMirrorScene(g, W, H, GY, ageProg, lt, false));
    hudHeader(g, lt, { title: 'THE REFLECTION', status: 'LOOK IN THE GLASS', dotColor: '#7ee8ff', boxed: false, y: 215 });
  },
});

// 21.90-24.12s: Tight close-up inside mirror glass — deep wrinkles & head-integrated silver-grey hair
registerShot('s008', {
  draw(g, lt, info) {
    const dur = info.dur || 2.22;
    const cam = cameraRig(lt, dur, 'handheld');
    const ageProg = lerp(0.45, 1.0, ease.power2Out(prog(lt, 0.1, 1.7)));
    layer(g, cam, 1.0, () => drawMirrorScene(g, W, H, GY, ageProg, lt, true));
    hudHeader(g, lt, { title: 'YOU: AGE 45', status: 'DEEP WRINKLES & GRAY HAIR', dotColor: '#f87171', boxed: false, y: 215 });
  },
});

// 24.12-26.20s: Back locks up at 45 — hunched elder clutching his LOWER BACK (not head!)
registerShot('s009', {
  draw(g, lt, info) {
    const dur = info.dur || 2.08;
    const cam = cameraRig(lt, dur, 'impact');
    const hunch = lerp(0.02, 0.22, ease.outBack(prog(lt, 0.15, 0.8)));
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 540, GY, 2.0);
      drawFigure(g, {
        x: 540, y: GY, s: 2.0, facing: 1, rot: hunch,
        pose: POSE_CLUTCH_BACK,
        outfit: HERO, expr: 'panic', blink: false,
      });
      // Head-clipped silver hair streaks inside MC head
      g.save(); g.translate(540, GY); g.rotate(hunch); g.scale(2.0, 2.0);
      drawIntegratedSilverHair(g, POSES.stand.head[0], POSES.stand.head[1], 26, 1.0);
      g.restore();
      // Red back-spasm pulse rings right at MC's clutched lower back
      const pr = 25 + ((lt * 90) % 70);
      g.strokeStyle = alpha('#ef4444', 1 - (pr - 25) / 70);
      g.lineWidth = 5;
      g.beginPath(); g.arc(495, GY - 195, pr, 0, Math.PI * 2); g.stroke();
    });
    hudHeader(g, lt, { title: 'BACK LOCKED UP', status: 'AGE JUMPED 25 → 45', dotColor: '#ef4444', boxed: false, y: 215 });
  },
});

// 26.20-28.96s: Emotional peak — Canonical Mother (50) touches aged HERO's cheek with tears, begging to pull back
registerShot('s010', {
  draw(g, lt, info) {
    const dur = info.dur || 2.76;
    const cam = cameraRig(lt, dur, 'dollyIn');
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 410, GY, 2.05);
      drawFigure(g, {
        x: 410, y: GY, s: 2.05, facing: 1, rot: 0.10,
        pose: POSES.stand,
        outfit: HERO, expr: 'worried', blink: blinkAt(lt),
      });
      g.save(); g.translate(410, GY); g.rotate(0.10); g.scale(2.05, 2.05);
      drawIntegratedSilverHair(g, POSES.stand.head[0], POSES.stand.head[1], 26, 1.0);
      g.restore();

      groundShadow(g, 650, GY, 2.05);
      drawMother(g, {
        x: 650, y: GY, s: 2.05, facing: -1,
        pose: { ...POSES.reach, hF: [72, -196] },
        expr: 'sad', tear: true, blink: blinkAt(lt, 3.0, 0.12, 0.3) ? 1 : 0,
        silverAmt: 0.0, glasses: false,
      });
    });
    hudHeader(g, lt, { title: 'PULL IT BACK', status: 'SHE BEGS YOU TO UNDO IT', dotColor: '#ffc68a', boxed: false, y: 215 });
  },
});

// 28.96-30.60s: Slider flashes LOCKED red — cannot take the years back
registerShot('s011', {
  draw(g, lt, info) {
    const dur = info.dur || 1.64;
    const cam = cameraRig(lt, dur, 'handheld');
    layer(g, cam, 0.35, () => drawLivingRoom(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawAgeSlider(g, 540, 920, 420, 20, true, lt);
    });
    hudHeader(g, lt, { title: 'NO UNDO', status: 'PERMANENT TRADE', dotColor: '#ef4444', boxed: false, y: 215 });
  },
});

// 30.60-32.38s: EXACT loop match-cut anchor — matches s001 Frame 0 pixel-for-pixel!
registerShot('s012', {
  draw(g, lt, info) {
    drawLoopMCAnchor(g, W, H, HERO, info.globalT, talkAmount(info.globalT), 'worried', 1.0);
  },
});
