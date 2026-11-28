// scenes/shots/04_impact_finale.js — s015..s018: Terminal Plunge, Ground Crash, Scarred Ruins, Architectural CTA Finale
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, drawFigureTopDown, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, readout } from '/engine/ui2d.js';
import { stars, speedLines, rings, dust, cameraMotionBlur, officeScene, portalDoor } from '/engine/fx2d.js';
import { cityVertical } from '../sets/city_vertical.js';
import { HERO, JAKE, MAYA } from '../cast.js';

function drawCar(g, x, y, col = '#d9483b', s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rr(g, -90, -24, 180, 44, 12); g.fillStyle = col; g.fill();
  poly(g, [[-56, -24], [-32, -56], [42, -56], [68, -24]], col);
  circle(g, -54, 22, 20, '#0c0c12'); circle(g, 54, 22, 20, '#0c0c12');
  g.restore();
}

// s015 (44.50 -> 49.50s): Vertical plunge downward at terminal velocity
registerShot('s015', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'tiltDown', { amt: 1.1 });
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0f172a', '#261e38', '#45263d']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.5, gg => {
      // High-altitude streak lines rushing upward past falling objects
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97) % E.W, sy = (E.H - ((lt * 2200 + i * 230) % (E.H + 300)));
        seg(gg, [[sx, sy], [sx, sy + 180]], 3, 'rgba(255, 220, 170, 0.28)');
      }
    });
    layer(g, cam, 1.0, gg => {
      const k = ease.power2In(prog(lt, 0.25, info.dur));
      cameraMotionBlur(gg, mgg => {
        drawCar(mgg, 280, lerp(520, 1480, k), '#ef4444', 1.2, 0.45 + lt * 0.6);
        drawCar(mgg, 810, lerp(440, 1340, k), '#3b82f6', 1.05, -0.35 - lt * 0.5);
        drawFigure(mgg, {
          x: 540, y: lerp(560, 1460, k), s: 1.95, rot: -0.3 + lt * 0.4,
          pose: POSES.fall, expr: 'terrified', outfit: HERO,
          rim: { color: '#ffaa00' }, shadow: false
        });
      }, 0, -55, 4);
    });
    hudHeader(g, lt, { title: 'GRAVITY RESTORED', status: '9.81 m/s²', y: 240, dotColor: '#ffaa00' });
  }
});

// s016 (49.50 -> 53.90s): Catastrophic Ground-Zero Crust Impact
registerShot('s016', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { at: 0.15, amt: 1.25 });
    layer(g, cam, 0.4, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.76;
      const slam = prog(lt, 0.0, 0.35);
      // Crashed vehicle slammed into asphalt
      drawCar(gg, 740, lerp(500, GY - 14, ease.in(slam)), '#ef4444', 1.35, 0.22);
      if (slam >= 0.85) {
        const dt = lt - 0.3;
        rings(gg, 540, GY, dt, { count: 3, r0: 40, r1: 680, color: '#ffc68a', a: 0.65, speed: 1.1, w: 8 });
        // Shattered asphalt crack rays
        for (let a = -0.3; a <= 0.3; a += 0.15) {
          seg(gg, [[540, GY + 12], [540 + Math.sin(a) * 440, GY + 110 + Math.abs(a) * 180]], 6, '#09070d');
        }
        // Dust billows rolling outward
        for (let i = -3; i <= 3; i++) {
          const r = 70 + Math.abs(i) * 20;
          circle(gg, 540 + i * 115 * clamp(dt * 1.4), GY - 10, r, 'rgba(180, 155, 145, 0.42)');
        }
      }
      // Hero + Jake knocked onto pavement
      drawFigure(gg, { x: 310, y: GY + 12, s: 1.9, pose: POSES.crouch, expr: 'panic', outfit: HERO, rim: { color: '#ffaa00' } });
    });
    readout(g, { label: 'IMPACT VELOCITY', value: '200+ MPH', x: E.W / 2, y: 310, align: 'center', color: '#ef4444', size: 52 });
  }
});

