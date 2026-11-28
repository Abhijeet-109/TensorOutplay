// scenes/shots/02_ear_sky_ozone_uv.js — s005..s008: Ear Barotrauma, Daytime->Pitch Black Snap, Ozone Shatter, UV Skin Burn
import { registerShot, E, clamp, lerp, prog, ease, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, mix, rng, shake, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { drawRealisticEar } from '/engine/longform.js';
import { hudHeader, callout } from '/engine/ui2d.js';
import { stars, speedLines, tree } from '/engine/fx2d.js';
import { drawSkyState, drawMicroCityscape, drawDetailedEarth, drawClockChip } from '../sets/world_oxygen.js';
import { HERO, JAKE } from '../cast.js';

// s005 (10.95 -> 14.20s): "slamming your inner ear until your eardrums rupture." — Museum Ear Barotrauma
registerShot('s005', {
  draw(g, lt, info) {
    const rupT = (wordTime('rupture', 11.0) ?? 13.38) - info.shot.start;
    const slamP = ease.power3In(prog(lt, 0.25, Math.max(1.2, rupT)));
    const ruptured = lt >= Math.max(1.5, rupT - 0.18);
    const cam = cameraRig(lt, info.dur, ruptured ? 'impact' : 'dollyIn', { amt: 0.9 });

    g.fillStyle = '#080c17'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const earX = 565, earY = 920, earS = 1.72;
      drawRealisticEar(gg, lt, {
        x: earX, y: earY, s: earS,
        strain: slamP, dbWave: ruptured ? 0.15 : 1.0,
        accent: ruptured ? '#ff4757' : '#38bdf8'
      });

      // Custom barotrauma outward tympanic pressure bulge & rupture shock rings at [12, 2] local ear space
      gg.save(); gg.translate(earX, earY); gg.scale(earS, earS);
      if (slamP > 0.2) {
        for (const ay of [-16, 0, 16]) {
          seg(gg, [[38, ay], [16, ay]], 2.8, '#fb7185');
          poly(gg, [[16, ay], [23, ay - 4], [23, ay + 4]], '#fb7185');
        }
      }
      if (ruptured) {
        const rp = prog(lt, Math.max(1.5, rupT - 0.18), info.dur);
        glow(gg, 12, 2, 75, '#ff4757', 0.65 * (1 - rp * 0.4));
        ring(gg, 12, 2, 16 + rp * 68, 4, alpha('#ff6b81', 1 - rp * 0.6));
        ring(gg, 12, 2, 10 + rp * 42, 3, alpha('#ffd026', 1 - rp * 0.7));
        seg(gg, [[8, -14], [14, -2], [9, 10], [15, 22]], 3.2, '#ffffff');
      }
      gg.restore();

      // Leader callout cleanly inside 1080px safe margins (left pointer extends rightward from at.x!)
      callout(g, lt, { at: [earX + 20, earY - 45], to: [490, 520], str: 'EARDRUM BULGING', color: '#ffd026', size: 32, start: 0.45 });
      if (ruptured) {
        callout(g, lt - 1.2, { at: [earX + 22, earY + 12], to: [560, 1300], str: 'MEMBRANE RUPTURE', color: '#ff5c5c', size: 34, start: 0.0 });
      }
    });

    hudHeader(g, lt, { title: 'INNER EAR BAROTRAUMA', status: ruptured ? 'TYMPANIC RUPTURE' : 'PRESSURE SHOCK', y: 245, dotColor: ruptured ? '#ef4444' : '#ffd026' });
  }
});

