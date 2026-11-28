// scenes/shots/02_catapult_atmos.js — s006..s009: Street Launch Blur, Ocean Tsunami, X-Ray Atmos, Space Blowout
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame } from '/engine/ui2d.js';
import { stars, speedLines, rings, dust, cameraMotionBlur } from '/engine/fx2d.js';
import { cityVertical } from '../sets/city_vertical.js';
import { HERO, JAKE, MAYA } from '../cast.js';

function drawCar(g, x, y, col = '#d9483b', s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -90, -24, 180, 44, 12); g.fillStyle = col; g.fill();
  poly(g, [[-56, -24], [-32, -56], [42, -56], [68, -24]], col);
  g.fillStyle = '#0f172a';
  poly(g, [[-44, -26], [-26, -48], [6, -48], [6, -26]], '#0f172a');
  poly(g, [[14, -26], [14, -48], [36, -48], [54, -26]], '#0f172a');
  circle(g, -54, 22, 20, '#0c0c12'); circle(g, -54, 22, 9, '#94a3b8');
  circle(g, 54, 22, 20, '#0c0c12'); circle(g, 54, 22, 9, '#94a3b8');
  g.restore();
}

// s006 (13.30 -> 17.20s): Fast pan across street canyon with cars + Maya launching sideways
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panRight', { amt: 1.25 });
    layer(g, cam, 0.35, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      const k = ease.power2In(prog(lt, 0.15, info.dur));
      speedLines(gg, lt, { cx: 180, cy: 960, count: 40, color: '#ffc68a', a: 0.28, inner: 80 });
      cameraMotionBlur(gg, mgg => {
        drawCar(mgg, lerp(160, 1280, k), lerp(1360, 740, k), '#ef4444', 1.25);
        drawCar(mgg, lerp(-220, 960, k), lerp(1280, 560, k), '#3b82f6', 1.05);
      }, -65, 24, 4);
      // Maya launching off street lamp
      drawFigure(gg, {
        x: lerp(340, 1140, ease.in(prog(lt, 0.4, info.dur))),
        y: lerp(1340, 860, ease.in(prog(lt, 0.4, info.dur))),
        s: 1.9, rot: 0.55 + lt * 0.9, pose: POSES.fall, expr: 'terrified',
        outfit: MAYA, rim: { color: '#ffaa00' }, shadow: false
      });
    });
    hudHeader(g, lt, { title: 'SURFACE LAUNCH', status: '1,000 MPH', y: 240, dotColor: '#ef4444' });
  }
});

// s007 (17.20 -> 20.80s): Tsunami ocean wall & MC + Jake launched sideways like supersonic bullets
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 1.1 });
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#071324', '#0f2847', '#1a4269']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.6, gg => {
      // Surging tidal ocean wall rising diagonally
      const waveY = lerp(1520, 940, ease.power4Out(prog(lt, 0.1, 2.2)));
      gg.fillStyle = linGrad(gg, 0, waveY, 0, E.H, ['#38bdf8', '#0284c7', '#0c4a6e']);
      gg.beginPath(); gg.moveTo(-200, E.H + 100);
      for (let x = -200; x <= E.W + 200; x += 60) {
        const crest = Math.sin(x * 0.006 - lt * 4) * 55 - (x / E.W) * 260;
        gg.lineTo(x, waveY + crest);
      }
      gg.lineTo(E.W + 200, E.H + 100); gg.closePath(); gg.fill();
    });
    layer(g, cam, 1.0, gg => {
      const k = ease.power2Out(prog(lt, 0.05, info.dur));
      const mx = lerp(180, 860, k), my = lerp(920, 720, k);
      const jx = lerp(80, 620, k), jy = lerp(1140, 960, k);
      // Mach shockwave cone around MC
      gg.strokeStyle = 'rgba(255, 255, 255, 0.55)'; gg.lineWidth = 4;
      gg.beginPath(); gg.moveTo(mx + 80, my - 20); gg.lineTo(mx - 220, my - 150);
      gg.moveTo(mx + 80, my - 20); gg.lineTo(mx - 220, my + 110); gg.stroke();
      cameraMotionBlur(gg, mgg => {
        drawFigure(mgg, { x: mx, y: my, s: 1.9, rot: 1.25, pose: POSES.dive, expr: 'panic', outfit: HERO, rim: { color: '#ffaa00' }, rim2: { color: '#7ee8ff' }, shadow: false });
      }, -55, 16, 4);
      drawFigure(gg, { x: jx, y: jy, s: 1.65, rot: 0.8 + lt * 1.4, pose: POSES.fall, expr: 'scared', outfit: JAKE, rim: { color: '#7ee8ff' }, shadow: false });
    });
    hudHeader(g, lt, { title: 'OCEANS & PEOPLE', status: 'MACH 1.35', y: 240, dotColor: '#38bdf8' });
  }
});

