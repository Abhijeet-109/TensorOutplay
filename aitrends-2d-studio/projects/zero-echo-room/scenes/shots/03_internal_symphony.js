// scenes/shots/03_internal_symphony.js — s013..s018: Heart War Drum, Carotid Artery Blood Rush, Lungs Sandpaper, Knee Joint Pop, Lost Sonar, Balance Collapse
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, drawCollapsedFigure, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame, ecgMonitor } from '/engine/ui2d.js';
import { drawAnatomicalHeart, drawAnatomicalArtery, drawKneeJoint } from '/engine/longform.js';
import { HERO } from '../cast.js';
import { drawAnechoicChamber, drawAnatomicalLungs } from '../sets/_chamber_props.js';

// s013 (32.30 -> 35.10s): "Suddenly, your heart booms like a war drum." — Multi-Chamber Anatomical Heart + Acoustic Shockwaves
registerShot('s013', {
  draw(g, lt, info) {
    const boomAt = Math.max(0.2, (wordTime('booms', 32.3) ?? 33.46) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: boomAt, amt: 0.85 });
    g.fillStyle = '#0d0712'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      // War-drum acoustic wave rings radiating out from heart
      for (let k = 0; k < 3; k++) {
        const ph = (lt * 1.45 + k / 3) % 1;
        ring(gg, E.W / 2, 660, lerp(150, 540, ph), 6 * (1 - ph) + 1.5, `rgba(239, 68, 68, ${0.62 * (1 - ph)})`);
      }
      drawAnatomicalHeart(gg, lt, { x: E.W / 2, y: 660, s: 1.55, bpm: 92, color: '#ef4444' });
      ecgMonitor(gg, lt, { x: 110, y: 1030, w: 860, h: 360, bpm: 92, color: '#ef4444', label: 'AMPLIFIED PULSE · 92 BPM' });
    });
    hudHeader(g, lt, { title: 'INTERNAL ACOUSTICS', status: 'HEART WAR DRUM', y: 215, dotColor: '#ef4444' });
  }
});

// s014 (35.10 -> 37.75s): "You hear blood rushing through your neck arteries..." — Multi-Layer Undulating Carotid Artery + Waveform
registerShot('s014', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.78 });
    g.fillStyle = '#0b0816'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      drawAnatomicalArtery(gg, E.W / 2, 760, 920, 290, lt, {
        constriction: 0.08, viscosity: 0.05, speed: 2.1, seed: 88,
        label: 'CAROTID ARTERY · TURBULENT FLOW', labelCol: '#7ee8ff'
      });
      // Synchronized roaring acoustic waveform bars below artery
      const cy = 1230;
      for (let i = -12; i <= 12; i++) {
        const env = Math.cos((i / 13) * (Math.PI / 2));
        const h = (30 + 115 * Math.abs(Math.sin(lt * 14 + i * 0.7))) * env;
        rr(gg, E.W / 2 + i * 32 - 8, cy - h / 2, 16, h, 8);
        gg.fillStyle = '#ff8a5c'; gg.fill();
      }
      text(gg, 'BLOOD TURBULENCE +65 dB', E.W / 2, 1390, { size: 32, font: FONTS.ui, weight: 900, color: '#ffc68a', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'VASCULAR RESONANCE', status: 'RUSHING FLOW', y: 215, dotColor: '#ff8a5c' });
  }
});

// s015 (37.75 -> 40.05s): "your lungs scraping like sandpaper..." — Multi-Layer Lungs + Bronchial Tree + Friction Sparks
registerShot('s015', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.78 });
    xrayFrame(g, lt, { title: 'RESPIRATORY ACOUSTICS', rightLabel: 'FRICTION', color: '#7ee8ff' }, gg => {
      layer(gg, cam, 1.0, lgg => {
        drawAnatomicalLungs(lgg, lt, { x: E.W / 2, y: 840, s: 1.55, friction: 0.9 });
        text(lgg, 'PLEURAL AIRWAY SCRAPE', E.W / 2, 1340, { size: 34, font: FONTS.ui, weight: 900, color: '#ffc68a', spacing: 2 });
      });
    });
  }
});

// s016 (40.05 -> 42.50s): "and your knee joints popping when you shift." — Multi-Layer Knee Joint + POP! Spark
registerShot('s016', {
  draw(g, lt, info) {
    const popAt = Math.max(0.4, (wordTime('popping', 40.0) ?? 41.04) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: popAt, amt: 0.75 });
    g.fillStyle = '#090c18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const grind = ease.power4Out(prog(lt, popAt - 0.35, popAt + 0.15));
    layer(g, cam, 1.0, gg => {
      drawKneeJoint(gg, lt, { x: E.W / 2, y: 900, s: 1.75, grind: grind * 0.72, boneColor: '#e2e8f0' });
      const pop = anticipationPop(lt, popAt, 0.28);
      if (pop > 0) {
        gg.save(); gg.translate(E.W / 2 + 190, 820); gg.scale(pop, pop);
        text(gg, 'POP!', 0, 0, { size: 68, color: '#fde047', glow: 24, glowColor: 'rgba(253,224,71,0.7)' });
        gg.restore();
      }
      text(gg, 'SYNOVIAL CAVITATION', E.W / 2, 1410, { size: 32, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'JOINT ACOUSTICS', status: 'BONE & CARTILAGE', y: 215, dotColor: '#fde047' });
  }
});

// s017 (42.50 -> 44.20s): "Without echoes to map the room," — Lost Sonar Echoes in Darkened Chamber
registerShot('s017', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    const FY = E.H * 0.78;
    layer(g, cam, 0.6, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: 0 }));
    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 540, y: FY, s: 1.98, facing: 1, pose: POSES.reach, expr: 'confused', blink: blinkAt(lt),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#7ee8ff' }
      });
      // Outgoing sonar rings fading into wedges with ZERO returning wave
      for (let k = 0; k < 3; k++) {
        const ph = (lt * 1.1 + k / 3) % 1;
        ring(gg, 540, FY - 320, lerp(60, 440, ph), 3, `rgba(126, 232, 255, ${0.65 * (1 - ph)})`);
      }
    });
    hudHeader(g, lt, { title: 'SPATIAL MAPPING', status: 'NO REFLECTIONS', y: 215, dotColor: '#ef4444' });
  }
});

// s018 (44.20 -> 46.00s): "your balance collapses." — Tilting Chamber Horizon + Grounded Collapse
registerShot('s018', {
  draw(g, lt, info) {
    const colAt = Math.max(0.3, (wordTime('collapses', 44.0) ?? 44.94) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: colAt, amt: 1.15 });
    const FY = E.H * 0.78;
    const tilt = Math.sin(lt * 5.2) * 0.14 * (1 - prog(lt, colAt, colAt + 0.5));
    layer(g, cam, 0.65, gg => drawAnechoicChamber(gg, lt, { floorY: FY, tilt }));
    layer(g, cam, 1.0, gg => {
      if (lt < colAt) {
        drawFigure(gg, {
          x: 540 + Math.sin(lt * 14) * 18, y: FY, s: 1.98, facing: 1, pose: POSES.fall,
          expr: 'panic', outfit: HERO, rim: { dir: [0, -1], color: '#ef4444' }
        });
      } else {
        drawCollapsedFigure(gg, {
          x: 540, y: FY, s: 1.7, facing: 1, outfit: HERO, expr: 'terrified',
          rim: { color: '#ef4444' }
        });
      }
    });
    hudHeader(g, lt, { title: 'VESTIBULAR SYSTEM', status: 'BALANCE LOST', y: 215, dotColor: '#ef4444' });
  }
});