// s006 (14.20 -> 17.85s): "At second two, the daytime sky snaps pitch black," — Daylight -> Starlit Void Snap!
registerShot('s006', {
  draw(g, lt, info) {
    const snapT = (wordTime('snaps', 14.2) ?? 16.42) - info.shot.start;
    // Ultra-crisp 0.14s Rayleigh blue atmospheric drain into space black
    const blackness = ease.expoOut(prog(lt, snapT, snapT + 0.18));
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.75 });
    const GY = E.H * 0.77;

    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness, gy: GY, sunX: 790, sunY: 380 }));
    layer(g, cam, 0.5, gg => {
      drawMicroCityscape(gg, lt, { gy: GY, blackness });
      tree(gg, 125, GY, 1.35, blackness > 0.5 ? '#0d1514' : '#1f3b2e');
    });
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, [
        blackness > 0.5 ? '#161b26' : '#475569',
        blackness > 0.5 ? '#070a10' : '#1e293b'
      ]);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      // Sidewalk curb line + dashed road stripe below for tactile depth
      seg(gg, [[-E.W, GY + 58], [E.W * 2, GY + 58]], 5, blackness > 0.5 ? '#263042' : '#64748b');
      for (let sx = 40; sx < E.W; sx += 160) {
        rr(gg, sx, GY + 210, 75, 10, 4); gg.fillStyle = alpha('#fbbf24', blackness > 0.5 ? 0.35 : 0.75); gg.fill();
      }

      const post = lt > snapT + 0.05;
      drawFigure(gg, {
        x: 340, y: GY + 14, s: 1.95, facing: 1,
        pose: breathe(posesAt(lt, [[0, 'stand'], [snapT + 0.04, 'handsOnHead']], 0.18), lt, 0.5),
        outfit: HERO, expr: post ? 'terrified' : 'surprised', blink: blinkAt(lt),
        look: [0.3, post ? -0.9 : -0.3],
        rim: { color: post ? '#e0f2fe' : '#ffaa00', dir: [0.6, -0.8] }
      });
      drawFigure(gg, {
        x: 720, y: GY + 14, s: 1.88, facing: -1,
        pose: breathe(posesAt(lt, [[0, 'relaxed'], [snapT + 0.08, 'shrug']], 0.18), lt, 0.6, 1.5),
        outfit: JAKE, expr: post ? 'panic' : 'neutral', blink: blinkAt(lt, 2.5),
        look: [0.2, -0.85],
        rim: { color: post ? '#e0f2fe' : '#ffc68a', dir: [0.5, -0.8] }
      });

      // Brief white optical snap flash right at word "snaps"
      if (lt >= snapT && lt < snapT + 0.14) {
        gg.fillStyle = alpha('#e0f2fe', (1 - (lt - snapT) / 0.14) * 0.45);
        gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      }
    });

    drawClockChip(g, lt, { sec: '00:02', label: blackness > 0.5 ? 'NO SCATTERING' : 'SECOND TWO', color: blackness > 0.5 ? '#7ee8ff' : '#ffd026', y: 225 });
  }
});

// s007 (17.85 -> 19.75s): "and without ozone," — Curved Earth Horizon + Bent 117deg O3 Molecules Breaking + UV Wavepackets STRICTLY BELOW Header!
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = '#03050d'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.25, gg => stars(gg, lt, { seed: 61, count: 190, area: [0, 0, E.W, E.H] }));
    layer(g, cam, 1.0, gg => {
      const earthR = 1150, ey = 2240;
      glow(gg, E.W / 2, ey, earthR + 140, '#38bdf8', 0.22);
      circle(gg, E.W / 2, ey, earthR, radGrad(gg, 420, 1180, 120, earthR, ['#38bdf8', '#1d4ed8', '#09193c']));

      const shat = ease.power2Out(prog(lt, 0.25, 1.45));
      const domeR = earthR + 145;
      ring(gg, E.W / 2, ey, domeR, 6, alpha('#38bdf8', 0.78 * (1 - shat * 0.7)));
      for (const [mx, my] of [[240, 1020], [440, 968], [640, 968], [840, 1020]]) {
        const split = clamp((shat - 0.15) * 1.4);
        const radAngle = (117 * Math.PI) / 180;
        const dx = 18 * Math.sin(radAngle * 0.5), dy = 14 * Math.cos(radAngle * 0.5);
        seg(gg, [[mx - dx - split * 18, my + dy], [mx - split * 14, my - dy]], 3, '#7ee8ff');
        circle(gg, mx - dx - split * 18, my + dy, 8, '#38bdf8');
        circle(gg, mx - split * 14, my - dy, 8.5, '#7ee8ff');
        if (split < 0.4) seg(gg, [[mx, my - dy], [mx + dx, my + dy]], 3, alpha('#7ee8ff', 1 - split * 2.5));
        circle(gg, mx + dx + split * 28, my + dy + split * 12, 8, split > 0.4 ? '#ef4444' : '#38bdf8');
      }

      // UV photon beams render strictly below Y = 385 with smooth alpha entry -> ZERO header overlap!
      const cols = [240, 440, 640, 840];
      for (let idx = 0; idx < cols.length; idx++) {
        const sx = cols[idx];
        const beamProg = ease.power4Out(prog(lt, 0.30 + idx * 0.11, 1.25 + idx * 0.11));
        const topY = 385, endY = lerp(topY + 40, 1480, beamProg);
        const beamGrad = linGrad(gg, sx, topY, sx, topY + 130, ['rgba(168,85,247,0)', 'rgba(216,180,254,0.85)']);
        gg.strokeStyle = beamGrad; gg.lineWidth = 5;
        gg.beginPath(); gg.moveTo(sx, topY); gg.lineTo(sx, endY); gg.stroke();
        const phY = lerp(topY + 30, endY - 25, (lt * 1.9 + idx * 0.25) % 1);
        gg.strokeStyle = '#f3e8ff'; gg.lineWidth = 2.6;
        gg.beginPath();
        for (let wy = -42; wy <= 42; wy += 4) {
          const wx = sx + Math.sin(wy * 0.22 - lt * 24) * 10;
          if (wy === -42) gg.moveTo(wx, phY + wy); else gg.lineTo(wx, phY + wy);
        }
        gg.stroke();
        glow(gg, sx, endY, 36, '#c084fc', 0.45);
      }
    });
    hudHeader(g, lt, { title: 'OZONE SHIELD (O₃)', status: 'LAYER SHATTERED', y: 235, dotColor: '#c084fc' });
  }
});

