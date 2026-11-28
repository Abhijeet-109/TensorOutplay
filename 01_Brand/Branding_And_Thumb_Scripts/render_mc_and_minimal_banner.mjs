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
  <canvas id="banner_min" width="2560" height="1440"></canvas>
  <canvas id="banner_guide" width="2560" height="1440"></canvas>
  <canvas id="mc_sheet" width="2400" height="1280"></canvas>

  <script type="module">
    import { circle, ring, seg, rr, poly, lerp, alpha, shade } from './engine/core.js';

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

    // =========================================================================
    // PART 1: PRO-GRADE MC CHARACTER RENDERER (Multi-Angle Preview Prototype)
    // Palette matches approved Logo_Tensor_Outplay_1x1.png:
    //   Head/Limbs Ink: #090a10 (far: #212638) | Feature: #f4efe6
    //   Hoodie Primary: #1e56a0 | Deep Fold: #123769 | Highlight: #3678cf
    //   Emblem & Aglets: #ffd066 / #d4a13e | Dual Rim: #67e8f9 (L) + #ffaa00 (R)
    // =========================================================================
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
      // Thin circular ring + metallic T inside O matching approved PFP
      g.strokeStyle = PAL.gold;
      g.lineWidth = Math.max(1.8, r * 0.19);
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(12, 24, 52, 0.72)';
      g.beginPath(); g.arc(0, 0, r * 0.85, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.goldBright;
      g.fillRect(-r * 0.46, -r * 0.42, r * 0.92, r * 0.22);
      g.fillRect(-r * 0.13, -r * 0.22, r * 0.26, r * 0.72);
      g.restore();
    }

    function drawSneaker(g, fx, fy, scale, opts = {}) {
      // angle: 'side' | '3q' | 'front' | 'back' | 'runPush'
      const { angle = 'side', dir = 1, far = false, tilt = 0 } = opts;
      g.save();
      g.translate(fx, fy);
      g.scale(dir * scale, scale);
      if (tilt) g.rotate(tilt);

      const up = far ? '#133a6e' : PAL.hoodie;
      const hi = far ? '#1d4f91' : PAL.hoodieHi;
      const dk = far ? '#0a1f3d' : PAL.hoodieDark;
      const sole = far ? '#b8b4ad' : PAL.cream;
      const mid = far ? '#8d8b86' : '#d8d3c9';
      const gold = far ? '#9c772c' : PAL.gold;

      if (angle === 'front') {
        // Front symmetrical toe-on sneaker silhouette
        // Sole base
        rr(g, -13, -8, 26, 8, 3); g.fillStyle = sole; g.fill();
        g.fillStyle = mid; g.fillRect(-12, -2.5, 24, 2.5);
        // Blue upper toe dome + collar
        g.fillStyle = up;
        g.beginPath(); g.moveTo(-12, -8); g.quadraticCurveTo(-11, -24, 0, -24); g.quadraticCurveTo(11, -24, 12, -8); g.closePath(); g.fill();
        // Toe cap cream highlight
        g.fillStyle = sole;
        g.beginPath(); g.ellipse(0, -10.5, 8.5, 4.2, 0, Math.PI, Math.PI * 2); g.fill();
        // Crossed cream laces
        g.strokeStyle = sole; g.lineWidth = 2.1; g.lineCap = 'round';
        for (const ly of [-14, -17.5, -21]) {
          g.beginPath(); g.moveTo(-4.5, ly); g.lineTo(4.5, ly - 1.5); g.stroke();
          g.beginPath(); g.moveTo(4.5, ly); g.lineTo(-4.5, ly - 1.5); g.stroke();
        }
        // Gold tongue badge
        rr(g, -3.5, -26, 7, 3.5, 1.5); g.fillStyle = gold; g.fill();
      } else if (angle === 'back') {
        // Heel-on back view
        rr(g, -12, -8, 24, 8, 3); g.fillStyle = sole; g.fill();
        g.fillStyle = mid; g.fillRect(-11, -2.5, 22, 2.5);
        // Sculpted heel cup
        rr(g, -11, -24, 22, 17, 5); g.fillStyle = dk; g.fill();
        rr(g, -8.5, -22, 17, 13, 4); g.fillStyle = up; g.fill();
        // Vertical heel tape + gold pull loop
        g.fillStyle = hi; g.fillRect(-2.5, -23, 5, 14);
        rr(g, -3, -27.5, 6, 5, 2); g.fillStyle = gold; g.fill();
      } else {
        // Side / 3-quarter / Run profile (faces +x)
        // 1. Cream cushioned rubber midsole + subtle dark tread
        g.fillStyle = sole;
        g.beginPath();
        g.moveTo(-13, -8);
        g.lineTo(18, -8);
        g.quadraticCurveTo(25, -8, 25, -3);
        g.quadraticCurveTo(25, 0, 20, 0);
        g.lineTo(-11, 0);
        g.quadraticCurveTo(-14, 0, -13, -8);
        g.closePath();
        g.fill();
        g.fillStyle = mid; g.fillRect(-11, -2.2, 33, 2.2);

        // 2. Sculpted Royal Blue Upper Body + Collar + Tongue
        g.fillStyle = up;
        g.beginPath();
        g.moveTo(-12, -8);
        g.lineTo(-11.5, -23);  // heel spine
        g.quadraticCurveTo(-6, -24, -2, -20); // ankle dip
        g.lineTo(4, -25.5);    // tongue peak
        g.lineTo(11, -17);
        g.quadraticCurveTo(22, -16, 24, -8); // toe slope
        g.closePath();
        g.fill();

        // Dark navy heel counter reinforcement
        g.fillStyle = dk;
        g.beginPath();
        g.moveTo(-12, -8); g.lineTo(-11.5, -21);
        g.quadraticCurveTo(-2, -18, -1, -8); g.closePath(); g.fill();

        // Sleek cream side stripe / dynamic swoosh wedge
        g.fillStyle = sole;
        g.beginPath();
        g.moveTo(-3, -12.5);
        g.quadraticCurveTo(6, -11, 16, -15.5);
        g.quadraticCurveTo(9, -9, -4, -9.5);
        g.closePath();
        g.fill();

        // Crisp cream toe cap tip
        g.fillStyle = sole;
        g.beginPath();
        g.moveTo(18, -8); g.lineTo(24, -8); g.quadraticCurveTo(23.5, -12.5, 19, -12.5); g.closePath(); g.fill();

        // Laces along vamp
        g.strokeStyle = sole; g.lineWidth = 2; g.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const lx = 5 + i * 3.5, ly = -20.5 + i * 2.3;
          g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 2.6, ly - 1.2); g.stroke();
        }

        // Gold heel tab + tongue pin accent
        rr(g, -13.5, -24.5, 4.5, 5, 1.5); g.fillStyle = gold; g.fill();
        circle(g, 4.2, -22.5, 1.8, gold);
      }

      g.restore();
    }

    function drawHoodieTorso(g, hipY, shY, poseType, opts = {}) {
      const { facing = 1, hoodAngle = 'side', sWidth = 1 } = opts;
      // Draws detailed torso in local char coords (neck=shY, hip=hipY)
      const dk = PAL.hoodieDark, up = PAL.hoodie, hi = PAL.hoodieHi, deep = PAL.hoodieDeep;

      if (hoodAngle === 'front' || hoodAngle === 'back') {
        const wSh = 24 * sWidth, wHip = 22 * sWidth;
        // Main sculpted torso polygon with rounded shoulder slope
        const tg = g.createLinearGradient(-wSh, shY, wSh, hipY);
        tg.addColorStop(0, hi); tg.addColorStop(0.45, up); tg.addColorStop(1, dk);
        g.fillStyle = tg;
        g.beginPath();
        g.moveTo(-wSh, shY + 9);
        g.quadraticCurveTo(-wSh * 0.55, shY - 7, 0, shY - 7);
        g.quadraticCurveTo(wSh * 0.55, shY - 7, wSh, shY + 9);
        g.lineTo(wHip + 1, hipY + 12);
        g.quadraticCurveTo(0, hipY + 16, -wHip - 1, hipY + 12);
        g.closePath();
        g.fill();

        // Ribbed waist hem band + vertical rib ticks
        g.fillStyle = dk;
        rr(g, -wHip - 1, hipY + 4, (wHip + 1) * 2, 10, 3); g.fill();
        g.strokeStyle = deep; g.lineWidth = 1.2;
        for (let x = -wHip + 3; x <= wHip - 3; x += 4.5) {
          g.beginPath(); g.moveTo(x, hipY + 5); g.lineTo(x, hipY + 13); g.stroke();
        }

        if (hoodAngle === 'front') {
          // Kangaroo front pocket with hand openings & double stitch line
          g.fillStyle = dk;
          poly(g, [[-13, hipY - 14], [13, hipY - 14], [17, hipY + 3], [-17, hipY + 3]], dk);
          g.strokeStyle = hi; g.lineWidth = 1.3;
          g.beginPath(); g.moveTo(-13, hipY - 13); g.lineTo(13, hipY - 13); g.stroke();
          // Slanted dark pocket entry slots
          g.strokeStyle = deep; g.lineWidth = 2.4;
          g.beginPath(); g.moveTo(-13, hipY - 14); g.lineTo(-17, hipY + 3); g.stroke();
          g.beginPath(); g.moveTo(13, hipY - 14); g.lineTo(17, hipY + 3); g.stroke();

          // Shoulder yoke seam + draped collar hood
          g.fillStyle = dk;
          g.beginPath(); g.ellipse(0, shY - 4, 21, 9, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = hi; g.lineWidth = 1.8;
          g.beginPath(); g.ellipse(0, shY - 4, 19, 7, 0, 0.15, Math.PI - 0.15); g.stroke();

          // Twin cream drawstrings + gold aglets
          for (const [dx, len] of [[-5, 25], [5, 23]]) {
            seg(g, [[dx, shY + 1], [dx * 1.1, shY + len]], 2.3, PAL.cream);
            circle(g, dx * 1.1, shY + len, 1.5, PAL.goldBright);
          }
          // Signature left-chest gold (T) badge
          drawBadgeTO(g, 11, shY + 20, 6.2, 1);
        } else {
          // BACK VIEW: Full resting hood draped cleanly down upper back!
          g.fillStyle = dk;
          g.beginPath();
          g.moveTo(-19, shY - 6);
          g.quadraticCurveTo(0, shY - 14, 19, shY - 6);
          g.quadraticCurveTo(21, shY + 18, 0, shY + 26);
          g.quadraticCurveTo(-21, shY + 18, -19, shY - 6);
          g.closePath();
          g.fill();
          // Inner hood shadow crease & center seam
          g.fillStyle = deep;
          g.beginPath(); g.ellipse(0, shY - 3, 12, 6.5, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = hi; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(0, shY + 3); g.lineTo(0, shY + 25); g.stroke();
          g.beginPath(); g.moveTo(-18, shY + 10); g.quadraticCurveTo(0, shY + 27, 18, shY + 10); g.stroke();
          // Horizontal upper back shoulder seam
          g.strokeStyle = dk; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(-21, shY + 28); g.lineTo(21, shY + 28); g.stroke();
        }
      } else {
        // 3/4 OR SIDE PROFILE (faces +x)
        const isSide = hoodAngle === 'side';
        const wB = isSide ? -14 : -17, wF = isSide ? 14 : 17;
        const tg = g.createLinearGradient(wB, shY, wF, hipY);
        tg.addColorStop(0, dk); tg.addColorStop(0.55, up); tg.addColorStop(1, hi);
        g.fillStyle = tg;
        g.beginPath();
        g.moveTo(wB, shY + 8);
        g.quadraticCurveTo(0, shY - 7, wF, shY + 8);
        g.lineTo(wF + 1, hipY + 11);
        g.quadraticCurveTo(0, hipY + 15, wB - 1, hipY + 11);
        g.closePath();
        g.fill();

        // Ribbed hem band + rib lines
        g.fillStyle = dk; rr(g, wB - 1, hipY + 4, (wF - wB) + 2, 9, 2.5); g.fill();
        g.strokeStyle = deep; g.lineWidth = 1.2;
        for (let x = wB + 2; x <= wF - 2; x += 4.5) {
          g.beginPath(); g.moveTo(x, hipY + 5); g.lineTo(x, hipY + 12); g.stroke();
        }

        // Kangaroo pocket (foreshortened cleanly toward front chest)
        const px0 = isSide ? 1 : -2, px1 = wF + 0.5;
        poly(g, [[px0, hipY - 13], [px1 - 2, hipY - 13], [px1, hipY + 3], [px0 - 2, hipY + 3]], dk);
        g.strokeStyle = hi; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(px0, hipY - 12.5); g.lineTo(px1 - 2, hipY - 12.5); g.stroke();
        g.strokeStyle = deep; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(px0, hipY - 13); g.lineTo(px0 - 2, hipY + 3); g.stroke();

        // Draped folded collar around neck
        g.fillStyle = dk;
        g.beginPath(); g.ellipse(-1, shY - 3, 15.5, 7, 0.1, 0, Math.PI * 2); g.fill();
        g.strokeStyle = hi; g.lineWidth = 1.5;
        g.beginPath(); g.ellipse(0, shY - 3, 14, 5.5, 0.1, 0.2, Math.PI - 0.1); g.stroke();

        // Twin cream drawstrings + gold aglets
        const sx1 = isSide ? 8 : 5, sx2 = isSide ? 12 : 10.5;
        seg(g, [[sx1, shY + 1], [sx1 + 1.2, shY + 23]], 2.1, PAL.cream);
        circle(g, sx1 + 1.2, shY + 23, 1.4, PAL.goldBright);
        seg(g, [[sx2, shY + 1], [sx2 + 1.0, shY + 21]], 2.1, PAL.cream);
        circle(g, sx2 + 1.0, shY + 21, 1.4, PAL.goldBright);

        // Signature chest (T) badge
        drawBadgeTO(g, isSide ? 8.5 : 10, shY + 18, 5.2, isSide ? 0.62 : 0.84);
      }
    }

    function drawProFullMC(g, cx, cy, scale, view = '3q') {
      // view: 'front' | '3q' | 'side' | 'back' | 'run'
      g.save();
      g.translate(cx, cy);
      g.scale(scale, scale);

      // Ground contact shadow
      g.fillStyle = 'rgba(0,0,0,0.42)';
      g.beginPath(); g.ellipse(0, 3, view === 'run' ? 46 : 36, 7, 0, 0, Math.PI * 2); g.fill();

      // Local joint presets per angle
      let head = [3, -208], sh = [0, -174], hip = [0, -100];
      let eF = [18, -138], hF = [24, -104], eB = [-16, -138], hB = [-20, -104];
      let kF = [8, -50], fF = [8, 0], kB = [-8, -50], fB = [-10, 0];
      let hoodAngle = view === 'run' ? '3q' : view;

      if (view === 'front') {
        head = [0, -208]; sh = [0, -174]; hip = [0, -100];
        eF = [26, -136]; hF = [27, -100];
        eB = [-26, -136]; hB = [-27, -100];
        kF = [12, -50]; fF = [13, 0];
        kB = [-12, -50]; fB = [-13, 0];
      } else if (view === 'back') {
        head = [0, -208]; sh = [0, -174]; hip = [0, -100];
        eF = [26, -136]; hF = [27, -100];
        eB = [-26, -136]; hB = [-27, -100];
        kF = [12, -50]; fF = [13, 0];
        kB = [-12, -50]; fB = [-13, 0];
      } else if (view === '3q') {
        // Confident thinking / relaxed 3/4 stance
        head = [4, -208];
        eF = [22, -138]; hF = [14, -184]; // hand up casually near chin!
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

      // Helper draws entire figure either as rim silhouette or detailed main pass
      function renderPass(pass, grow = 0, silCol = '#fff') {
        const sil = pass === 'sil';
        const ink = sil ? silCol : PAL.ink;
        const far = sil ? silCol : PAL.inkFar;
        const slvF = sil ? silCol : PAL.hoodie;
        const slvB = sil ? silCol : PAL.hoodieDark;

        // 1. Far Leg + Far Sneaker (front/back start legs slightly apart below hem cleanly)
        const hipB = (view === 'front' || view === 'back') ? [-9, hip[1] + 8] : hip;
        seg(g, [hipB, kB, fB], 11 + grow, far);
        if (!sil) {
          drawSneaker(g, fB[0], fB[1], 0.96, {
            angle: view === 'front' ? 'front' : view === 'back' ? 'back' : 'side',
            far: true,
            tilt: view === 'run' ? 0.55 : 0
          });
        }

        // 2. Far Arm + Sleeve + Ribbed Cuff
        const shB = (view === 'front' || view === 'back') ? [-20, sh[1] + 5] : sh;
        seg(g, [shB, eB, hB], 10.5 + grow, far);
        const bw = [lerp(eB[0], hB[0], 0.72), lerp(eB[1], hB[1], 0.72)];
        seg(g, [shB, eB, bw], 16 + grow, slvB);
        if (!sil) seg(g, [[lerp(eB[0], hB[0], 0.62), lerp(eB[1], hB[1], 0.62)], bw], 17, PAL.hoodieDeep);

        // 3. Collapsed Hanging Hood BEHIND neck (visible on 3/4, Side, Run — Back renders full hood on torso)
        if (view !== 'back' && view !== 'front') {
          g.fillStyle = sil ? silCol : PAL.hoodieDark;
          g.beginPath();
          g.ellipse(sh[0] - 13, sh[1] - 3, 18 + grow, 12 + grow, -0.48, 0, Math.PI * 2);
          g.fill();
          if (!sil) {
            g.fillStyle = PAL.hoodieDeep;
            g.beginPath(); g.ellipse(sh[0] - 11, sh[1] - 5, 11, 6.5, -0.45, 0, Math.PI * 2); g.fill();
            g.strokeStyle = PAL.hoodieHi; g.lineWidth = 1.6;
            g.beginPath(); g.ellipse(sh[0] - 13, sh[1] - 3, 17, 11, -0.48, Math.PI * 0.75, Math.PI * 1.75); g.stroke();
          }
        }

        // 4. Near Leg + Near Sneaker (rendered BEFORE front/back torso so ribbed hem cleanly sits in front of hip!)
        const hipF = (view === 'front' || view === 'back') ? [9, hip[1] + 8] : hip;
        if (view === 'front' || view === 'back') {
          seg(g, [hipF, kF, fF], 11.5 + grow, ink);
          if (!sil) {
            drawSneaker(g, fF[0], fF[1], 1.0, { angle: view, far: false });
          }
        }

        // 5. Torso / Hoodie
        if (sil) {
          seg(g, [sh, hip], 22 + grow, silCol);
        } else {
          drawHoodieTorso(g, hip[1], sh[1], view, { hoodAngle });
        }

        // Near leg for side / 3q / run (in front of hip crease cleanly)
        if (view !== 'front' && view !== 'back') {
          seg(g, [hipF, kF, fF], 12 + grow, ink);
          if (!sil) {
            drawSneaker(g, fF[0], fF[1], 1.0, {
              angle: 'side',
              far: false,
              tilt: view === 'run' ? -0.35 : 0
            });
          } else {
            // Subtle upper-sneaker silhouette rim only (keeps bottom sole flat on ground!)
            seg(g, [[fF[0] - 8, fF[1] - 12], [fF[0] + 15, fF[1] - 10]], 8 + grow, silCol);
          }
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
          const eyeXs = isSidePos(view) ? [fx + 4] : [fx - 8.5, fx + 9.0];
          for (const ex of eyeXs) circle(g, ex, fy - 2, 3.6, PAL.cream);
          // Raised clever brow + smirk (except neutral side)
          if (view === '3q') {
            g.strokeStyle = PAL.cream; g.lineWidth = 2.6; g.lineCap = 'round';
            // Slanted brow left, arched right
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

      function isSidePos(v) { return v === 'side'; }

      // Dual Rim Passes (Cyan Left, Amber Right)
      g.save(); g.translate(-2.4, -1.2); renderPass('sil', 1.2, PAL.rimL); g.restore();
      g.save(); g.translate(2.4, -1.2);  renderPass('sil', 1.2, PAL.rimR); g.restore();
      // Main Ink + Detailed Apparel Pass
      renderPass('main', 0);

      g.restore();
    }

    // =========================================================================
    // PART 2: RENDER MC TURNAROUND SHEET (2400 x 1280)
    // =========================================================================
    function drawMCSheet() {
      const c = document.getElementById('mc_sheet');
      const g = c.getContext('2d');
      const W = 2400, H = 1280;

      // Deep Studio Blueprint Dark Backdrop
      const bg = g.createRadialGradient(W * 0.45, H * 0.5, 80, W * 0.5, H * 0.5, 1400);
      bg.addColorStop(0, '#0f1833');
      bg.addColorStop(0.55, '#080d1e');
      bg.addColorStop(1, '#04060f');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Subtle pro animation grid + floor guides
      g.strokeStyle = 'rgba(103, 232, 249, 0.05)';
      g.lineWidth = 1;
      for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = 0; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

      // Pro horizontal baseline alignment ticks (head / shoulder / hip / feet)
      const baseY = 920;
      for (const [ry, label] of [[baseY - 235 * 2.05, 'HEAD LINE'], [baseY - 174 * 2.05, 'SHOULDER / HOOD'], [baseY - 100 * 2.05, 'POCKET / HEM'], [baseY, 'GROUND / SNEAKERS']]) {
        g.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        g.setLineDash([8, 8]);
        g.beginPath(); g.moveTo(90, ry); g.lineTo(1750, ry); g.stroke();
        g.setLineDash([]);
        g.fillStyle = 'rgba(148, 163, 184, 0.45)';
        g.font = '700 13px "Nunito", sans-serif';
        g.fillText(label, 96, ry - 8);
      }

      // Sheet Header
      g.fillStyle = '#ffffff';
      g.font = '900 48px "Nunito", sans-serif';
      g.fillText('TENSOR OUTPLAY  —  MC CHARACTER DESIGN SHEET', 90, 86);
      g.fillStyle = '#94a3b8';
      g.font = '700 20px "Nunito", sans-serif';
      g.fillText('SIGNATURE ROYAL BLUE HOODIE  ·  HANGING NECK HOOD  ·  CREAM DRAWSTRINGS  ·  KANGAROO POCKET  ·  (T) CHEST EMBLEM  ·  MATCHING SNEAKERS', 92, 126);

      // 5 Full Angles
      const views = [
        { x: 260,  v: 'front', lbl: 'FRONT VIEW', desc: 'Hood collar · Twin strings · Pocket' },
        { x: 590,  v: '3q',    lbl: '3/4 SIGNATURE', desc: 'Thinking pose · Hanging hood' },
        { x: 920,  v: 'side',  lbl: 'SIDE PROFILE', desc: 'Back hood drape · Sneaker profile' },
        { x: 1245, v: 'back',  lbl: 'BACK VIEW', desc: 'Full draped hood · Heel pull-tabs' },
        { x: 1585, v: 'run',   lbl: 'DYNAMIC RUN', desc: 'Full motion · Zero rig break' },
      ];

      for (const item of views) {
        drawProFullMC(g, item.x, baseY, 2.05, item.v);
        g.textAlign = 'center';
        g.fillStyle = '#ffd066';
        g.font = '900 22px "Nunito", sans-serif';
        g.fillText(item.lbl, item.x, baseY + 62);
        g.fillStyle = '#94a3b8';
        g.font = '700 15px "Nunito", sans-serif';
        g.fillText(item.desc, item.x, baseY + 90);
      }
      g.textAlign = 'left';

      // Right Side Detail Panels: (1) Hero Bust + Hood Micro-Detail & (2) Zoomed Matching Sneaker Spec
      const px = 1810;
      rr(g, px, 180, 510, 440, 22);
      g.fillStyle = 'rgba(13, 21, 44, 0.85)'; g.fill();
      g.strokeStyle = 'rgba(103, 232, 249, 0.28)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#67e8f9'; g.font = '900 18px "Nunito", sans-serif';
      g.fillText('HOODIE MICRO-DETAIL ZOOM', px + 28, 220);

      // Draw zoomed hoodie bust preview cleanly above text bullets inside top-right card
      g.save();
      g.beginPath(); rr(g, px + 8, 232, 494, 305, 16); g.clip();
      g.translate(px + 255, 625);
      g.scale(2.85, 2.85);
      drawHoodieTorso(g, -48, -124, 'front', { hoodAngle: 'front', sWidth: 1.05 });
      g.restore();

      // Callout annotations on top-right card
      g.fillStyle = '#e2e8f0'; g.font = '700 14px "Nunito", sans-serif';
      g.fillText('· Folded resting collar (hood down)', px + 28, 560);
      g.fillText('· Twin cream cords + gold aglets + (T) badge', px + 28, 582);
      g.fillText('· Kangaroo pocket seams + ribbed waist hem', px + 28, 604);

      // Bottom-Right Panel: Zoomed Custom Sneaker Callout
      rr(g, px, 650, 510, 460, 22);
      g.fillStyle = 'rgba(13, 21, 44, 0.85)'; g.fill();
      g.strokeStyle = 'rgba(255, 190, 11, 0.35)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ffd066'; g.font = '900 18px "Nunito", sans-serif';
      g.fillText('SIGNATURE SNEAKER CALLOUT (3X)', px + 28, 692);

      // Draw large 3/4 / Side Sneaker + Front/Back Swatches
      drawSneaker(g, px + 205, 890, 6.8, { angle: 'side', dir: 1, far: false });
      drawSneaker(g, px + 390, 1020, 3.2, { angle: 'front', dir: 1, far: false });
      drawSneaker(g, px + 140, 1020, 3.2, { angle: 'back', dir: 1, far: false });

      // Color Swatch Pills at bottom
      const swatches = [
        [PAL.hoodie, '#1E56A0 HOODIE/UPPER'],
        [PAL.hoodieDark, '#123666 FOLDS/CUFFS'],
        [PAL.cream, '#F4EFE6 SOLES/STRINGS'],
        [PAL.gold, '#F5BE4F (T) / TABS'],
      ];
      let sx = 90;
      for (const [col, name] of swatches) {
        rr(g, sx, 1150, 320, 56, 14);
        g.fillStyle = 'rgba(15, 24, 50, 0.9)'; g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1.5; g.stroke();
        circle(g, sx + 32, 1178, 16, col);
        g.fillStyle = '#e2e8f0'; g.font = '800 15px "Nunito", sans-serif';
        g.fillText(name, sx + 60, 1183);
        sx += 345;
      }
    }

    // =========================================================================
    // PART 3: MINIMALIST PREMIUM YOUTUBE BANNER (2560 x 1440, 1546 x 423 safe)
    // Zero AI collage clutter! Matches approved Logo + minimal luxury aesthetic
    // =========================================================================
    function drawMinimalBanner(c, showGuides = false) {
      const g = c.getContext('2d');
      const W = 2560, H = 1440;

      // 1. Clean Midnight Studio Radial Backdrop
      const bg = g.createRadialGradient(W * 0.48, H * 0.5, 90, W * 0.5, H * 0.5, 1380);
      bg.addColorStop(0, '#0f1c3d');
      bg.addColorStop(0.45, '#070c1b');
      bg.addColorStop(1, '#03050c');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // 2. Ultra-clean Minimalist Concentric Orbital Linework (sleek architectural depth)
      g.save();
      for (const [cx, cy, r, col, lw] of [
        [775, 720, 315, 'rgba(103, 232, 249, 0.14)', 2],
        [775, 720, 495, 'rgba(255, 190, 11, 0.09)', 1.5],
        [240, 720, 560, 'rgba(255, 190, 11, 0.08)', 2],
        [2320, 720, 560, 'rgba(103, 232, 249, 0.08)', 2],
      ]) {
        g.strokeStyle = col; g.lineWidth = lw;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
      }
      g.restore();

      // Subtle atmospheric soft glow behind the MC anchor
      const aura = g.createRadialGradient(775, 720, 30, 775, 720, 290);
      aura.addColorStop(0, 'rgba(30, 86, 160, 0.34)');
      aura.addColorStop(0.6, 'rgba(103, 232, 249, 0.08)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = aura; g.fillRect(460, 420, 620, 620);

      // 3. MC Bust Rendered on Offscreen Canvas with True Destination-In Bottom Fade (zero shadow box!)
      const mcTmp = document.createElement('canvas');
      mcTmp.width = 520; mcTmp.height = 500;
      const mg = mcTmp.getContext('2d');
      const mx = 260, my = 185, mr = 104;

      const rimGrad = mg.createLinearGradient(mx - 140, my, mx + 140, my);
      rimGrad.addColorStop(0, '#67e8f9');
      rimGrad.addColorStop(0.5, '#ffe082');
      rimGrad.addColorStop(1, '#ffaa00');

      const shG = mg.createLinearGradient(mx - 165, my + 80, mx + 165, my + 245);
      shG.addColorStop(0, '#123a70');
      shG.addColorStop(0.5, '#1e56a0');
      shG.addColorStop(1, '#102b54');

      mg.strokeStyle = rimGrad; mg.lineWidth = 7;
      mg.beginPath(); mg.ellipse(mx, my + 245, 162, 136, 0, Math.PI * 1.04, Math.PI * 1.96); mg.stroke();
      mg.fillStyle = shG;
      mg.beginPath(); mg.ellipse(mx, my + 245, 160, 134, 0, Math.PI, Math.PI * 2); mg.fill();

      // Folded resting hood collar around shoulders
      mg.fillStyle = '#113363';
      mg.beginPath(); mg.ellipse(mx, my + 102, 108, 34, 0, 0, Math.PI * 2); mg.fill();
      mg.strokeStyle = '#3d7fd9'; mg.lineWidth = 3.5;
      mg.beginPath(); mg.ellipse(mx, my + 102, 102, 28, 0, 0.15, Math.PI - 0.15); mg.stroke();

      // Twin cream drawstrings + gold aglets
      for (const sx of [-19, 19]) {
        seg(mg, [[mx + sx, my + 114], [mx + sx * 1.06, my + 198]], 6.5, PAL.cream);
        circle(mg, mx + sx * 1.06, my + 198, 4.2, PAL.goldBright);
      }
      // Crisp gold (T) chest emblem
      drawBadgeTO(mg, mx + 64, my + 168, 17, 1);

      // Seamless dual-rim circular head
      mg.save();
      mg.shadowColor = 'rgba(255, 170, 0, 0.35)'; mg.shadowBlur = 18;
      mg.strokeStyle = rimGrad; mg.lineWidth = 7;
      mg.beginPath(); mg.arc(mx, my, mr + 2, 0, Math.PI * 2); mg.stroke();
      mg.restore();

      const hg = mg.createRadialGradient(mx - 28, my - 30, 8, mx, my, mr);
      hg.addColorStop(0, '#181a26'); hg.addColorStop(0.6, '#0b0d15'); hg.addColorStop(1, '#05060b');
      mg.fillStyle = hg;
      mg.beginPath(); mg.arc(mx, my, mr, 0, Math.PI * 2); mg.fill();

      // Expressive "What If?" raised eyebrow + subtle smirk
      circle(mg, mx - 33, my - 6, 15.5, PAL.cream);
      circle(mg, mx + 33, my - 6, 17.5, PAL.cream);
      circle(mg, mx - 30, my - 6, 6.2, '#07080d');
      circle(mg, mx + 35, my - 6, 6.8, '#07080d');
      mg.strokeStyle = PAL.cream; mg.lineWidth = 7.5; mg.lineCap = 'round';
      mg.beginPath(); mg.moveTo(mx - 54, my - 33); mg.lineTo(mx - 16, my - 26); mg.stroke();
      mg.beginPath(); mg.arc(mx + 33, my - 25, 22, Math.PI * 1.15, Math.PI * 1.85); mg.stroke();
      mg.lineWidth = 6.5;
      mg.beginPath(); mg.moveTo(mx - 20, my + 38); mg.quadraticCurveTo(mx + 6, my + 48, mx + 30, my + 30); mg.stroke();

      // Clean Thinking Arm + Ribbed Blue Cuff + Crisp Cyan-Rimmed Hand near Chin (away from drawstrings!)
      seg(mg, [[mx - 88, my + 235], [mx - 108, my + 165], [mx - 58, my + 110]], 26, '#1a4f94');
      seg(mg, [[mx - 74, my + 132], [mx - 58, my + 110]], 28, '#103263'); // ribbed cuff
      // Soft cyan rim edge on hand so black hand never melts silently into chin
      circle(mg, mx - 50, my + 102, 19.5, '#67e8f9');
      seg(mg, [[mx - 48, my + 102], [mx - 20, my + 86]], 13, '#67e8f9');
      circle(mg, mx - 48, my + 103, 17, '#08090f');
      seg(mg, [[mx - 46, my + 103], [mx - 20, my + 88]], 10, '#08090f');

      // Seamless transparent vertical mask so shoulders melt naturally before Desktop/Mobile edge
      mg.globalCompositeOperation = 'destination-in';
      const mf = mg.createLinearGradient(0, 385, 0, 442);
      mf.addColorStop(0, 'rgba(0,0,0,1)');
      mf.addColorStop(1, 'rgba(0,0,0,0)');
      mg.fillStyle = mf;
      mg.fillRect(0, 0, mcTmp.width, mcTmp.height);

      g.drawImage(mcTmp, 775 - mx, 690 - my);

      // 4. Minimalist Luxury Editorial Typography inside Safe Zone (X = 1040..1970, Y = 540..900)
      const tx = 1480;
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';

      // Clean single-row or sleek stacked minimalist lockup
      g.font = '900 112px "Nunito", sans-serif';
      g.fillStyle = '#ffffff';
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
      g.fillText('TENSOR', tx, 616);

      const tg = g.createLinearGradient(tx - 240, 680, tx + 240, 770);
      tg.addColorStop(0, '#ffe38e');
      tg.addColorStop(0.5, '#f5be4f');
      tg.addColorStop(1, '#e69d24');
      g.fillStyle = tg;
      g.fillText('OUTPLAY', tx, 728);

      // Minimalist tracked tagline with thin warm-gold hairlines
      g.shadowBlur = 0; g.shadowOffsetY = 0;
      g.strokeStyle = 'rgba(245, 190, 79, 0.55)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(tx - 300, 835); g.lineTo(tx - 155, 835); g.stroke();
      g.beginPath(); g.moveTo(tx + 155, 835); g.lineTo(tx + 300, 835); g.stroke();

      g.font = '900 36px "Nunito", sans-serif';
      g.fillStyle = '#ffd97d';
      g.fillText('W H A T   I F ?', tx, 837);
      g.restore();

      // Subtle outer TV vignette
      const vig = g.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.58)');
      g.fillStyle = vig; g.fillRect(0, 0, W, H);

      if (showGuides) {
        g.save();
        g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.setLineDash([16, 10]);
        g.strokeRect(2, 508, W - 4, 423);
        g.strokeStyle = '#ffd026'; g.lineWidth = 5; g.setLineDash([]);
        g.strokeRect(507, 508, 1546, 423);
        g.font = '700 24px "Nunito", sans-serif';
        g.fillStyle = '#ffd026'; g.fillText('MOBILE / ALL-DEVICE SAFE ZONE (1546 x 423)', 524, 488);
        g.fillStyle = '#38bdf8'; g.fillText('DESKTOP FULL WIDTH (2560 x 423)', 30, 488);
        g.restore();
      }
    }

    window.renderAll = async () => {
      await loadFonts();
      drawMinimalBanner(document.getElementById('banner_min'), false);
      drawMinimalBanner(document.getElementById('banner_guide'), true);
      drawMCSheet();
      window.MINIMAL_READY = true;
    };
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/render_mc_and_minimal_banner.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(HTML);
  }
  const p = path.join(ROOT, urlPath);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 2600, height: 1500 } });
await page.goto(`http://localhost:${server.address().port}/render_mc_and_minimal_banner.html`);
await page.evaluate(() => window.renderAll());
await page.waitForFunction('window.MINIMAL_READY', null, { timeout: 20000 });

fs.mkdirSync(OUT_DIR, { recursive: true });
const staleRig = path.join(OUT_DIR, 'MC_Hoodie_Rig_Preview.png');
if (fs.existsSync(staleRig)) fs.unlinkSync(staleRig);

const pMin = path.join(OUT_DIR, 'Banner_Tensor_Outplay_16x9.png');
const pGuide = path.join(OUT_DIR, 'Banner_SafeZone_Preview.png');
const pMC = path.join(OUT_DIR, 'MC_Turnaround_Preview.png');

fs.writeFileSync(pMin, await (await page.$('#banner_min')).screenshot({ type: 'png' }));
fs.writeFileSync(pGuide, await (await page.$('#banner_guide')).screenshot({ type: 'png' }));
fs.writeFileSync(pMC, await (await page.$('#mc_sheet')).screenshot({ type: 'png' }));

console.log('SAVED:', pMin);
console.log('SAVED:', pGuide);
console.log('SAVED:', pMC);

await browser.close();
server.close();
