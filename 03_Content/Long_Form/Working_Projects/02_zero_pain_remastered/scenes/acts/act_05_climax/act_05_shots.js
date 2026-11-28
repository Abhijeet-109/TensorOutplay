import { registerShot, cameraRig, layer, prog, ease, lerp, seg, circle, rr, poly, glow, alpha, text, FONTS, rng } from '/engine/core.js';
import { drawFigure, bigFace, POSES, walkPose, blinkAt } from '/engine/rig2d.js';
import { realisticFire, rain, fog, lampPost, sparkle } from '/engine/fx2d.js';
import { ecgMonitor } from '/engine/ui2d.js';
import { preloadIcons, drawIconProp, bonkCloud } from '/engine/longform.js';
import { CAST } from '../../cast.js';

await preloadIcons('lucide');

// s30: Burning Warehouse Interior — Steel I-Beam Rafter pinning Child 1 while Kid 2 panics
registerShot('s30_child_pinned', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'handheld', { amt: 0.7 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#1b0908'; g.fillRect(-400, -200, 2720, 1480);
      // Exposed charred warehouse girders & glowing embers
      seg(g, [[280, -100], [280, GY]], 28, '#291716');
      seg(g, [[1640, -100], [1640, GY]], 28, '#291716');
      g.fillStyle = '#161116'; g.fillRect(-400, GY, 2720, 320);
      realisticFire(g, t, { x: 340, y: GY, w: 380, h: 360, seed: 30, tongues: 10 });
      realisticFire(g, t, { x: 1580, y: GY, w: 400, h: 380, seed: 31, tongues: 12 });
    });
    layer(g, cam, 1.0, () => {
      // Child 2 beside beam calling out
      drawFigure(g, { x: 1320, y: GY, s: 1.08, facing: -1, pose: POSES.handsOnHead, outfit: CAST.kid2, expr: 'scared', blink: blinkAt(t) });
      // Pinned Child 1 kneeling beneath red-hot fallen iron rafter
      drawFigure(g, {
        x: 920, y: GY, s: 1.08, facing: 1,
        pose: { sh: [-18, -110], hip: [-24, -44], head: [-14, -148], kF: [24, -22], fF: [36, 0], kB: [-34, -14], fB: [-54, 0], eF: [18, -76], hF: [42, -52], eB: [-4, -76], hB: [18, -48] },
        outfit: CAST.kid1, expr: 'terrified', blink: blinkAt(t),
      });
      // Angled heavy iron rafter pinning across lower legs
      g.save(); g.translate(920, GY - 48); g.rotate(-0.14);
      rr(g, -420, -28, 840, 56, 6); g.fillStyle = '#3f2e2e'; g.fill();
      g.strokeStyle = '#fb923c'; g.lineWidth = 4; g.stroke();
      g.restore();
      glow(g, 920, GY - 48, 220, '#ff5500', 0.35);
    });
  }
});

// s31: Wrist Monitor Flashes Crimson (198 BPM Redline) + Determined BigFace Facing Flames
registerShot('s31_wrist_redline', {
  draw(g, t, info) {
    g.fillStyle = '#18080a'; g.fillRect(0, 0, 1920, 1080);
    const pulse = 0.25 + 0.2 * Math.sin(t * 14);
    glow(g, 960, 626, 560, '#ef4444', pulse);
    bigFace(g, 960, 626, 275, { outfit: CAST.mc, expr: 'determined', blink: blinkAt(t), rimColor: '#ff7b00' });
    // Left side crimson redline wrist ECG card (X in [80, 580])
    ecgMonitor(g, t, { x: 80, y: 310, w: 500, h: 310, bpm: 198, color: '#ef4444', label: 'CARDIAC REDLINE' });
    // Right side moral choice telemetry (X in [1340, 1840])
    text(g, 'OVERLOAD ALERT', 1590, 380, { size: 28, color: '#fca5a5', spacing: 3 });
    text(g, 'SAVE YOURSELF', 1590, 445, { size: 42, color: '#94a3b8' });
    text(g, 'OR LIFT?', 1590, 520, { size: 62, color: '#ffd026', glow: 22 });
  }
});

