import { registerShot, E, lerp, prog, ease, countdown, cameraRig, layer, talkAmount, FONTS, text, rr } from '/engine/core.js';
import { bigFace, drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet, LOOP_STATE, walkCycle } from '../sets/_dilemma_assets.js';

registerShot('s12_question_loop', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = LOOP_STATE.parkGy || 1360;
    const safeDur = Number.isFinite(dur) && dur > 0 ? dur : 5.986;
    const cam = cameraRig(lt, safeDur, 'dollyIn', { amt: 1.85 });
    const loopMorph = ease.power4Out(prog(lt, 4.75, 5.65));

    const secVal = countdown(lt, 0.0, 6, 1);
    const sec = Math.max(1, Math.ceil(secVal));

    if (loopMorph < 0.99) {
      drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: lerp(0.9, LOOP_STATE.darkness, loopMorph) });
      layer(g, cam, 1.0, () => {
        g.save();
        g.globalAlpha = 1 - loopMorph;
        text(g, `${sec}`, W / 2, 275, {
          size: 112, weight: 900, color: sec <= 2 ? '#ef4444' : '#f8fafc', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.9)', isTitle: false,
        });

        bigFace(g, W / 2, 760, 245, {
          outfit: HERO,
          expr: lt >= 4.4 ? 'happy' : 'sad',
          blink: blinkAt(lt),
          talk: talkAmount((info?.globalT ?? lt), 33.25, 39.236),
          rim2: { color: lt >= 4.4 ? '#ffaa00' : '#7ee8ff' },
        });

        const chipY = 1230;
        g.fillStyle = 'rgba(22, 163, 74, 0.22)';
        g.strokeStyle = '#22c55e';
        g.lineWidth = 4;
        rr(g, 110, chipY, 390, 108, 22); g.fill(); g.stroke();
        text(g, 'TAKE IT', 305, chipY + 66, {
          size: 46, weight: 900, color: '#4ade80', font: FONTS.ui, align: 'center', isTitle: false,
        });

        g.fillStyle = 'rgba(56, 189, 248, 0.22)';
        g.strokeStyle = '#38bdf8';
        rr(g, 580, chipY, 390, 108, 22); g.fill(); g.stroke();
        text(g, 'KEEP HIM', 775, chipY + 66, {
          size: 46, weight: 900, color: '#7ee8ff', font: FONTS.ui, align: 'center', isTitle: false,
        });
        g.restore();
      });
    }

    if (loopMorph > 0.01) {
      g.save();
      g.globalAlpha = loopMorph;
      const f0Cam = cameraRig(0, 1.45, 'dollyIn', { amt: 1.85 });
      drawGoldenParkSet(g, W, H, f0Cam, 0, { gy: GY, darkness: LOOP_STATE.darkness });
      layer(g, f0Cam, 1.0, () => {
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.beginPath(); g.ellipse(190, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(760, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
        drawFigure(g, {
          outfit: HERO, x: 190, y: GY, s: LOOP_STATE.heroS, facing: 1,
          expr: 'happy',
          blink: blinkAt(0),
          talk: talkAmount(0, 0.0, 1.35),
          pose: walkCycle(0, true),
        });
        drawFigure(g, {
          outfit: JAKE, x: 760, y: GY, s: 1.55, facing: -1,
          expr: 'neutral',
          blink: blinkAt(0.5),
          pose: posesAt(0, [[0, 'relaxed'], [0.9, 'stand']], 0.35),
        });
        g.save();
        g.translate(W / 2, 245);
        g.scale(0.85, 0.85);
        text(g, '$5,000,000', 0, 0, {
          size: 86, weight: 900, color: '#22c55e', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.9)', isTitle: false,
        });
        text(g, 'WOULD YOU TAKE IT?', 0, 62, {
          size: 32, weight: 800, color: '#f8fafc', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.85)', isTitle: false,
        });
        g.restore();
      });
      g.restore();
    }
  },
});
