import { registerShot, cameraRig, layer, prog, ease, lerp, seg, circle, rr, poly, glow, alpha, text, FONTS, rng, talkAmount } from '/engine/core.js';
import { drawFigure, drawSeatedFigure, bigFace, drawAnimal, POSES, walkPose, blinkAt } from '/engine/rig2d.js';
import { counter, stool, windowFrame, clouds, sun, snow, lampPost, sparkle } from '/engine/fx2d.js';
import { xrayFrame, thermometerCompare } from '/engine/ui2d.js';
import { preloadIcons, drawIconProp, thoughtBubble, polaroidFrame, animeBurst, bonkCloud } from '/engine/longform.js';
import { CAST } from '../../cast.js';

await preloadIcons('lucide');

// s12: Real 3D Three.js Rooftop Triumph Orbit — MC bathed in golden sunset above skyline
registerShot('s12_godhood_3d', {
  kind: '3d',
  init(T) {
    const st = T.stage({ mood: 'golden', fov: 38, fog: [18, 70], keyPos: [-10, 12, 8], keyIntensity: 2.9, ambient: 1.2 });
    st.add(T.box(14, 1.2, 14, '#241e2f', 0, -0.6, 0));
    st.add(T.box(14, 0.8, 0.45, '#352b44', 0, 0.4, -6.8));
    st.add(T.box(14, 0.8, 0.45, '#352b44', 0, 0.4, 6.8));
    const bldgs = [
      [-14, -18, 5, 22, 5, '#1b182c'], [-6, -22, 6, 28, 6, '#231e38'],
      [5, -20, 5.5, 25, 5.5, '#1d1930'], [14, -17, 5, 20, 5, '#261f3a'],
      [-16, -6, 4.5, 18, 5, '#191628'], [16, -5, 5, 19, 5, '#1f1a32'],
    ];
    for (const [x, z, w, h, d, c] of bldgs) {
      const b = T.building(w, h, d, { color: c, win: '#ffd38a', lit: 0.55, seed: Math.abs(x) + 3 });
      b.position.set(x, h / 2 - 14, z);
      st.add(b);
    }
    const mc = T.figure3D(CAST.mc, { rim: '#ffbe0b', pose: POSES.stand, s: 1.15 });
    mc.position.set(0, 0, 0);
    st.add(mc);
    const s1 = T.shaft(4.5, 14, '#ffd080', 0.09); s1.position.set(-2.5, 5, -2); s1.rotation.z = -0.35; st.add(s1);
    const s2 = T.shaft(4.5, 14, '#ffd080', 0.08); s2.position.set(2.5, 5, -3); s2.rotation.z = -0.35; st.add(s2);
    return { stage: st, mc };
  },
  draw(s, t, info, T) {
    const raise = ease.out(prog(t, 0.1, 1.3));
    s.mc.setPose({
      sh: [0, -174], hip: [0, -96], head: [0, -214],
      kF: [12, -48], fF: [16, 0], kB: [-12, -48], fB: [-14, 0],
      eF: [lerp(24, 42, raise), lerp(-128, -162, raise)], hF: [lerp(34, 58, raise), lerp(-92, -212, raise)],
      eB: [lerp(-22, -42, raise), lerp(-128, -162, raise)], hB: [lerp(-30, -58, raise), lerp(-92, -212, raise)],
    });
    T.orbit(s.stage.camera, t, { target: [0, 1.1, 0], radius: [6.8, 4.4], height: [1.5, 2.7], from: -1.05, to: 0.45, dur: info.dur });
  },
});

