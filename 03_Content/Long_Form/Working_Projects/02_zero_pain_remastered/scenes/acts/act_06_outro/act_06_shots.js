import { registerShot, cameraRig, layer, prog, ease, lerp, seg, circle, rr, glow, text, FONTS, talkAmount } from '/engine/core.js';
import { drawFigure, drawFigureFront, drawAnimal, POSES, blinkAt } from '/engine/rig2d.js';
import { cafeStorefront, clouds, sun, sparkle } from '/engine/fx2d.js';
import { dnaHelix } from '/engine/ui2d.js';
import { preloadIcons, drawIconProp, eraBadge, citationStrip, youtubeEndScreen } from '/engine/longform.js';
import { CAST } from '../../cast.js';

await preloadIcons('lucide');

// s34: Clean Genetics Studio — 2.5D SCN9A Double Helix + Survival Protocol + Lancet Citation
registerShot('s34_scn9a_helix', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.16 });
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#091322'; g.fillRect(-400, -200, 2720, 1480);
      glow(g, 520, 540, 480, '#7ee8ff', 0.18);
    });
    layer(g, cam, 1.0, () => {
      dnaHelix(g, t, { x: 520, y: 540, h: 640, w: 140, pairs: 20, c1: '#7ee8ff', c2: '#ffd026', speed: 2.0 });
      eraBadge(g, t, { era: 'SCN9A GENE', loc: 'CHROMOSOME 2q24.3', x: 1850, y: 80 });
      text(g, 'CONGENITAL INSENSITIVITY', 940, 260, { size: 28, color: '#94a3b8', align: 'left', spacing: 3 });
      text(g, 'CONSTANT VIGILANCE', 940, 322, { size: 54, color: '#f8fafc', align: 'left' });
      const items = [
        ['watch', 'HOURLY THERMAL & PULSE SCANS', '#7ee8ff'],
        ['bandage', 'DAILY SKIN & FRACTURE CHECKS', '#ffd026'],
        ['stethoscope', 'LIFELONG CLINICAL MONITORING', '#4ade80'],
      ];
      items.forEach(([ic, label, col], idx) => {
        const y = 460 + idx * 125;
        const a = ease.out(prog(t, 0.3 + idx * 0.45, 0.9 + idx * 0.45));
        if (a > 0) {
          g.save(); g.globalAlpha *= a;
          rr(g, 940, y - 42, 860, 84, 14); g.fillStyle = '#111d33'; g.fill();
          g.strokeStyle = col; g.lineWidth = 2.5; g.stroke();
          drawIconProp(g, ic, 1000, y, 48, { color: col, glowAmt: 10 });
          text(g, label, 1055, y + 2, { size: 28, color: '#e2e8f0', align: 'left' });
          g.restore();
        }
      });
    });
    citationStrip(g, t, { str: 'Source: Goldberg et al., 2007 · Clinical Genetics (SCN9A Nav1.7 Channel)' });
  }
});

// s35: Fourth-Wall Direct Address — MC facing camera & pointing toward viewer's hand
registerShot('s35_look_hands', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.18 });
    const GY = 880;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#0c101d'; g.fillRect(-400, -200, 2720, 1480);
      g.fillStyle = '#14192a'; g.fillRect(-400, GY, 2720, 320);
      glow(g, 960, 500, 520, '#ffaa00', 0.22);
    });
    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(960, GY + 2, 52, 9, 0, 0, Math.PI * 2); g.fill();
      drawFigureFront(g, { x: 960, y: GY, s: 1.42, outfit: CAST.mcBandage, expr: 'deadpan', blink: blinkAt(t), talk: talkAmount(info.globalT), waveR: 0.52 });
      // Subtle glowing red bandage accent on MC's pointing right hand
      circle(g, 1018, GY - 190, 14, '#ef4444');
      glow(g, 1018, GY - 190, 38, '#ef4444', 0.45);
      const a = ease.out(prog(t, 0.25, 0.9));
      text(g, 'LOOK AT YOUR HANDS RIGHT NOW.', 960, 140, { size: 44, color: '#ffd026', alpha: a, glow: 18 });
      const b = ease.out(prog(t, 2.2, 3.0));
      text(g, 'WHAT IF A CUT WAS ALREADY BLEEDING?', 960, 965, { size: 34, color: '#fca5a5', alpha: b });
    });
  }
});

