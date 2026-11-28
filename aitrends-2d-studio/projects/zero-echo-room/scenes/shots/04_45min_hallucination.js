// scenes/shots/04_45min_hallucination.js — s019..s022: 45-Min Seated Bench + Clock, Phantom Whispers BigFace, Stillness Beat, Nervous System Anatomy
import { registerShot, E, S, clamp, lerp, prog, ease, anticipationPop, waterfall, wordTime, cameraRig, layer, seg, circle, ring, rr, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawSeatedFigure, bigFace, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame } from '/engine/ui2d.js';
import { clock } from '/engine/fx2d.js';
import { drawNervousSystemAnatomy } from '/engine/longform.js';
import { HERO } from '../cast.js';
import { drawAnechoicChamber } from '../sets/_chamber_props.js';

// s019 (46.00 -> 48.35s): "Most people quit before 45 minutes," — Seated Exhausted on Visible Bench + 45:00 Clock
registerShot('s019', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.72 });
    const FY = E.H * 0.78;
    layer(g, cam, 0.55, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: 0 }));
    layer(g, cam, 1.0, gg => {
      // Wall countdown clock above seated bench
      clock(gg, 760, 560, 96, lt * 16, { face: '#e2ecff', ink: '#090d18', red: '#ef4444' });
      // Visible chamber metal bench spanning cleanly up to clipY
      const benchTop = FY - 96;
      rr(gg, 240, benchTop, 600, 24, 8); g.fillStyle = '#334155'; g.fill();
      g.fillStyle = '#1e293b'; g.fillRect(275, benchTop + 24, 22, 72); g.fillRect(783, benchTop + 24, 22, 72);
      // True seated knee-bent pose (hips resting flush on benchTop, hands on head)
      const sitHandsOnHead = { ...POSES.sit, eF: [34, -158], hF: [16, -206], eB: [-26, -160], hB: [-12, -204] };
      drawSeatedFigure(gg, {
        x: 500, y: FY + 92, s: 1.98, facing: 1, pose: sitHandsOnHead, expr: 'sad',
        blink: blinkAt(lt, 2.5), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#7ee8ff' }
      }, benchTop + 18);
      // Bench front edge rail sealing seated occlusion
      rr(gg, 240, benchTop, 600, 20, 6); g.fillStyle = '#475569'; g.fill();
    });
    hudHeader(g, lt, { title: 'WORLD RECORD LIMIT', status: '45 MINUTES', y: 215, dotColor: '#ffc68a' });
  }
});

// s020 (48.35 -> 50.65s): "hearing phantom whispers that aren't there..." — BigFace Terrified (Clean Headroom) + Phantom Words
registerShot('s020', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 960, 40, 820, ['#1b1430', '#090814', '#030308']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const lookX = Math.sin(lt * 7.5) * 0.55;
      bigFace(gg, E.W / 2, 1010, 275, {
        outfit: HERO, expr: 'terrified', blink: false, look: [lookX, -0.05],
        rimColor: '#a855f7', rim2: { color: '#7ee8ff' }
      });
      // Phantom whisper words cleanly framed in dark upper space above head/shoulders
      const whispers = [
        { str: '“hello...”', x: 110, y: 390, align: 'left', at: 0.15 },
        { str: '“who’s there?”', x: 960, y: 500, align: 'right', at: 0.55 },
        { str: '“listen...”', x: 130, y: 615, align: 'left', at: 0.95 },
      ];
      whispers.forEach((w, i) => {
        const wf = waterfall(lt, i, w.at);
        if (wf.alpha > 0) {
          text(gg, w.str, w.x, w.y + wf.y, { size: 36, font: FONTS.ui, weight: 800, color: '#c084fc', align: w.align, alpha: wf.alpha * 0.88 });
        }
      });
    });
  }
});

// s021 (50.65 -> 51.15s): 0.5s Stillness-Before-Climax Beat — Single Golden Pulse Pause
registerShot('s021', {
  draw(g, lt, info) {
    g.fillStyle = '#04060d'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const p = ease.power4Out(prog(lt, 0, info.dur));
    glow(g, E.W / 2, 960, 120 * (1 - p * 0.5), '#ffc68a', 0.55);
    circle(g, E.W / 2, 960, 12, '#ffc68a');
    ring(g, E.W / 2, 960, lerp(18, 190, p), 3, `rgba(255, 198, 110, ${0.8 * (1 - p)})`);
  }
});

// s022 (51.15 -> 52.80s): "because silence isn't empty." — Multi-Layer Nervous System Anatomy (Zero Electric Wires!)
registerShot('s022', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.72 });
    xrayFrame(g, lt, { title: 'INTERNAL SIGNAL NOISE', rightLabel: 'ACTIVE', color: '#7ee8ff' }, gg => {
      layer(gg, cam, 1.0, ngg => {
        drawNervousSystemAnatomy(ngg, E.W / 2, 960, 1.48, lt, {
          pulseColor: '#7ee8ff', alertColor: '#ffc68a', tremor: 0.15
        });
        text(ngg, 'SILENCE IS NEVER EMPTY', E.W / 2, 1520, { size: 32, font: FONTS.ui, weight: 900, color: '#ffc68a', spacing: 2 });
      });
    });
  }
});