// s13: Cozy Retro Diner Counter — MC perched on diner stool crunching ghost peppers + Scoville compare
registerShot('s13_peppers_diner', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.15 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#241622'; g.fillRect(-400, -200, 2720, 1480);
      g.fillStyle = '#381f2c'; g.fillRect(-400, 440, 2720, 460);
      g.fillStyle = '#15101a'; g.fillRect(-400, GY, 2720, 320);
      for (const lx of [420, 960]) {
        seg(g, [[lx, -40], [lx, 170]], 4, '#111');
        poly(g, [[lx - 55, 210], [lx + 55, 210], [lx + 24, 170], [lx - 24, 170]], '#d97706');
        glow(g, lx, 250, 220, '#fbbf24', 0.22);
      }
      // Diner counter behind/beside barstool
      counter(g, { x: 160, y: GY, w: 940, h: 175, color: '#3b2128', top: '#991b1b', doors: 4 });
    });
    layer(g, cam, 1.0, () => {
      stool(g, 470, GY, 1.25, '#2b202e');
      drawSeatedFigure(g, { x: 470, y: GY, s: 1.25, facing: 1, outfit: CAST.mc, expr: 'crunchy', talk: talkAmount(info.globalT) }, GY - 90);
      drawAnimal(g, { type: 'cat', x: 990, y: GY - 183, s: 1.0, facing: -1, t, color: '#e67e22' });
      // Bowl piled with bright crimson ghost peppers on counter top (y = GY - 183)
      poly(g, [[660, GY - 203], [820, GY - 203], [790, GY - 183], [690, GY - 183]], '#f4efe6');
      for (let i = 0; i < 6; i++) {
        circle(g, 695 + i * 20, GY - 213 - (i % 2) * 14, 14, i % 2 ? '#ef4444' : '#f97316');
      }
      drawIconProp(g, 'flame', 740, GY - 275, 58, { color: '#ef4444', glowAmt: 14 });
      // Right-half Scoville thermometer comparison
      thermometerCompare(g, t, {
        left: { label: 'JALAPENO', val: '5,000 SHU', ratio: 0.08, color: '#38bdf8' },
        right: { label: 'GHOST PEPPER', val: '1.04M SHU', ratio: 0.96, color: '#ef4444' },
        badgeText: '200x', badgeSub: 'HOTTER', x: 1470, y: 500, start: 0.15,
      });
      text(g, 'PAIN FELT: ZERO', 1470, 815, { size: 30, color: '#7ee8ff', glow: 14 });
    });
  }
});

// s14: Cafe Booth — MC cheerful with pepper while best friend Jake stares across table
registerShot('s14_jake_cafe', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'panLeft', { amt: 0.65 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#1f1829'; g.fillRect(-400, -200, 2720, 1480);
      windowFrame(g, { x: 520, y: 120, w: 880, h: 380, cols: 4, rows: 2, frame: '#452b22', bar: 10 }, (gg, x, y, w, h) => {
        gg.fillStyle = '#253154'; gg.fillRect(x, y, w, h);
        sun(gg, x + w * 0.25, y + h * 0.35, 36);
      });
      g.fillStyle = '#14111d'; g.fillRect(-400, GY, 2720, 320);
      rr(g, 690, GY - 190, 540, 24, 8); g.fillStyle = '#6d442b'; g.fill();
      g.fillStyle = '#3e271b'; g.fillRect(945, GY - 166, 30, 166);
      g.fillStyle = '#2c1b14'; g.fillRect(830, GY - 14, 260, 14);
    });
    layer(g, cam, 1.0, () => {
      stool(g, 590, GY, 1.2, '#2d2236');
      drawSeatedFigure(g, { x: 590, y: GY, s: 1.2, facing: 1, outfit: CAST.mc, expr: 'smile', blink: blinkAt(t) }, GY - 86);
      stool(g, 1330, GY, 1.2, '#2d2236');
      const tilt = Math.sin(t * 28) * 0.03;
      g.save(); g.translate(1330, GY); g.rotate(tilt);
      drawSeatedFigure(g, { x: 0, y: 0, s: 1.2, facing: -1, outfit: CAST.jake, expr: 'shocked', prop: 'cup' }, -86);
      g.restore();
      thoughtBubble(g, t, 1480, 310, { str: 'WAIT... WHAT?!', type: 'speech', w: 300, h: 100, start: 0.3, tailX: 1350, tailY: 430 });
    });
  }
});

// s14b: Jake Stunned Comedic Silence Drop
registerShot('s14b_stunned_beat', {
  draw(g, t, info) {
    animeBurst(g, t, { bg: '#2c1238', lines: 76 });
    bigFace(g, 960, 626, 278, { outfit: CAST.jake, expr: 'terrified', blink: blinkAt(t), rimColor: '#ffbe0b' });
    text(g, '1,041,427 SHU?!', 320, 420, { size: 40, color: '#ffd026', stroke: 6, strokeColor: '#0a0812', glow: 14 });
    bonkCloud(g, t, 1520, 380, { str: 'STUNNED', start: 0.05, r: 95, color: '#7ee8ff' });
  }
});

