// scenes/shots/01_hook_vanish.js — s001..s005: Hook, 8-minute light delay, gravity snap, false calm
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawOrbitalEarth } from '/engine/longform.js';
import { drawSpaceBackdrop, drawSun, drawSmartphone } from '../sets/space_sets.js';
import { HERO } from '../cast.js';

// s001: "The Sun vanishes. You still have 8 minutes."
// Frame 0 = bright warm room + bold hook text (ZERO black start!). At 0.45s, Sun winks out through the window!
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85, focusY: 880 });
    const GY = 1480;
    const gT = info.globalT;
    const flashP = prog(lt, 0.40, 0.48);
    const darkP = ease.power4Out(prog(lt, 0.46, 0.78));

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#2b1d0e', '#1a1108', '#09070d']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

      // Warm daylight window behind MC
      const wx = 190, wy = 340, ww = 700, wh = 620;
      rr(gg, wx, wy, ww, wh, 22);
      gg.fillStyle = darkP > 0.5 ? '#030612' : linGrad(gg, wx, wy, wx, wy + wh, ['#7dd3fc', '#bae6fd', '#fef3c7']);
      gg.fill();

      // Sun visible outside window before it winks out!
      gg.save();
      rr(gg, wx, wy, ww, wh, 22); gg.clip();
      if (darkP > 0.2) drawSpaceBackdrop(gg, lt, { starCount: 90, drift: 4 });
      drawSun(gg, wx + 510, wy + 185, 88, lt, prog(lt, 0.36, 0.55));
      gg.restore();

      // Window mullions
      gg.strokeStyle = '#334155'; gg.lineWidth = 14;
      rr(gg, wx, wy, ww, wh, 22); gg.stroke();
      seg(gg, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 8, '#334155');
      seg(gg, [[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], 8, '#334155');

      // Golden light shaft streaming onto MC (vanishes after flash)
      if (darkP < 0.98) {
        gg.save();
        gg.globalAlpha = 1 - darkP;
        poly(gg, [[wx + 80, wy + 40], [wx + ww - 40, wy + wh], [E.W, GY], [200, GY]], 'rgba(254, 240, 138, 0.14)');
        gg.restore();
      }
    });

    // Midground floor & desk
    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#141b2d', '#060913']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 4, 'rgba(255, 198, 138, 0.25)');
    });

    // Foreground: MC facing camera, stunned as light dies
    layer(g, cam, 1.0, gg => {
      const shake = darkP > 0.2 && darkP < 0.9 ? Math.sin(lt * 46) * 5 * (1 - darkP) : 0;
      drawFigure(gg, {
        x: 540 + shake, y: GY + 10, s: 2.05, facing: 1,
        outfit: HERO,
        expr: darkP > 0.45 ? 'terrified' : 'realization',
        pose: breathe(darkP > 0.4 ? POSES.handsOnHead : POSES.shrug, lt, 0.5),
        talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt),
        rim: { color: darkP > 0.5 ? '#7ee8ff' : '#ffaa00' }
      });
    });

    // 1-frame white flash at Sun vanish
    if (flashP > 0 && flashP < 1) {
      g.fillStyle = alpha('#fffbeb', Math.sin(flashP * Math.PI) * 0.72);
      g.fillRect(0, 0, E.W, E.H);
    }

    // Top-tier hook text (present at Frame 0!)
    const pop = anticipationPop(lt, 0.0, 0.25);
    g.save();
    g.translate(E.W / 2, 235);
    g.scale(pop, pop);
    text(g, 'THE SUN JUST VANISHED.', 0, 0, { size: 58, font: FONTS.title, weight: 900, color: '#ffd026', shadow: 'rgba(0,0,0,0.85)' });
    g.restore();

    // Ticking 8:20 badge
    const clkA = ease.power4Out(prog(lt, 0.55, 0.85));
    if (clkA > 0) {
      g.globalAlpha = clkA;
      rr(g, E.W - 255, 310, 210, 68, 14);
      g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
      g.strokeStyle = '#ff4747'; g.lineWidth = 2.5; g.stroke();
      text(g, '08:20 LEFT', E.W - 150, 344, { size: 30, font: FONTS.ui, weight: 900, color: '#ff4747', spacing: 2 });
      g.globalAlpha = 1;
    }
  }
});