// s32: Grounded Concrete Warehouse Floor Macro — Hands Gripping Blistering Iron + Tendon Snap
registerShot('s32_grip_snap', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'impact', { at: 1.5, amt: 0.95 });
    layer(g, cam, 1.0, () => {
      g.fillStyle = '#1c1214'; g.fillRect(-400, -200, 2720, 1480);
      // Cracked concrete warehouse floor
      g.fillStyle = '#261e24'; g.fillRect(-400, 650, 2720, 550);
      seg(g, [[280, 740], [640, 810], [890, 770]], 5, '#110d10');
      // Blistering glowing orange-red steel beam close-up
      rr(g, 120, 500, 1680, 130, 12); g.fillStyle = '#432824'; g.fill();
      g.strokeStyle = '#ff6b1a'; g.lineWidth = 6; g.stroke();
      glow(g, 960, 565, 360, '#ff4500', 0.45);
      // MC hands gripping around glowing steel
      for (const hx of [760, 1160]) {
        rr(g, hx - 48, 455, 96, 110, 24); g.fillStyle = '#0e0b12'; g.fill();
        g.strokeStyle = '#ffaa00'; g.lineWidth = 4; g.stroke();
      }
      // Tendon snap burst on narration beat ("Tendons snap...")
      bonkCloud(g, t, 960, 390, { str: 'SNAP!', start: 1.45, r: 105, color: '#ff5252' });
      sparkle(g, 760, 500, 30, '#ffd026');
      sparkle(g, 1160, 500, 30, '#ffd026');
    });
  }
});

// s33: Continuous Climax Lift (Rafter Y actively rises from GY-20 up to GY-270) freeing both kids!
registerShot('s33_heave_free', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'impact', { at: 0.4, amt: 0.85 });
    const GY = 860;
    const isOutside = t >= 2.3;
    if (!isOutside) {
      layer(g, cam, 0.75, () => {
        g.fillStyle = '#1b0908'; g.fillRect(-400, -200, 2720, 1480);
        g.fillStyle = '#151016'; g.fillRect(-400, GY, 2720, 320);
        realisticFire(g, t, { x: 300, y: GY, w: 360, h: 360, seed: 33 });
        realisticFire(g, t, { x: 1620, y: GY, w: 360, h: 360, seed: 34 });
      });
      layer(g, cam, 1.0, () => {
        const liftP = ease.out(prog(t, 0.25, 1.8));
        const rafterY = lerp(GY - 30, GY - 270, liftP);
        // Kids scrambling free to the left once lifted!
        const runOut = ease.in(prog(t, 0.9, 2.2));
        drawFigure(g, { x: lerp(940, 240, runOut), y: GY, s: 1.08, facing: -1, pose: walkPose(t * 2.5), outfit: CAST.kid1, expr: 'happy' });
        drawFigure(g, { x: lerp(1080, 360, runOut), y: GY, s: 1.08, facing: -1, pose: walkPose(t * 2.5 + 1), outfit: CAST.kid2, expr: 'happy' });
        // MC actively heaving overhead (local coords only!)
        const hLocal = (rafterY - GY) / 1.25;
        g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(960, GY + 2, 54, 9, 0, 0, Math.PI * 2); g.fill();
        drawFigure(g, {
          x: 960, y: GY, s: 1.25, facing: 1,
          pose: { sh: [0, -162], hip: [0, -90], head: [0, -200], kF: [22, -46], fF: [26, 0], kB: [-22, -46], fB: [-26, 0], eF: [36, -152], hF: [42, hLocal], eB: [-36, -152], hB: [-42, hLocal] },
          outfit: CAST.mc, expr: 'determined', rim: { color: '#ffaa00', w: 5.5 },
        });
        // Rafter visibly rising above MC & freed kids
        rr(g, 520, rafterY - 28, 880, 56, 6); g.fillStyle = '#432824'; g.fill();
        g.strokeStyle = '#fb923c'; g.lineWidth = 4; g.stroke();
      });
    } else {
      // Safe collapse onto wet asphalt outside under firefighter rescue spotlights
      layer(g, cam, 0.8, () => {
        g.fillStyle = '#0c1220'; g.fillRect(-400, -200, 2720, 1480);
        lampPost(g, 420, GY, 480, { color: '#1b2030', light: '#7ee8ff' });
        g.fillStyle = '#151926'; g.fillRect(-400, GY, 2720, 320);
        glow(g, 960, GY - 40, 420, '#3b82f6', 0.22);
      });
      layer(g, cam, 1.0, () => {
        // Firefighter & Maya/kids rushing toward fallen heroic MC
        drawFigure(g, { x: 1320, y: GY, s: 1.15, facing: -1, pose: POSES.run, outfit: CAST.firefighter, expr: 'worried' });
        drawFigure(g, { x: 880, y: GY - 14, rot: 1.45, s: 1.2, pose: POSES.relaxed, outfit: CAST.mcBandage, expr: 'sleepy', shadow: false });
        g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(880, GY + 2, 95, 11, 0, 0, Math.PI * 2); g.fill();
      });
      rain(g, t, { count: 70 });
    }
  }
});