// s15: Snowy Alpine Mountain Trail — MC barefoot sprinting over jagged blue ice
registerShot('s15_ice_sprint', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'panRight', { amt: 0.85 });
    const GY = 860;
    layer(g, cam, 0.55, () => {
      const gr = g.createLinearGradient(0, -200, 0, GY);
      gr.addColorStop(0, '#0d1d38'); gr.addColorStop(1, '#1e4270');
      g.fillStyle = gr; g.fillRect(-400, -200, 2720, 1480);
      clouds(g, { y: 180, count: 5, color: '#bae6fd', a: 0.16 });
      poly(g, [[-200, GY], [280, 340], [640, GY]], '#173054');
      poly(g, [[480, GY], [920, 250], [1360, GY]], '#1c3b66');
      poly(g, [[1120, GY], [1580, 310], [2120, GY]], '#162d4f');
    });
    layer(g, cam, 0.85, () => {
      g.fillStyle = '#cfe8ff'; g.fillRect(-400, GY, 2720, 340);
      for (let ix = 160; ix < 1860; ix += 210) {
        poly(g, [[ix, GY + 8], [ix + 35, GY - 54], [ix + 75, GY + 8]], '#7dd3fc');
      }
    });
    layer(g, cam, 1.0, () => {
      const mx = lerp(260, 1540, prog(t, 0, info.dur));
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(mx, GY + 2, 42, 7, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, { x: mx, y: GY, s: 1.18, facing: 1, pose: walkPose(t * 2.2), outfit: CAST.mcBarefoot, expr: 'happy', blink: blinkAt(t), rim: { color: '#7ee8ff' } });
      drawIconProp(g, 'snowflake', 240, 210, 74, { color: '#bae6fd', rot: t * 0.6, glowAmt: 14 });
      text(g, 'BAREFOOT AT -12°C', 320, 210, { size: 30, color: '#e0f2fe', align: 'left', spacing: 2 });
    });
    snow(g, t, { count: 95 });
  }
});

// s16: Industrial Weightlifting Gym — MC lifting curved heavy barbell until iron bends
registerShot('s16_gym_iron', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'impact', { at: 1.4, amt: 0.7 });
    const GY = 870;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#151924'; g.fillRect(-400, -200, 2720, 1480);
      rr(g, 260, 160, 1400, 560, 12); g.fillStyle = '#1d2436'; g.fill();
      g.strokeStyle = '#334155'; g.lineWidth = 6; g.stroke();
      seg(g, [[540, 200], [540, GY]], 18, '#475569');
      seg(g, [[1380, 200], [1380, GY]], 18, '#475569');
      g.fillStyle = '#0f121a'; g.fillRect(-400, GY, 2720, 320);
      glow(g, 960, 420, 420, '#ffaa00', 0.22);
    });
    layer(g, cam, 1.0, () => {
      const p = ease.inOut(prog(t, 0.3, 2.2));
      const liftY = lerp(GY - 210, GY - 310, p);
      const bend = p * 54;
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(960, GY + 2, 58, 9, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        x: 960, y: GY, s: 1.25, facing: 1,
        pose: {
          sh: [0, -162], hip: [0, -90], head: [0, -200],
          kF: [24, -46], fF: [28, 0], kB: [-24, -46], fB: [-28, 0],
          eF: [42, -135], hF: [52, (liftY - GY) / 1.25], eB: [-42, -135], hB: [-52, (liftY - GY) / 1.25],
        },
        outfit: CAST.mc, expr: 'determined', blink: blinkAt(t),
      });
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 10; g.beginPath();
      g.moveTo(640, liftY + bend);
      g.quadraticCurveTo(960, liftY - bend * 0.4, 1280, liftY + bend);
      g.stroke();
      for (const px of [645, 675, 1245, 1275]) {
        rr(g, px - 12, liftY + bend - 72, 24, 144, 6); g.fillStyle = '#dc2626'; g.fill();
      }
      drawIconProp(g, 'dumbbell', 1660, 260, 82, { color: '#fbbf24', glowAmt: 14 });
      text(g, 'NO MUSCLE FATIGUE SIGNAL', 960, 120, { size: 30, color: '#cbd5e1', spacing: 3 });
    });
  }
});