// s002: "Not slowly. Not a warning. Right now. Gone."
// Orbital space view: Sun pops out of existence while photon wave still races toward Earth!
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.7, focusY: 880 });
    const gT = info.globalT;
    const vanishP = prog(lt, 0.15, 0.65);
    const waveX = lerp(240, 810, ease.inOut(prog(lt, 0.2, 2.4)));

    layer(g, cam, 0.0, gg => drawSpaceBackdrop(gg, lt, { drift: 18 }));

    layer(g, cam, 0.65, gg => {
      // Sun on left (winking out)
      drawSun(gg, 220, 640, 95, lt, vanishP);

      // Photon beam / light stream still in transit to Earth
      const beamG = linGrad(gg, 220, 640, 820, 960, ['rgba(253,224,71,0.05)', 'rgba(253,224,71,0.45)', 'rgba(253,224,71,0.75)']);
      seg(gg, [[Math.max(220, waveX - 240), lerp(640, 960, clamp((waveX - 460) / 590))], [820, 960]], 16, beamG);

      // Trailing darkness shockwave front
      ring(gg, waveX, lerp(640, 960, clamp((waveX - 220) / 600)), 28, 4, '#ffd026');
      text(gg, 'LIGHT IN TRANSIT', waveX - 20, lerp(640, 960, clamp((waveX - 220) / 600)) - 65, { size: 24, font: FONTS.ui, weight: 900, color: '#ffd026', spacing: 2 });

      // Earth on right (still sunlit because photons haven't stopped arriving yet!)
      drawOrbitalEarth(gg, 810, 960, 175, lt, { showMolecules: false, showO2Tag: false, peelAmt: 0 });
    });

    // MC bottom-left reacting
    layer(g, cam, 1.0, gg => {
      const GY = 1520;
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#0f172a', '#03060c']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      drawFigure(gg, {
        x: 240, y: GY, s: 1.75, facing: 1,
        pose: breathe(POSES.pointUp, lt, 0.4), outfit: HERO,
        expr: 'shocked', talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt), rim: { color: '#ffaa00' }, rim2: { color: '#7ee8ff' }
      });
    });

    hudHeader(g, lt, { title: 'DISTANCE // 150 MILLION KM', status: 'NOT SLOWLY. GONE.', y: 235, dotColor: '#ffd026' });
  }
});

// s003: "The light hitting your eyes right now? That's 8 minutes old. You just don't know it yet."
// Giant expressive bigFace bathed in warm golden 8-minute-old sunlight.
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.9, focusY: 780 });
    const gT = info.globalT;

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#0b0f1e', '#03050c']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      // Warm golden sunbeams from upper right
      for (let i = 0; i < 6; i++) {
        gg.save();
        gg.translate(980, 160);
        gg.rotate(0.45 + i * 0.11);
        const rg = linGrad(gg, 0, 0, 0, 1400, ['rgba(255, 208, 38, 0.14)', 'rgba(255, 208, 38, 0)']);
        gg.fillStyle = rg;
        gg.fillRect(-36, 0, 72, 1400);
        gg.restore();
      }
    });

    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 770, 260, {
        outfit: HERO,
        expr: lt > 1.5 ? 'realization' : 'calm',
        talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt, 2.2),
        look: [0.15, -0.1],
        sway: Math.sin(lt * 3) * 3,
        rimColor: '#ffd026',
        rim2: { color: '#7ee8ff' }
      });
    });

    // Bottom editorial typography
    const a1 = ease.power4Out(prog(lt, 0.15, 0.5));
    const a2 = ease.power4Out(prog(lt, 1.35, 1.85));
    text(g, '8 MINUTES OLD', E.W / 2, 1340, { size: 54, font: FONTS.title, weight: 900, color: '#ffd026', alpha: a1, shadow: 'rgba(0,0,0,0.7)' });
    text(g, "You just don't know it yet.", E.W / 2, 1425, { size: 36, font: FONTS.ui, weight: 800, color: '#e2e8f0', alpha: a2 });
  }
});