// s008 (19.75 -> 22.40s): "brutal UV radiation scorches exposed skin." — Muscular Skin + Epidermis/DNA Dimer Lens + Vasodilation
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.78 });
    g.fillStyle = '#090714'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const scorch = ease.power2Out(prog(lt, 0.35, 2.2));

    layer(g, cam, 1.0, gg => {
      gg.save(); gg.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const startX = 640 + i * 75, startY = 360 + i * 35;
        const dx = -340, dy = 960;
        const gGrad = linGrad(gg, startX, startY, startX + dx * 0.25, startY + dy * 0.25, ['rgba(168,85,247,0)', 'rgba(192,132,252,0.55)']);
        gg.strokeStyle = gGrad; gg.lineWidth = 3.2;
        gg.beginPath(); gg.moveTo(startX, startY); gg.lineTo(startX + dx, startY + dy); gg.stroke();
        const u = (lt * 1.4 + i * 0.17) % 1;
        circle(gg, startX + dx * u, startY + dy * u, 6, '#f3e8ff');
      }
      gg.restore();

      // Upgraded Muscular 8-Head Skin Layer cleanly framed left-center (`x = 415`) + Epidermis/DNA Lens right (`x = 835`)
      drawHumanAnatomyLayer(gg, 'skin', 415, 925, 1.30, lt, { accent: scorch > 0.35 ? '#fb7185' : '#ffc68a', showPin: false });

      if (scorch > 0.08) {
        gg.save(); gg.globalCompositeOperation = 'lighter';
        for (const [bx, by, br] of [[495, 675, 110], [415, 480, 90], [355, 720, 100], [455, 980, 90]]) {
          glow(gg, bx, by, br, '#ef4444', 0.48 * scorch);
        }
        gg.restore();
      }

      // Epidermis + Dermis Skin Layer + Melanin Grains + DNA Thymine Dimer Kink Inset
      const lx = 835, ly = 860, lr = 165;
      seg(gg, [[515, 710], [lx - lr + 15, ly]], 2.2, alpha('#f43f5e', 0.72));
      circle(gg, 515, 710, 6, '#f43f5e');
      gg.save(); gg.beginPath(); gg.arc(lx, ly, lr, 0, Math.PI * 2); gg.clip();
      gg.fillStyle = '#0f172a'; gg.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      gg.fillStyle = mix('#d97706', '#dc2626', scorch * 0.55); gg.fillRect(lx - lr, ly - lr, lr * 2, 75);
      gg.fillStyle = mix('#991b1b', '#ef4444', scorch * 0.45); gg.fillRect(lx - lr, ly - lr + 75, lr * 2, lr * 2 - 75);
      for (let m = 0; m < 10; m++) circle(gg, lx - 110 + m * 24, ly - 105 + (m % 3) * 14, 4, '#451a03');
      for (let d = 0; d < 14; d++) {
        const dy = ly - 55 + d * 15, ph = d * 0.55;
        const kink = (d >= 5 && d <= 7) ? scorch * 18 : 0;
        const x1 = lx - 48 + Math.sin(ph) * 28 + kink, x2 = lx + 48 - Math.sin(ph) * 28;
        seg(gg, [[x1, dy], [x2, dy]], 2.2, (d >= 5 && d <= 7) ? '#ffd026' : '#38bdf8');
        circle(gg, x1, dy, 4, '#bae6fd'); circle(gg, x2, dy, 4, '#f43f5e');
      }
      if (scorch > 0.25) glow(gg, lx, ly + 25, 45, '#ef4444', 0.55 * scorch);
      gg.restore();
      ring(gg, lx, ly, lr, 4, '#f43f5e');
    });

    hudHeader(g, lt, { title: 'UNFILTERED UV INDEX', status: scorch > 0.4 ? 'UV 25+ · EXTREME' : 'UV SURGING', y: 235, dotColor: '#f43f5e' });
    text(g, 'INSTANT DERMAL RADIATION BURN', E.W / 2, 1615, { size: 32, font: FONTS.ui, weight: 900, color: '#fda4af', spacing: 2 });
  }
});