// s17: Framed Clinical X-Ray Workstation — Silent Muscle Fiber Tearing
registerShot('s17_fibers_xray', {
  draw(g, t, info) {
    xrayFrame(g, t, { title: 'BICEPS BRACHII · FIBER SCAN', rightLabel: 'TEARS ACTIVE', color: '#7ee8ff', top: 120, bottom: 100 }, (gg) => {
      const tear = ease.inOut(prog(t, 0.7, 2.8));
      // Glowing striated muscle fiber bundle inside clinical scanner viewport
      for (let i = 0; i < 9; i++) {
        const fy = 260 + i * 54;
        const broken = i >= 2 && i <= 6;
        if (!broken) {
          seg(gg, [[160, fy], [1100, fy]], 14, '#7ee8ff');
        } else {
          const gap = tear * 95;
          seg(gg, [[160, fy], [630 - gap, fy - tear * 12]], 14, '#ef4444');
          seg(gg, [[630 + gap, fy + tear * 12], [1100, fy]], 14, '#ef4444');
          if (tear > 0.2) circle(gg, 630, fy, 9 * tear, '#fca5a5');
        }
      }
      // Right clinical telemetry panel
      rr(gg, 1210, 240, 580, 480, 16); gg.fillStyle = '#0e192b'; gg.fill();
      gg.strokeStyle = '#334155'; gg.lineWidth = 3; gg.stroke();
      drawIconProp(gg, 'activity', 1300, 340, 68, { color: '#ef4444', glowAmt: 14 });
      text(gg, 'TISSUE DAMAGE', 1370, 335, { size: 26, color: '#fca5a5', align: 'left' });
      text(gg, 'SILENT TEARS', 1370, 385, { size: 38, color: '#ef4444', align: 'left' });
      drawIconProp(gg, 'zap', 1300, 540, 68, { color: '#7ee8ff', glowAmt: 12 });
      text(gg, 'PAIN SIGNAL', 1370, 535, { size: 26, color: '#94a3b8', align: 'left' });
      text(gg, '0.00 mV', 1370, 588, { size: 44, color: '#7ee8ff', align: 'left' });
    });
  }
});

// s18: Wet Cobblestone Alley — Broken Glass Shards + Red Footprints + Evidence Polaroid
registerShot('s18_broken_glass', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'panRight', { amt: 0.65 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#131122'; g.fillRect(-400, -200, 2720, 1480);
      lampPost(g, 320, GY, 480, { color: '#1b1629', light: '#ffbe55' });
      lampPost(g, 1620, GY, 480, { color: '#1b1629', light: '#ffbe55' });
      g.fillStyle = '#1b192b'; g.fillRect(-400, GY, 2720, 340);
      const r = rng(18);
      for (let i = 0; i < 18; i++) {
        const gx = 320 + i * 65 + r() * 20, gy = GY + 24 + r() * 45;
        poly(g, [[gx, gy], [gx + 16, gy - 12], [gx + 22, gy + 8]], '#7ee8ff');
      }
      const stepCount = Math.floor(prog(t, 0.2, 3.6) * 6);
      for (let s = 0; s < stepCount; s++) {
        const fx = 280 + s * 165;
        g.fillStyle = '#dc2626';
        g.beginPath(); g.ellipse(fx, GY + 58 + (s % 2) * 18, 28, 12, 0, 0, Math.PI * 2); g.fill();
      }
    });
    layer(g, cam, 1.0, () => {
      const mx = lerp(420, 1180, prog(t, 0, info.dur));
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(mx, GY + 2, 40, 7, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, { x: mx, y: GY, s: 1.18, facing: 1, pose: walkPose(t * 1.4), outfit: CAST.mcBarefoot, expr: 'neutral', blink: blinkAt(t) });
      polaroidFrame(g, t, { x: 1520, y: 360, w: 380, h: 430, angle: 0.06, caption: 'NO WARNING SIGNAL', start: 0.5 }, (gg, px, py, pw, ph) => {
        gg.fillStyle = '#181826'; gg.fillRect(px, py, pw, ph);
        poly(gg, [[px + 70, py + 210], [px + 170, py + 110], [px + 250, py + 230]], '#7dd3fc');
        circle(gg, px + 185, py + 245, 42, '#dc2626');
        sparkle(gg, px + 170, py + 110, 26, '#ffffff');
      });
    });
  }
});
