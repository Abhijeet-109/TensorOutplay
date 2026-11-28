import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = 'E:/Youtube/Stick Man Story Generation/Channel_Branding';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };

const HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000}</style></head>
<body>
  <canvas id="mc_final" width="2400" height="1460"></canvas>

  <script type="module">
    import { E, circle, ring, seg, rr, poly, lerp } from './engine/core.js';
    import { STYLES } from './engine/styles.js';
    import { drawFigure, bigFace, walkPose } from './engine/rig2d.js';

    E.style = STYLES.dusk;

    async function loadFonts() {
      for (const [fam, w, file] of [
        ['Nunito', '900', 'nunito/files/nunito-latin-900-normal.woff2'],
        ['Nunito', '700', 'nunito/files/nunito-latin-700-normal.woff2']
      ]) {
        try {
          const ff = new FontFace(fam, 'url(/node_modules/@fontsource/' + file + ')', { weight: w });
          await ff.load(); document.fonts.add(ff);
        } catch {}
      }
    }

    const PAL = {
      ink: '#090a10',
      inkFar: '#1f2334',
      cream: '#f4efe6',
      hoodie: '#1e56a0',
      hoodieDark: '#123666',
      hoodieDeep: '#0c2447',
      hoodieHi: '#3d7fd9',
      gold: '#f5be4f',
      goldBright: '#ffe082',
      rimL: '#67e8f9',
      rimR: '#ffaa00',
    };

    function drawBadgeTO(g, x, y, r, skewX = 1) {
      g.save();
      g.translate(x, y);
      g.scale(skewX, 1);
      g.strokeStyle = PAL.gold;
      g.lineWidth = Math.max(1.8, r * 0.19);
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(12, 24, 52, 0.78)';
      g.beginPath(); g.arc(0, 0, r * 0.85, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.goldBright;
      g.fillRect(-r * 0.46, -r * 0.42, r * 0.92, r * 0.22);
      g.fillRect(-r * 0.13, -r * 0.22, r * 0.26, r * 0.72);
      g.restore();
    }

    // Refined Pro Sneaker (Zero wheel/tire blobs underneath! Strictly y <= 0)
    function drawSneaker(g, fx, fy, scale, opts = {}) {
      const { angle = 'side', dir = 1, far = false, tilt = 0, sil = false, silCol = '#fff', grow = 0 } = opts;
      g.save();
      g.translate(fx, fy);
      g.scale(dir * scale, scale);
      if (tilt) g.rotate(tilt);

      if (sil) {
        const pad = grow * 0.7;
        g.fillStyle = silCol;
        if (angle === 'front' || angle === 'back') {
          rr(g, -13 - pad, -25 - pad, 26 + pad * 2, 25 + pad, 4); g.fill();
        } else {
          g.beginPath();
          g.moveTo(-13 - pad, 0);
          g.lineTo(-12 - pad, -24 - pad);
          g.lineTo(4, -26 - pad);
          g.lineTo(24 + pad, -11 - pad);
          g.quadraticCurveTo(26 + pad, -3, 21 + pad, 0);
          g.closePath(); g.fill();
        }
        g.restore();
        return;
      }

      const up = far ? '#133a6e' : PAL.hoodie;
      const hi = far ? '#1d4f91' : PAL.hoodieHi;
      const dk = far ? '#0a1f3d' : PAL.hoodieDark;
      const sole = far ? '#b8b4ad' : PAL.cream;
      const mid = far ? '#8d8b86' : '#d5cfc5';
      const gold = far ? '#9c772c' : PAL.gold;

      if (angle === 'front') {
        rr(g, -13, -8, 26, 8, 3); g.fillStyle = sole; g.fill();
        g.fillStyle = mid; g.fillRect(-12, -2.5, 24, 2.5);
        g.fillStyle = up;
        g.beginPath(); g.moveTo(-12, -8); g.quadraticCurveTo(-11, -24, 0, -24); g.quadraticCurveTo(11, -24, 12, -8); g.closePath(); g.fill();
        g.fillStyle = sole;
        g.beginPath(); g.ellipse(0, -10.5, 8.5, 4.2, 0, Math.PI, Math.PI * 2); g.fill();
        g.strokeStyle = sole; g.lineWidth = 2.1; g.lineCap = 'round';
        for (const ly of [-14, -17.5, -21]) {
          g.beginPath(); g.moveTo(-4.5, ly); g.lineTo(4.5, ly - 1.5); g.stroke();
          g.beginPath(); g.moveTo(4.5, ly); g.lineTo(-4.5, ly - 1.5); g.stroke();
        }
        rr(g, -3.5, -26, 7, 3.5, 1.5); g.fillStyle = gold; g.fill();
      } else if (angle === 'back') {
        rr(g, -12, -8, 24, 8, 3); g.fillStyle = sole; g.fill();
        g.fillStyle = mid; g.fillRect(-11, -2.5, 22, 2.5);
        rr(g, -11, -24, 22, 17, 5); g.fillStyle = dk; g.fill();
        rr(g, -8.5, -22, 17, 13, 4); g.fillStyle = up; g.fill();
        g.fillStyle = hi; g.fillRect(-2.5, -23, 5, 14);
        rr(g, -3, -27.5, 6, 5, 2); g.fillStyle = gold; g.fill();
      } else {
        // Side / 3q / Run sneaker profile with clean stitched midsole & zero gap
        g.fillStyle = sole;
        g.beginPath();
        g.moveTo(-13, -8.5); g.lineTo(18, -8.5);
        g.quadraticCurveTo(25, -8.5, 25, -3);
        g.quadraticCurveTo(25, 0, 20, 0);
        g.lineTo(-11, 0);
        g.quadraticCurveTo(-14, 0, -13, -8.5);
        g.closePath(); g.fill();
        // Bottom tread accent + crisp sole stitch line
        g.fillStyle = dk; g.fillRect(-11.5, -1.8, 33, 1.8);
        g.fillStyle = mid; g.fillRect(-11.5, -3.8, 33, 2);

        g.fillStyle = up;
        g.beginPath();
        g.moveTo(-12, -8); g.lineTo(-11.5, -23);
        g.quadraticCurveTo(-6, -24, -2, -20);
        g.lineTo(4, -25.5); g.lineTo(11, -17);
        g.quadraticCurveTo(22.5, -15.5, 24.5, -8);
        g.closePath(); g.fill();

        g.fillStyle = dk;
        g.beginPath(); g.moveTo(-12, -8); g.lineTo(-11.5, -21); g.quadraticCurveTo(-2, -18, -1, -8); g.closePath(); g.fill();

        g.fillStyle = sole;
        g.beginPath(); g.moveTo(-3, -12.5); g.quadraticCurveTo(6, -11, 16, -15.5); g.quadraticCurveTo(9, -9, -4, -9.5); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(18, -8); g.lineTo(24.5, -8); g.quadraticCurveTo(23.5, -12.6, 19, -12.6); g.closePath(); g.fill();

        g.strokeStyle = sole; g.lineWidth = 2; g.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const lx = 5 + i * 3.5, ly = -20.5 + i * 2.3;
          g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 2.6, ly - 1.2); g.stroke();
        }
        rr(g, -13.5, -24.5, 4.5, 5, 1.5); g.fillStyle = gold; g.fill();
        circle(g, 4.2, -22.5, 1.8, gold);
      }

      g.restore();
    }

    function drawHoodieTorso(g, hipY, shY, opts = {}) {
      const { hoodAngle = 'side', sWidth = 1 } = opts;
      const dk = PAL.hoodieDark, up = PAL.hoodie, hi = PAL.hoodieHi, deep = PAL.hoodieDeep;

      if (hoodAngle === 'front' || hoodAngle === 'back') {
        const wSh = 24 * sWidth, wHip = 22 * sWidth;
        const tg = g.createLinearGradient(-wSh, shY, wSh, hipY);
        tg.addColorStop(0, hi); tg.addColorStop(0.45, up); tg.addColorStop(1, dk);
        g.fillStyle = tg;
        g.beginPath();
        g.moveTo(-wSh, shY + 9); g.quadraticCurveTo(-wSh * 0.55, shY - 7, 0, shY - 7);
        g.quadraticCurveTo(wSh * 0.55, shY - 7, wSh, shY + 9);
        g.lineTo(wHip + 1, hipY + 12); g.quadraticCurveTo(0, hipY + 16, -wHip - 1, hipY + 12);
        g.closePath(); g.fill();

        g.fillStyle = dk; rr(g, -wHip - 1, hipY + 4, (wHip + 1) * 2, 10, 3); g.fill();
        g.strokeStyle = deep; g.lineWidth = 1.2;
        for (let x = -wHip + 3; x <= wHip - 3; x += 4.5) { g.beginPath(); g.moveTo(x, hipY + 5); g.lineTo(x, hipY + 13); g.stroke(); }

        if (hoodAngle === 'front') {
          poly(g, [[-13, hipY - 14], [13, hipY - 14], [17, hipY + 3], [-17, hipY + 3]], dk);
          g.strokeStyle = hi; g.lineWidth = 1.3;
          g.beginPath(); g.moveTo(-13, hipY - 13); g.lineTo(13, hipY - 13); g.stroke();
          g.strokeStyle = deep; g.lineWidth = 2.4;
          g.beginPath(); g.moveTo(-13, hipY - 14); g.lineTo(-17, hipY + 3); g.stroke();
          g.beginPath(); g.moveTo(13, hipY - 14); g.lineTo(17, hipY + 3); g.stroke();

          g.fillStyle = dk; g.beginPath(); g.ellipse(0, shY - 4, 21, 9, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = hi; g.lineWidth = 1.8;
          g.beginPath(); g.ellipse(0, shY - 4, 19, 7, 0, 0.15, Math.PI - 0.15); g.stroke();

          for (const [dx, len] of [[-5, 25], [5, 23]]) {
            seg(g, [[dx, shY + 1], [dx * 1.1, shY + len]], 2.3, PAL.cream);
            circle(g, dx * 1.1, shY + len, 1.5, PAL.goldBright);
          }
          drawBadgeTO(g, 11, shY + 20, 6.2, 1);
        } else {
          g.fillStyle = dk;
          g.beginPath();
          g.moveTo(-19, shY - 6); g.quadraticCurveTo(0, shY - 14, 19, shY - 6);
          g.quadraticCurveTo(21, shY + 18, 0, shY + 26); g.quadraticCurveTo(-21, shY + 18, -19, shY - 6);
          g.closePath(); g.fill();
          g.fillStyle = deep; g.beginPath(); g.ellipse(0, shY - 3, 12, 6.5, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = hi; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(0, shY + 3); g.lineTo(0, shY + 25); g.stroke();
          g.beginPath(); g.moveTo(-18, shY + 10); g.quadraticCurveTo(0, shY + 27, 18, shY + 10); g.stroke();
          g.strokeStyle = dk; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(-21, shY + 28); g.lineTo(21, shY + 28); g.stroke();
        }
      } else {
        const isSide = hoodAngle === 'side';
        const wB = isSide ? -14 : -17, wF = isSide ? 14 : 17;
        const tg = g.createLinearGradient(wB, shY, wF, hipY);
        tg.addColorStop(0, dk); tg.addColorStop(0.55, up); tg.addColorStop(1, hi);
        g.fillStyle = tg;
        g.beginPath();
        g.moveTo(wB, shY + 8); g.quadraticCurveTo(0, shY - 7, wF, shY + 8);
        g.lineTo(wF + 1, hipY + 11); g.quadraticCurveTo(0, hipY + 15, wB - 1, hipY + 11);
        g.closePath(); g.fill();

        g.fillStyle = dk; rr(g, wB - 1, hipY + 4, (wF - wB) + 2, 9, 2.5); g.fill();
        g.strokeStyle = deep; g.lineWidth = 1.2;
        for (let x = wB + 2; x <= wF - 2; x += 4.5) { g.beginPath(); g.moveTo(x, hipY + 5); g.lineTo(x, hipY + 12); g.stroke(); }

        const px0 = isSide ? 1 : -2, px1 = wF + 0.5;
        poly(g, [[px0, hipY - 13], [px1 - 2, hipY - 13], [px1, hipY + 3], [px0 - 2, hipY + 3]], dk);
        g.strokeStyle = hi; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(px0, hipY - 12.5); g.lineTo(px1 - 2, hipY - 12.5); g.stroke();
        g.strokeStyle = deep; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(px0, hipY - 13); g.lineTo(px0 - 2, hipY + 3); g.stroke();

        g.fillStyle = dk; g.beginPath(); g.ellipse(-1, shY - 3, 15.5, 7, 0.1, 0, Math.PI * 2); g.fill();
        g.strokeStyle = hi; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(0, shY - 3, 14, 5.5, 0.1, 0.2, Math.PI - 0.1); g.stroke();

        const sx1 = isSide ? 8 : 5, sx2 = isSide ? 12 : 10.5;
        seg(g, [[sx1, shY + 1], [sx1 + 1.2, shY + 23]], 2.1, PAL.cream);
        circle(g, sx1 + 1.2, shY + 23, 1.4, PAL.goldBright);
        seg(g, [[sx2, shY + 1], [sx2 + 1.0, shY + 21]], 2.1, PAL.cream);
        circle(g, sx2 + 1.0, shY + 21, 1.4, PAL.goldBright);
        drawBadgeTO(g, isSide ? 8.5 : 10, shY + 18, 5.2, isSide ? 0.62 : 0.84);
      }
    }

    function drawProFullMC(g, cx, cy, scale, view = '3q') {
      g.save();
      g.translate(cx, cy);
      g.scale(scale, scale);

      // Ground contact shadow cleanly under sneaker soles (y = 0)
      g.fillStyle = 'rgba(0,0,0,0.44)';
      g.beginPath(); g.ellipse(0, 1.5, view === 'run' ? 46 : 36, 6.5, 0, 0, Math.PI * 2); g.fill();

      let head = [3, -208], sh = [0, -174], hip = [0, -100];
      let eF = [18, -138], hF = [24, -104], eB = [-16, -138], hB = [-20, -104];
      let kF = [8, -50], fF = [8, 0], kB = [-8, -50], fB = [-10, 0];
      let hoodAngle = view === 'run' ? '3q' : view;

      if (view === 'front' || view === 'back') {
        head = [0, -208]; sh = [0, -174]; hip = [0, -100];
        eF = [26, -136]; hF = [27, -100];
        eB = [-26, -136]; hB = [-27, -100];
        kF = [12, -50]; fF = [13, 0];
        kB = [-12, -50]; fB = [-13, 0];
      } else if (view === '3q') {
        head = [4, -208];
        eF = [22, -138]; hF = [14, -184];
        eB = [-19, -136]; hB = [-20, -102];
        kF = [9, -50]; fF = [7, 0];
        kB = [-8, -50]; fB = [-12, 0];
      } else if (view === 'side') {
        head = [4, -208];
        eF = [4, -136]; hF = [9, -100];
        eB = [-6, -138]; hB = [-4, -102];
        kF = [6, -50]; fF = [3, 0];
        kB = [-6, -50]; fB = [-9, 0];
      } else if (view === 'run') {
        head = [14, -204]; sh = [8, -170]; hip = [0, -98];
        eF = [-16, -134]; hF = [8, -118];
        eB = [24, -142]; hB = [40, -162];
        kF = [30, -64]; fF = [38, -18];
        kB = [-22, -46]; fB = [-48, -10];
      }

      const HR = 27;
      const shoeView = (view === 'front' || view === 'back') ? view : 'side';

      function renderPass(pass, grow = 0, silCol = '#fff') {
        const sil = pass === 'sil';
        const ink = sil ? silCol : PAL.ink;
        const far = sil ? silCol : PAL.inkFar;
        const slvF = sil ? silCol : PAL.hoodie;
        const slvB = sil ? silCol : PAL.hoodieDark;

        // 1. Far Leg + Far Sneaker (ankle STOPS at fB[1]-11 inside collar! ZERO tire blob!)
        const hipB = (view === 'front' || view === 'back') ? [-9, hip[1] + 8] : hip;
        seg(g, [hipB, kB, [fB[0], fB[1] - 11]], 11 + grow, far);
        drawSneaker(g, fB[0], fB[1], 0.96, { angle: shoeView, far: true, sil, silCol, grow, tilt: view === 'run' ? 0.5 : 0 });

        // 2. Far Arm + Sleeve + Ribbed Cuff
        const shB = (view === 'front' || view === 'back') ? [-20, sh[1] + 5] : sh;
        seg(g, [shB, eB, hB], 10.5 + grow, far);
        const bw = [lerp(eB[0], hB[0], 0.72), lerp(eB[1], hB[1], 0.72)];
        seg(g, [shB, eB, bw], 16 + grow, slvB);
        if (!sil) seg(g, [[lerp(eB[0], hB[0], 0.62), lerp(eB[1], hB[1], 0.62)], bw], 17, PAL.hoodieDeep);

        // 3. Collapsed Hanging Hood behind neck (for 3/4, Side, Run)
        if (view !== 'back' && view !== 'front') {
          g.fillStyle = sil ? silCol : PAL.hoodieDark;
          g.beginPath(); g.ellipse(sh[0] - 13, sh[1] - 3, 18 + grow, 12 + grow, -0.48, 0, Math.PI * 2); g.fill();
          if (!sil) {
            g.fillStyle = PAL.hoodieDeep; g.beginPath(); g.ellipse(sh[0] - 11, sh[1] - 5, 11, 6.5, -0.45, 0, Math.PI * 2); g.fill();
            g.strokeStyle = PAL.hoodieHi; g.lineWidth = 1.6;
            g.beginPath(); g.ellipse(sh[0] - 13, sh[1] - 3, 17, 11, -0.48, Math.PI * 0.75, Math.PI * 1.75); g.stroke();
          }
        }

        // 4. Near Leg (behind hoodie hem on Front/Back)
        const hipF = (view === 'front' || view === 'back') ? [9, hip[1] + 8] : hip;
        if (view === 'front' || view === 'back') {
          seg(g, [hipF, kF, [fF[0], fF[1] - 11]], 11.5 + grow, ink);
          drawSneaker(g, fF[0], fF[1], 1.0, { angle: shoeView, far: false, sil, silCol, grow });
        }

        // 5. Torso / Hoodie
        if (sil) {
          seg(g, [sh, hip], 22 + grow, silCol);
        } else {
          drawHoodieTorso(g, hip[1], sh[1], { hoodAngle });
        }

        // Near leg for Side / 3q / Run
        if (view !== 'front' && view !== 'back') {
          seg(g, [hipF, kF, [fF[0], fF[1] - 11]], 12 + grow, ink);
          drawSneaker(g, fF[0], fF[1], 1.0, { angle: 'side', far: false, sil, silCol, grow, tilt: view === 'run' ? -0.32 : 0 });
        }

        // 6. Near Arm + Sleeve + Ribbed Cuff + Hand
        const shF = (view === 'front' || view === 'back') ? [20, sh[1] + 5] : sh;
        seg(g, [shF, eF, hF], 11 + grow, ink);
        const fw = [lerp(eF[0], hF[0], 0.72), lerp(eF[1], hF[1], 0.72)];
        seg(g, [shF, eF, fw], 17 + grow, slvF);
        if (!sil) seg(g, [[lerp(eF[0], hF[0], 0.62), lerp(eF[1], hF[1], 0.62)], fw], 18, PAL.hoodieDark);
        circle(g, hF[0], hF[1], 6.5 + grow * 0.5, ink);

        // 7. Head + Dual Rim / Facial Features
        circle(g, head[0], head[1], HR + grow * 0.6, ink);
        if (!sil && view !== 'back') {
          const isFront = view === 'front';
          const fx = head[0] + (isFront ? 0 : 8), fy = head[1] - 2;
          const eyeXs = view === 'side' ? [fx + 4] : [fx - 8.5, fx + 9.0];
          for (const ex of eyeXs) circle(g, ex, fy - 2, 3.6, PAL.cream);
          if (view === '3q') {
            g.strokeStyle = PAL.cream; g.lineWidth = 2.6; g.lineCap = 'round';
            g.beginPath(); g.moveTo(eyeXs[0] - 4.5, fy - 9); g.lineTo(eyeXs[0] + 4, fy - 7); g.stroke();
            g.beginPath(); g.arc(eyeXs[1], fy - 6.5, 5, Math.PI * 1.18, Math.PI * 1.85); g.stroke();
            g.beginPath(); g.moveTo(fx - 5, fy + 10); g.quadraticCurveTo(fx + 2, fy + 12, fx + 7.5, fy + 7); g.stroke();
          } else if (view === 'front') {
            g.strokeStyle = PAL.cream; g.lineWidth = 2.5; g.lineCap = 'round';
            g.beginPath(); g.arc(fx, fy + 6, 6.5, 0.3, Math.PI - 0.3); g.stroke();
          } else {
            g.strokeStyle = PAL.cream; g.lineWidth = 2.4; g.lineCap = 'round';
            g.beginPath(); g.moveTo(fx - 2, fy + 9); g.lineTo(fx + 6, fy + 7.5); g.stroke();
          }
        }
      }

      // Horizontal-only dual rim offset (dy = 0 so sneaker rim stays strictly >= y = 0!)
      g.save(); g.translate(-2.4, 0); renderPass('sil', 1.1, PAL.rimL); g.restore();
      g.save(); g.translate(2.4, 0);  renderPass('sil', 1.1, PAL.rimR); g.restore();
      renderPass('main', 0);

      g.restore();
    }

    function drawFinalSheet() {
      const c = document.getElementById('mc_final');
      const g = c.getContext('2d');
      const W = 2400, H = 1460;

      const bg = g.createRadialGradient(W * 0.45, H * 0.45, 80, W * 0.5, H * 0.5, 1480);
      bg.addColorStop(0, '#0f1833');
      bg.addColorStop(0.55, '#080d1e');
      bg.addColorStop(1, '#04060f');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);

      // Subtle blueprint grid
      g.strokeStyle = 'rgba(103, 232, 249, 0.045)'; g.lineWidth = 1;
      for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

      // Header
      g.fillStyle = '#ffffff'; g.font = '900 46px "Nunito", sans-serif';
      g.fillText('TENSOR OUTPLAY  —  FINALIZED MC CHARACTER SHEET', 85, 80);
      g.fillStyle = '#94a3b8'; g.font = '700 18px "Nunito", sans-serif';
      g.fillText('LOCKED ROYAL BLUE HOODIE · HANGING NECK HOOD · CREAM DRAWSTRINGS · (T) CHEST EMBLEM · FLAT-SOLE SNEAKERS (NO TIRE BLOBS) · LIVE RIG READY', 87, 116);

      // Top Row: 5 Angles (Head / Shoulder / Pocket / Ground guide lines)
      const baseY = 780;
      for (const [ry, label] of [
        [baseY - 235 * 1.92, 'HEAD LINE'],
        [baseY - 174 * 1.92, 'SHOULDER / HOOD'],
        [baseY - 100 * 1.92, 'POCKET / HEM'],
        [baseY, 'FLUSH GROUND SOLE']
      ]) {
        g.strokeStyle = 'rgba(255,255,255,0.08)'; g.setLineDash([8, 8]);
        g.beginPath(); g.moveTo(85, ry); g.lineTo(1750, ry); g.stroke();
        g.setLineDash([]);
        g.fillStyle = 'rgba(148,163,184,0.48)'; g.font = '700 12px "Nunito", sans-serif';
        g.fillText(label, 90, ry - 7);
      }

      const views = [
        { x: 255,  v: 'front', lbl: 'FRONT VIEW', desc: 'Clean flat sole · Twin cords' },
        { x: 585,  v: '3q',    lbl: '3/4 SIGNATURE', desc: 'Thinking pose · Hanging hood' },
        { x: 915,  v: 'side',  lbl: 'SIDE PROFILE', desc: 'Neck drape · Sneaker profile' },
        { x: 1240, v: 'back',  lbl: 'BACK VIEW', desc: 'Full draped hood · Heel tabs' },
        { x: 1580, v: 'run',   lbl: 'DYNAMIC RUN', desc: 'Ankle flex · Zero rig break' },
      ];
      for (const item of views) {
        drawProFullMC(g, item.x, baseY, 1.92, item.v);
        g.textAlign = 'center';
        g.fillStyle = '#ffd066'; g.font = '900 20px "Nunito", sans-serif';
        g.fillText(item.lbl, item.x, baseY + 52);
        g.fillStyle = '#94a3b8'; g.font = '700 14px "Nunito", sans-serif';
        g.fillText(item.desc, item.x, baseY + 76);
      }
      g.textAlign = 'left';

      // Bottom-Left Section: LIVE ENGINE CHECK + SIGNATURE EXPRESSION MATRIX (Creativity Bonus!)
      const ey = 925;
      rr(g, 85, ey, 1665, 455, 22);
      g.fillStyle = 'rgba(11, 18, 38, 0.86)'; g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.1)'; g.lineWidth = 2; g.stroke();

      g.fillStyle = '#67e8f9'; g.font = '900 19px "Nunito", sans-serif';
      g.fillText('SIGNATURE ACTING MATRIX & LIVE RIG2D.JS VERIFICATION', 115, ey + 38);
      g.fillStyle = '#94a3b8'; g.font = '700 14px "Nunito", sans-serif';
      g.fillText('Rendered directly from upgraded engine/rig2d.js (bigFace + drawFigure) — ready for all future Shorts & Explainers', 115, ey + 64);

      const mcOutfit = { top: 'hoodie', color: '#1e56a0', emblem: true };
      const faces = [
        { x: 255,  expr: 'smirk',    lbl: 'CURIOUS "WHAT IF?"', rim2: { color: '#67e8f9' } },
        { x: 560,  expr: 'shocked',  lbl: 'MIND-BLOWN SHOCK', rim2: { color: '#67e8f9' } },
        { x: 865,  expr: 'skeptical',lbl: 'INVESTIGATOR', rim2: { color: '#67e8f9' } },
        { x: 1170, expr: 'panic',    lbl: 'PANIC / EXHAUSTED', rim2: { color: '#ff5247' } },
      ];

      for (const f of faces) {
        g.save();
        g.beginPath(); rr(g, f.x - 135, ey + 85, 270, 310, 18); g.clip();
        g.fillStyle = 'rgba(6, 10, 22, 0.65)'; g.fillRect(f.x - 135, ey + 85, 270, 310);
        bigFace(g, f.x, ey + 215, 76, { outfit: mcOutfit, expr: f.expr, rimColor: '#ffaa00', rim2: f.rim2 });
        g.restore();
        g.textAlign = 'center';
        g.fillStyle = '#e2e8f0'; g.font = '800 15px "Nunito", sans-serif';
        g.fillText(f.lbl, f.x, ey + 422);
      }

      // Live engine drawFigure walk stride proof on far right of bottom box
      drawFigure(g, {
        x: 1545, y: ey + 375, s: 1.25,
        outfit: mcOutfit,
        pose: walkPose(0.28),
        expr: 'thinking',
        rim: { color: '#ffaa00' },
        rim2: { color: '#67e8f9' }
      });
      g.textAlign = 'center';
      g.fillStyle = '#ffd066'; g.font = '800 15px "Nunito", sans-serif';
      g.fillText('LIVE ENGINE WALKPOSE', 1545, ey + 422);
      g.textAlign = 'left';

      // Right Column Cards: (1) Hoodie Detail Zoom, (2) 3x Sneaker Spec, (3) Color Spec
      const px = 1800;
      rr(g, px, 165, 515, 470, 22);
      g.fillStyle = 'rgba(13, 21, 44, 0.88)'; g.fill();
      g.strokeStyle = 'rgba(103, 232, 249, 0.28)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#67e8f9'; g.font = '900 18px "Nunito", sans-serif';
      g.fillText('HOODIE MICRO-DETAIL ZOOM', px + 28, 206);

      g.save();
      g.beginPath(); rr(g, px + 8, 222, 499, 315, 16); g.clip();
      g.translate(px + 258, 628);
      g.scale(2.85, 2.85);
      drawHoodieTorso(g, -48, -124, { hoodAngle: 'front', sWidth: 1.05 });
      g.restore();

      g.fillStyle = '#e2e8f0'; g.font = '700 14px "Nunito", sans-serif';
      g.fillText('· Folded resting collar (hood down behind neck)', px + 28, 566);
      g.fillText('· Twin cream cords + gold aglets + (T) chest badge', px + 28, 590);
      g.fillText('· Stitched kangaroo pocket + ribbed knit waist hem', px + 28, 614);

      rr(g, px, 660, 515, 480, 22);
      g.fillStyle = 'rgba(13, 21, 44, 0.88)'; g.fill();
      g.strokeStyle = 'rgba(255, 190, 11, 0.35)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ffd066'; g.font = '900 18px "Nunito", sans-serif';
      g.fillText('SIGNATURE SNEAKER SPEC (3X)', px + 28, 702);

      drawSneaker(g, px + 210, 910, 6.8, { angle: 'side', dir: 1, far: false });
      drawSneaker(g, px + 390, 1055, 3.2, { angle: 'front', dir: 1, far: false });
      drawSneaker(g, px + 135, 1055, 3.2, { angle: 'back', dir: 1, far: false });
      g.textAlign = 'center';
      g.fillStyle = '#94a3b8'; g.font = '700 13px "Nunito", sans-serif';
      g.fillText('HEEL VIEW', px + 135, 1085);
      g.fillText('FRONT VIEW', px + 390, 1085);
      g.textAlign = 'left';

      // Palette Card (Bottom Right)
      rr(g, px, 1165, 515, 215, 22);
      g.fillStyle = 'rgba(13, 21, 44, 0.88)'; g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.12)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ffffff'; g.font = '900 17px "Nunito", sans-serif';
      g.fillText('LOCKED CHANNEL PALETTE', px + 28, 1202);

      const swatches = [
        [PAL.hoodie, '#1E56A0 HOODIE / UPPER', px + 28, 1235],
        [PAL.hoodieDark, '#123666 FOLDS / CUFFS', px + 275, 1235],
        [PAL.cream, '#F4EFE6 SOLES / CORDS', px + 28, 1300],
        [PAL.gold, '#F5BE4F (T) / TABS', px + 275, 1300],
      ];
      for (const [col, lbl, sx, sy] of swatches) {
        circle(g, sx + 18, sy + 18, 16, col);
        g.fillStyle = '#cbd5e1'; g.font = '800 13px "Nunito", sans-serif';
        g.fillText(lbl, sx + 44, sy + 23);
      }
    }

    window.renderFinalMC = async () => {
      await loadFonts();
      drawFinalSheet();
      window.MC_FINAL_READY = true;
    };
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/render_mc_final_sheet.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(HTML);
  }
  const p = path.join(ROOT, urlPath);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 2440, height: 1500 } });
await page.goto(`http://localhost:${server.address().port}/render_mc_final_sheet.html`);
await page.evaluate(() => window.renderFinalMC());
await page.waitForFunction('window.MC_FINAL_READY', null, { timeout: 20000 });

fs.mkdirSync(OUT_DIR, { recursive: true });
const pOut = path.join(OUT_DIR, 'MC_Final_Design_Sheet.png');
fs.writeFileSync(pOut, await (await page.$('#mc_final')).screenshot({ type: 'png' }));
console.log('SAVED:', pOut);

await browser.close();
server.close();