// s017 (53.90 -> 60.40s): Post-Impact Ruins Panorama with emergency strobes & somber Hero
registerShot('s017', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.75 });
    layer(g, cam, 0.35, gg => {
      const GY = E.H * 0.76;
      gg.fillStyle = linGrad(gg, 0, 0, 0, GY, ['#140e1c', '#2a1826', '#4a222a']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      // Cracked/tilted damaged building silhouettes
      const ruins = [[40, GY - 540, 150, 540, -0.05], [250, GY - 690, 170, 690, 0.04], [490, GY - 480, 180, 480, -0.08], [740, GY - 620, 160, 620, 0.06], [930, GY - 510, 140, 510, -0.04]];
      for (const [bx, by, bw, bh, rot] of ruins) {
        gg.save(); gg.translate(bx + bw / 2, GY); gg.rotate(rot);
        gg.fillStyle = '#18111f'; gg.fillRect(-bw / 2, -bh, bw, bh);
        gg.restore();
      }
      gg.fillStyle = '#140f1a'; gg.fillRect(-E.W, GY, E.W * 3, E.H);
    });
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.76;
      // Flashing emergency red/blue strobes in distance
      const redOn = Math.sin(lt * 10) > 0;
      glow(gg, redOn ? 780 : 860, GY - 40, 260, redOn ? '#ef4444' : '#3b82f6', 0.48);
      dust(gg, lt, { count: 40, color: '#ffaa77', speed: 24, a: 0.4 });
      drawFigure(gg, {
        x: 440, y: GY, s: 2.1, facing: 1, pose: breathe(POSES.kneel, lt, 0.8),
        expr: 'sad', blink: blinkAt(lt), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }, rim2: { dir: [0.9, -0.2], color: redOn ? '#ef4444' : '#3b82f6' }
      });
    });
    hudHeader(g, lt, { title: 'AFTERMATH', status: '5 SEC PAUSE', y: 240, dotColor: '#ffd47e' });
  }
});

// s018 (60.40 -> 66.51s): Clean Dawn / Architectural CTA Finale (Step + Like + Subscribe)
registerShot('s018', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.65 });
    layer(g, cam, 0.5, gg => officeScene(gg, lt, { godRay: true, lamp: true }));
    layer(g, cam, 1.0, gg => {
      const FY = E.H * 0.82;
      const stepAt = (wordTime('step', 60) ?? 61.5) - info.shot.start;
      const likeAt = (wordTime('like', 62) ?? 63.6) - info.shot.start;
      const subAt  = (wordTime('subscribe', 63) ?? 64.9) - info.shot.start;

      const pose = posesAt(lt, [[0, 'stand'], [Math.max(0.2, stepAt), 'point'], [likeAt, 'cheer']], 0.3);
      drawFigure(gg, {
        x: 540, y: FY, s: 2.15, facing: 1, pose: breathe(pose, lt, 0.8),
        expr: lt >= likeAt ? 'joy' : 'smile', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }, outfit: HERO
      });
      drawFigure(gg, { x: 250, y: FY - 10, s: 1.75, facing: 1, pose: breathe(POSES.cheer, lt, 1, 1), expr: 'happy', outfit: JAKE });
      drawFigure(gg, { x: 830, y: FY - 10, s: 1.75, facing: -1, pose: breathe(POSES.wave, lt, 1, 2), expr: 'happy', outfit: MAYA });

      // Animated Like Pill timed to "like"
      const lp = anticipationPop(lt, likeAt, 0.35);
      if (lp > 0) {
        gg.save(); gg.translate(310, 480); gg.scale(lp, lp);
        rr(gg, -145, -42, 290, 84, 42); gg.fillStyle = '#2563eb'; gg.fill();
        gg.strokeStyle = '#93c5fd'; gg.lineWidth = 3; gg.stroke();
        text(gg, '👍  LIKE', 0, 2, { size: 34, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
      // Animated Subscribe Pill timed to "subscribe"
      const sp = anticipationPop(lt, subAt, 0.38);
      if (sp > 0) {
        gg.save(); gg.translate(740, 480); gg.scale(sp, sp);
        glow(gg, 0, 0, 160, '#ef4444', 0.35);
        rr(gg, -165, -42, 330, 84, 42); gg.fillStyle = '#e0302a'; gg.fill();
        gg.strokeStyle = '#fff'; gg.lineWidth = 3; gg.stroke();
        text(gg, '▶  SUBSCRIBE', 0, 2, { size: 32, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
    });
  }
});
