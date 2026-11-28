// scenes/shots/01_hook_caffeine.js — s001..s007: Water Shove, Energy Can Drop, Day 1 Aura, Brain Scan, Synapse Lock, Arterial Pressure, Focus BigFace
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame, hologramBox } from '/engine/ui2d.js';
import { officeScene, counter, dust, sparkle, rings, drops, speedLines } from '/engine/fx2d.js';
import { drawHandGrip } from '/engine/longform.js';
import { HERO, JAKE } from '../cast.js';
import { bioIcon, drawEnergyCan, drawWaterGlass, drawHexMolecule, drawSynapse, drawBloodVessel } from '../sets/_bio_props.js';

// s001 (0.00 -> 2.25s): "Stop drinking water for 30 days," — MC shoves water glass off desk
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85, focusY: 1180 });
    const FY = E.H * 0.82;
    layer(g, cam, 0.45, gg => officeScene(gg, lt, { godRay: true, lamp: true }));
    layer(g, cam, 1.0, gg => {
      const shoveAt = Math.max(0.4, (wordTime('water', 0) ?? 0.64) - info.shot.start);
      const sp = ease.power4Out(prog(lt, shoveAt, shoveAt + 0.75));
      const pose = posesAt(lt, [[0, 'stand'], [shoveAt - 0.15, 'point']], 0.25);
      drawFigure(gg, {
        x: 340, y: FY, s: 2.08, facing: 1, pose: breathe(pose, lt, 0.7),
        expr: 'determined', blink: blinkAt(lt), talk: talkAmount(info.globalT) * 0.4,
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#ffc68a' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      });
      // Foreground table surface + sliding clear water glass being pushed off edge
      counter(gg, { x: 470, y: FY, w: 510, h: 120, color: '#1b1626', top: '#31263d', doors: 4 });
      const gx = lerp(630, 1030, sp);
      const gy = FY - 178 + (sp > 0.72 ? ((sp - 0.72) / 0.28) ** 2 * 180 : 0);
      drawWaterGlass(gg, gx, gy, 1.1, { fill: 0.82, t: lt });
      if (sp > 0.15 && sp < 0.85) {
        for (let i = 0; i < 6; i++) circle(gg, gx - 20 - i * 14, gy - 35 - Math.sin(i + sp * 8) * 28, 5, '#7ee8ff');
      }
    });
    hudHeader(g, lt, { title: 'CHALLENGE · 30 DAYS', status: 'NO WATER', y: 210, dotColor: '#ef4444' });
  }
});

// s002 (2.25 -> 5.10s): "...and replace every sip with energy drinks." — 4 cans bounce onto desk + Jake grabs one
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.75, focusY: 1080 });
    const FY = E.H * 0.82;
    layer(g, cam, 0.45, gg => officeScene(gg, lt, { godRay: false, lamp: true }));
    layer(g, cam, 1.0, gg => {
      // Desk macro surface at lower half
      counter(gg, { x: 40, y: FY + 80, w: E.W - 80, h: 420, color: '#171324', top: '#2c223b', doors: 5 });
      const topY = FY - 348;
      // 4 energy cans dropping onto counter with damped spring bounces
      const spots = [250, 440, 630, 820];
      spots.forEach((cx, i) => {
        const dropT = Math.max(0, lt - (0.1 + i * 0.18));
        const y = lerp(380, topY - 58, spring(dropT, { stiffness: 220, damping: 14 }));
        const rot = (i - 1.5) * 0.04 * (1 - clamp(dropT * 1.4));
        drawEnergyCan(gg, cx, y, 1.55, rot, {
          accent: i % 2 ? '#22d3ee' : '#84cc16',
          rim: i % 2 ? '#a5f3fc' : '#d9f99d',
          open: i === 2 && lt > 1.25,
          fizzT: Math.max(0, lt - 1.25)
        });
      });
      // Jake reaching from right with articulated hand grip around rightmost can
      const reach = ease.power4Out(prog(lt, 0.85, 1.55));
      if (reach > 0.02) {
        const hx = lerp(1180, 820, reach);
        drawHandGrip(gg, hx, topY - 56, { s: 1.05, sleeveColor: JAKE.color, rim: '#ffc68a', facing: -1 });
      }
      dust(gg, lt, { count: 28, color: '#a3e635', a: 0.35 });
    });
    hudHeader(g, lt, { title: 'FUEL REPLACEMENT', status: '100% ENERGY', y: 210, dotColor: '#84cc16' });
  }
});

// s003 (5.10 -> 7.20s): "Day 1 feels incredible." — Hologram Hero Supercharge Arrival
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = '#090d1a'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      hologramBox(gg, lt, { x: E.W / 2, y: 940, w: 700, h: 680, color: '#84cc16' }, (hg, x, y) => {
        rings(hg, x, y + 20, lt, { count: 3, r0: 60, r1: 290, color: '#ffc68a', a: 0.5, speed: 1.3, w: 4 });
        drawFigure(hg, {
          x, y: y + 185 - Math.sin(lt * 4) * 10, s: 1.82, pose: POSES.cheer, expr: 'joy', blink: blinkAt(lt),
          outfit: HERO, rim: { color: '#ffc68a' }, rim2: { color: '#84cc16' }, shadow: false
        });
        sparkle(hg, x - 155, y - 110, 28, '#ffc68a', 0.9);
        sparkle(hg, x + 160, y - 70, 24, '#84cc16', 0.9);
      });
    });
    hudHeader(g, lt, { title: 'ELAPSED TIME', status: 'DAY 01', y: 240, dotColor: '#84cc16' });
  }
});