// s36: 6.4s Warm Golden Neighborhood YouTube End-Screen Diorama (Safe Left Column X < 920)
registerShot('s36_diorama_cta', {
  draw(g, t, info) {
    youtubeEndScreen(g, t, { sub: 'WOULD YOU GIVE UP PAIN?', showGuides: false }, (gg, tt) => {
      const GY = 860;
      const gr = gg.createLinearGradient(0, 0, 0, GY);
      gr.addColorStop(0, '#10152c'); gr.addColorStop(0.6, '#261b3d'); gr.addColorStop(1, '#3d2538');
      gg.fillStyle = gr; gg.fillRect(0, 0, 1920, 1080);
      sun(gg, 680, 300, 62);
      clouds(gg, { y: 170, count: 4, color: '#fde68a', a: 0.14 });
      cafeStorefront(gg, tt, { x: 80, w: 540, h: 370, floorY: GY, sign: 'SUNSET DINER' });
      gg.fillStyle = '#14121f'; gg.fillRect(0, GY, 1920, 240);
      glow(gg, 520, GY - 180, 440, '#ffaa00', 0.22);

      // Warm ensemble diorama strictly inside Safe Left Zone (X < 920)
      drawFigure(gg, { x: 260, y: GY, s: 1.08, facing: 1, pose: POSES.relaxed, outfit: CAST.maya, expr: 'smile', blink: blinkAt(tt) });
      drawFigureFront(gg, { x: 460, y: GY, s: 1.15, outfit: CAST.mcBandage, expr: 'smile', blink: blinkAt(tt), waveL: 0.45 });
      drawFigure(gg, { x: 670, y: GY, s: 1.08, facing: -1, pose: POSES.wave, outfit: CAST.jake, expr: 'joy', blink: blinkAt(tt) });
      drawAnimal(gg, { type: 'cat', x: 820, y: GY, s: 1.1, facing: -1, t: tt, color: '#e67e22' });

      // Animated Like & Subscribe CTA pills synced smoothly to narration beats ("Hit like [3.6s] and subscribe [4.1s]")
      const likePop = ease.outBack(prog(tt, 3.45, 3.9));
      if (likePop > 0) {
        gg.save(); gg.translate(250, 960); gg.scale(likePop, likePop);
        rr(gg, -145, -36, 290, 72, 36); gg.fillStyle = '#1e56a0'; gg.fill();
        gg.strokeStyle = '#ffd026'; gg.lineWidth = 3; gg.stroke();
        drawIconProp(gg, 'thumbs-up', -85, 0, 34, { color: '#ffd026' });
        text(gg, 'LIKE', 25, 2, { size: 30, color: '#ffffff', spacing: 3 });
        gg.restore();
      }
      const subPop = ease.outBack(prog(tt, 4.0, 4.45));
      if (subPop > 0) {
        const pulse = 1 + 0.04 * Math.sin(tt * 8);
        gg.save(); gg.translate(630, 960); gg.scale(subPop * pulse, subPop * pulse);
        rr(gg, -185, -36, 370, 72, 36); gg.fillStyle = '#dc2626'; gg.fill();
        gg.strokeStyle = '#ffffff'; gg.lineWidth = 3; gg.stroke();
        drawIconProp(gg, 'bell', -115, 0, 32, { color: '#ffffff' });
        text(gg, 'SUBSCRIBE', 25, 2, { size: 30, color: '#ffffff', spacing: 3 });
        gg.restore();
      }
      if (subPop > 0.4) sparkle(gg, 630, 960, 22, '#ffd026');
    });
  }
});