// s008 (20.80 -> 24.30s): X-Ray Satellite View — Earth's atmosphere detaching outward
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.9 });
    xrayFrame(g, lt, { title: 'ATMOS-SCAN · O₂', rightLabel: 'ESCAPING' }, gg => {
      layer(gg, cam, 0.4, sgg => stars(sgg, lt, { count: 140, area: [0, 0, E.W, E.H] }));
      layer(gg, cam, 1.0, sgg => {
        const cy = 2240, r = 1040, lift = ease.power2In(prog(lt, 0.4, info.dur)) * 240;
        // Curved planetary horizon
        circle(sgg, E.W / 2, cy, r, '#0b2247');
        ring(sgg, E.W / 2, cy, r, 6, '#38bdf8');
        // Detaching cyan air shell
        sgg.strokeStyle = 'rgba(148, 240, 70, 0.55)'; sgg.lineWidth = 42;
        sgg.beginPath(); sgg.arc(E.W / 2, cy - lift, r + 60, Math.PI * 1.32, Math.PI * 1.68); sgg.stroke();
        // Outward escape vectors
        for (let a = -0.35; a <= 0.35; a += 0.175) {
          const ang = -Math.PI / 2 + a;
          const x0 = E.W / 2 + Math.cos(ang) * (r + 50), y0 = cy + Math.sin(ang) * (r + 50);
          const x1 = x0 + Math.cos(ang) * (140 + lift * 1.2), y1 = y0 + Math.sin(ang) * (140 + lift * 1.2);
          seg(sgg, [[x0, y0], [x1, y1]], 5, '#ef4444');
          poly(sgg, [[x1, y1], [x1 - Math.cos(ang - 0.4) * 24, y1 - Math.sin(ang - 0.4) * 24], [x1 - Math.cos(ang + 0.4) * 24, y1 - Math.sin(ang + 0.4) * 24]], '#ef4444');
        }
      });
    });
  }
});

// s009 (24.30 -> 27.70s): Violent Atmospheric Explosion into Deep Space
registerShot('s009', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { at: 0.08, amt: 1.0 });
    g.fillStyle = '#03060f'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.3, gg => stars(gg, lt, { count: 220, area: [0, 0, E.W, E.H] }));
    layer(g, cam, 1.0, gg => {
      const cy = 1920, r = 740;
      glow(gg, E.W / 2, cy - r, 520, '#38bdf8', 0.45);
      circle(gg, E.W / 2, cy, r, radGrad(gg, E.W / 2, cy - r, 40, r, ['#1d4ed8', '#0b1d42', '#04091a']));
      rings(gg, E.W / 2, cy - r + 40, lt, { count: 4, r0: 120, r1: 980, color: '#7ee8ff', a: 0.55, speed: 0.9, w: 6 });
      speedLines(gg, lt, { cx: E.W / 2, cy: cy - 120, count: 60, color: '#93c5fd', a: 0.35, inner: 220 });
      dust(gg, lt, { count: 70, color: '#7ee8ff', speed: 260, size: 4, a: 0.75 });
    });
    hudHeader(g, lt, { title: 'ATMOSPHERE LOSS', status: '5.1e18 KG', y: 240, dotColor: '#38bdf8' });
  }
});