// s004 (7.20 -> 9.60s): "Within 20 minutes, caffeine plugs into" — X-Ray Brain Scan + Ascending Caffeine Hexagons
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    xrayFrame(g, lt, { title: 'NEURAL SCAN · 20 MIN', rightLabel: 'ABSORBING', color: '#7ee8ff' }, gg => {
      layer(gg, cam, 1.0, bgg => {
        const cx = E.W / 2, cy = 910;
        glow(bgg, cx, cy, 380, '#ffc68a', 0.28);
        bioIcon(bgg, 'neurology-outline', cx, cy, 480, { color: '#7ee8ff', glowAmt: 22 });
        // Golden caffeine hexagons traveling up brainstem into frontal cortex
        const r = rng(20);
        for (let i = 0; i < 8; i++) {
          const u = clamp(prog(lt, i * 0.14, 0.9 + i * 0.14));
          const sx = cx + (r() - 0.5) * 120;
          const sy = lerp(1350, cy - 80 + (r() - 0.5) * 160, ease.power4Out(u));
          if (u > 0.05) {
            const sc = 0.65 + 0.35 * u;
            bgg.save(); bgg.translate(sx, sy); bgg.scale(sc, sc);
            poly(bgg, [[-18, -10], [0, -20], [18, -10], [18, 10], [0, 20], [-18, 10]], 'rgba(255, 198, 110, 0.32)');
            ring(bgg, 0, 0, 18, 3, '#ffc68a');
            bgg.restore();
          }
        }
      });
    });
    text(g, 'CAFFEINE SURGE', E.W / 2, 1480, { size: 32, font: FONTS.ui, weight: 900, color: '#ffc68a', glow: 14, glowColor: 'rgba(255,198,110,0.55)', spacing: 3 });
  }
});

// s005 (9.60 -> 12.20s): "your brain's fatigue receptors, blocking tiredness" — Macro Synapse Receptor Lock
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    g.fillStyle = '#070b18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      drawSynapse(gg, E.W / 2, 930, lt, { mode: 'block', actionAt: 0.35 });
    });
    hudHeader(g, lt, { title: 'ADENOSINE RECEPTORS', status: 'BLOCKED', y: 240, dotColor: '#ffc68a' });
    const w = waterfall(lt, 0, 0.6);
    if (w.alpha > 0) {
      text(g, 'FATIGUE SIGNAL MASKED', E.W / 2, 1510 + w.y, { size: 28, font: FONTS.ui, weight: 900, color: '#a855f7', alpha: w.alpha, spacing: 3 });
    }
  }
});

// s006 (12.20 -> 14.35s): "while sugar rockets your blood pressure" — Vascular Lumen + Glucose + Blood Pressure Ramp
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.75 });
    g.fillStyle = '#0b0816'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const p = ease.expoOut(prog(lt, 0.25, 1.7));
    const bp = Math.round(lerp(120, 152, p));
    layer(g, cam, 1.0, gg => {
      drawBloodVessel(gg, E.W / 2, 830, 920, 320, lt, {
        constriction: lerp(0.05, 0.35, p),
        viscosity: 0.1,
        speed: lerp(1.0, 2.2, p),
        seed: 31,
        glucose: true,
        label: 'ARTERIAL FLOW · SUGAR LOAD',
        labelCol: '#ffc68a'
      });
      // Floating blood-cells vector badge + sugar crystal counter below vessel
      bioIcon(gg, 'blood-cells-outline', 260, 1260, 170, { color: '#ef4444', glowAmt: 16 });
      text(gg, `${bp} / 98`, 640, 1240, { size: 84, color: '#ff6f61', glow: 22, glowColor: 'rgba(255,111,97,0.55)' });
      text(gg, 'BLOOD PRESSURE (mmHg)', 640, 1320, { size: 22, font: FONTS.ui, weight: 900, color: '#cbd5e1', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'GLUCOSE & EPINEPHRINE', status: 'SPIKING', y: 240, dotColor: '#ff6f61' });
  }
});

// s007 (14.35 -> 15.90s): "and spikes your focus." — BigFace Clean Headroom + Focus Lock Reticle
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 940, 40, 820, ['#1b2348', '#0c1022', '#050710']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.5, gg => {
      speedLines(gg, lt, { cx: E.W / 2, cy: 940, count: 44, color: '#84cc16', a: 0.25, inner: 320 });
    });
    layer(g, cam, 1.0, gg => {
      const sharpAt = Math.max(0.15, (wordTime('focus', 14.0) ?? 15.08) - info.shot.start);
      const p = ease.power4Out(prog(lt, sharpAt - 0.35, sharpAt + 0.25));
      bigFace(gg, E.W / 2, 960, 280, {
        outfit: HERO, expr: 'determined', blink: false,
        rimColor: '#ffc68a', rim2: { color: '#7ee8ff' }
      });
      const rrRad = lerp(210, 72, p);
      for (const dx of [-96, 96]) {
        ring(gg, E.W / 2 + dx, 915, rrRad, 3.5, `rgba(132, 204, 22, ${0.85 * p})`);
      }
      ring(gg, E.W / 2, 960, lerp(440, 330, p), 2.5, 'rgba(255, 198, 110, 0.5)');
    });
  }
});