// s004: "For the first three minutes — nothing changes. Sky's still blue. Sun's still visible."
// Sunny city park / street — blue sky, warm sun, MC strolling/standing calmly while hidden timer ticks down.
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panRight', { amt: 0.55 });
    const GY = 1460;
    const gT = info.globalT;

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, GY, ['#0284c7', '#38bdf8', '#bae6fd']);
      gg.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
      // Ghostly "already dead" Sun still shining in blue sky
      drawSun(gg, 810, 390, 72, lt, 0);
      ring(gg, 810, 390, 96 + Math.sin(lt * 5) * 6, 2.5, 'rgba(255, 71, 71, 0.55)');
      text(gg, 'ALREADY GONE', 810, 515, { size: 22, font: FONTS.ui, weight: 900, color: '#ef4444', spacing: 2 });
    });

    // City silhouette + clouds
    layer(g, cam, 0.4, gg => {
      const blds = [[40, 420, 150], [200, 540, 140], [360, 380, 130], [520, 590, 160], [700, 460, 150], [870, 510, 160]];
      for (const [bx, bh, bw] of blds) {
        gg.fillStyle = 'rgba(15, 23, 42, 0.35)';
        gg.fillRect(bx, GY - bh, bw, bh);
      }
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#1e293b', '#0f172a']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
    });

    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 420, y: GY, s: 1.95, facing: 1,
        pose: breathe(POSES.relaxed, lt, 0.6), outfit: HERO,
        expr: 'smile', talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt), rim: { color: '#fde047' }
      });
    });

    hudHeader(g, lt, { title: 'MINUTE 01 – 03', status: 'SKY STILL BLUE', y: 235, dotColor: '#38bdf8' });
  }
});

// s005: "Your phone still works. You'd probably just... scroll."
// Close-up smartphone with cat meme feed + ominous comment "anyone else feel colder?"
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 0.7 });
    const GY = 1520;
    const gT = info.globalT;

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#1e293b', '#090d16']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    });

    layer(g, cam, 0.6, gg => {
      drawSmartphone(gg, 650, 820, 440, 780, lt, (sg, sx, sy, sw, sh) => {
        sg.fillStyle = '#0f172a';
        sg.fillRect(sx, sy, sw, sh);
        const scrollY = -((lt * 110) % 180);
        // Video feed card
        rr(sg, sx + 22, sy + 70 + scrollY, sw - 44, 340, 18);
        sg.fillStyle = '#1e293b'; sg.fill();
        text(sg, 'CAT VIDEO #409', sx + sw / 2, sy + 240 + scrollY, { size: 30, font: FONTS.ui, weight: 800, color: '#94a3b8' });
        circle(sg, sx + sw / 2, sy + 160 + scrollY, 34, '#38bdf8');
        // Second feed card + foreshadowing comment
        rr(sg, sx + 22, sy + 440 + scrollY, sw - 44, 240, 18);
        sg.fillStyle = '#172554'; sg.fill();
        text(sg, '@user99: why is it', sx + sw / 2, sy + 525 + scrollY, { size: 26, font: FONTS.ui, weight: 800, color: '#e2e8f0' });
        text(sg, 'suddenly freezing?', sx + sw / 2, sy + 565 + scrollY, { size: 26, font: FONTS.ui, weight: 800, color: '#7ee8ff' });
      });
    });

    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 245, y: GY, s: 1.9, facing: 1,
        pose: breathe(POSES.phone, lt, 0.5), outfit: HERO,
        expr: 'deadpan', talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt), rim: { color: '#ffaa00' }, rim2: { color: '#7ee8ff' }
      });
    });

    hudHeader(g, lt, { title: 'NORMALCY BIAS', status: "YOU'D PROBABLY JUST SCROLL", y: 235, dotColor: '#94a3b8' });
  }
});
