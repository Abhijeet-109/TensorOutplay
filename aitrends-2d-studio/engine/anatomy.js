// engine/anatomy.js — 8-Head Classical Athletic Human Anatomy Atlas (Canvas 2D)
// Separately renderable layers: 'veins', 'bones', 'skin', 'muscle', 'arteries', 'joints', 'organs', 'xray'
// Classical 8-head proportions (crown -410 -> pubic symphysis 0 -> soles +410; fingertips +118 mid-thigh!).
import { lerp, clamp, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, rng, FONTS } from './core.js';

// Shared 8-Head Classical Athletic Figure Contour (balanced chest, proportional hands at mid-thigh, full 50% athletic legs, ears + jaw!)
function traceHumanContour(g) {
  g.beginPath();
  // Cranium + Ears + Cheekbone + Defined Jawline -> Athletic Neck
  g.moveTo(0, -410);
  g.bezierCurveTo(30, -410, 38, -386, 36, -360);
  // Right Ear silhouette
  g.quadraticCurveTo(43, -360, 42, -345);
  g.quadraticCurveTo(40, -334, 34, -335);
  g.lineTo(31, -324);
  g.quadraticCurveTo(22, -304, 15, -301);
  g.lineTo(18, -276);
  // Proportional Trapezius -> Sculpted Deltoid -> Muscular Bicep/Tricep -> Bulged Forearm Brachioradialis -> 5-Finger Hand (+118 mid-thigh!)
  g.quadraticCurveTo(58, -264, 102, -246);
  g.bezierCurveTo(132, -234, 138, -196, 128, -162);
  g.bezierCurveTo(137, -134, 136, -104, 132, -88);
  g.bezierCurveTo(148, -52, 152, -12, 140, 24);
  // Splayed muscular 5-finger hand (mid-thigh)
  g.lineTo(154, 50);
  g.quadraticCurveTo(159, 64, 151, 67);
  g.lineTo(144, 56);
  g.lineTo(148, 102);
  g.quadraticCurveTo(147, 116, 140, 118);
  g.lineTo(136, 82);
  g.lineTo(134, 122);
  g.quadraticCurveTo(127, 124, 125, 84);
  g.lineTo(121, 114);
  g.quadraticCurveTo(116, 114, 117, 72);
  g.lineTo(118, 24);
  // Inner Forearm/Bicep muscular contour -> Armpit -> Athletic V-Taper Waist -> Muscular Quads & Calves (0..+410)
  g.bezierCurveTo(110, -28, 108, -72, 106, -90);
  g.bezierCurveTo(100, -134, 96, -158, 92, -172);
  g.bezierCurveTo(86, -138, 72, -104, 62, -62);
  g.quadraticCurveTo(74, -16, 80, 36);
  g.bezierCurveTo(86, 96, 78, 154, 61, 206);   // Muscular Outer Quad -> Knee
  g.bezierCurveTo(69, 250, 66, 298, 47, 368);   // Muscular Calf -> Ankle
  g.quadraticCurveTo(54, 396, 58, 407);
  g.quadraticCurveTo(38, 412, 22, 406);
  g.lineTo(24, 370);
  g.bezierCurveTo(15, 306, 14, 254, 20, 210);
  g.bezierCurveTo(15, 144, 13, 76, 11, 14);
  g.quadraticCurveTo(0, 2, -11, 14);
  g.bezierCurveTo(-13, 76, -15, 144, -20, 210);
  g.bezierCurveTo(-14, 254, -15, 306, -24, 370);
  g.lineTo(-22, 406);
  g.quadraticCurveTo(-38, 412, -58, 407);
  g.quadraticCurveTo(-54, 396, -47, 368);
  g.bezierCurveTo(-66, 298, -69, 250, -61, 206);
  g.bezierCurveTo(-78, 154, -86, 96, -80, 36);
  g.bezierCurveTo(-74, -16, -62, -62, -68, -104);
  g.quadraticCurveTo(-82, -142, -92, -172);
  g.bezierCurveTo(-96, -158, -100, -134, -106, -90);
  g.bezierCurveTo(-108, -72, -110, -28, -118, 24);
  g.lineTo(-117, 72);
  g.quadraticCurveTo(-116, 114, -121, 114);
  g.lineTo(-125, 84);
  g.quadraticCurveTo(-127, 124, -134, 122);
  g.lineTo(-136, 82);
  g.lineTo(-140, 118);
  g.quadraticCurveTo(-147, 116, -148, 102);
  g.lineTo(-144, 56);
  g.lineTo(-151, 67);
  g.quadraticCurveTo(-159, 64, -154, 50);
  g.lineTo(-140, 24);
  g.bezierCurveTo(-152, -12, -148, -52, -132, -88);
  g.bezierCurveTo(-136, -104, -137, -134, -128, -162);
  g.bezierCurveTo(-138, -196, -132, -234, -102, -246);
  g.quadraticCurveTo(-58, -264, -18, -276);
  g.lineTo(-15, -301);
  g.quadraticCurveTo(-22, -304, -31, -324);
  g.lineTo(-34, -335);
  g.quadraticCurveTo(-40, -334, -42, -345);
  g.quadraticCurveTo(-43, -360, -36, -360);
  g.bezierCurveTo(-38, -386, -30, -410, 0, -410);
  g.closePath();
}

function drawQuadCurve(g, pts, w, col, a = 1) {
  g.save();
  g.strokeStyle = alpha(col, a); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) * 0.5, (pts[i][1] + pts[i + 1][1]) * 0.5);
  }
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  g.stroke();
  g.restore();
}

function drawMicroArbor(g, x0, y0, angle, len, width, depth, col, hiCol, rand) {
  if (depth <= 0 || len < 4) return;
  const bend = (rand() - 0.5) * 0.36;
  const cx = x0 + Math.cos(angle + bend * 0.6) * (len * 0.55);
  const cy = y0 + Math.sin(angle + bend * 0.6) * (len * 0.55);
  const x1 = x0 + Math.cos(angle + bend) * len;
  const y1 = y0 + Math.sin(angle + bend) * len;
  g.strokeStyle = depth <= 2 ? alpha(hiCol, 0.42 + depth * 0.14) : alpha(col, 0.72 + depth * 0.06);
  g.lineWidth = Math.max(0.65, width); g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  const branches = depth >= 3 ? 2 : (rand() > 0.25 ? 2 : 1);
  for (let b = 0; b < branches; b++) {
    const spread = (b === 0 ? -1 : 1) * (0.34 + rand() * 0.42) + (rand() - 0.5) * 0.16;
    drawMicroArbor(g, x1, y1, angle + spread, len * (0.66 + rand() * 0.16), width * 0.62, depth - 1, col, hiCol, rand);
  }
}

/** Layer C: 8-Head Athletic Integumentary Skin w/ Real Facial Features & 3D Muscular Reliefs */
export function drawAnatomySkinLayer(g, o = {}) {
  const { tone = '#3a4f72', hi = '#bae6fd', line = '#94a3b8', fillAlpha = 0.52, detail = true } = o;
  g.save();
  traceHumanContour(g);
  g.fillStyle = linGrad(g, -110, -400, 120, 400, [
    alpha(mix(tone, hi, 0.28), fillAlpha),
    alpha(tone, fillAlpha * 0.94),
    alpha(shade(tone, -0.45), fillAlpha),
  ]);
  g.fill();

  if (detail) {
    g.save();
    traceHumanContour(g); g.clip();

    // 3D Sculpted Surface Speculars (cheekbones, pectorals, deltoids, abs, quads)
    for (const d of [-1, 1]) {
      g.fillStyle = radGrad(g, d * 18, -342, 2, 24, ['rgba(186,230,253,0.18)', 'rgba(186,230,253,0)']);
      g.fillRect(d > 0 ? 0 : -45, -370, 45, 55);
      g.fillStyle = radGrad(g, d * 40, -212, 4, 46, ['rgba(186,230,253,0.18)', 'rgba(186,230,253,0)']);
      g.fillRect(d > 0 ? 0 : -92, -255, 92, 85);
      g.fillStyle = radGrad(g, d * 106, -210, 4, 36, ['rgba(186,230,253,0.16)', 'rgba(186,230,253,0)']);
      g.fillRect(d > 0 ? 72 : -140, -245, 68, 85);
      g.fillStyle = radGrad(g, d * 46, 98, 6, 72, ['rgba(186,230,253,0.15)', 'rgba(186,230,253,0)']);
      g.fillRect(d > 0 ? 8 : -92, 15, 84, 175);
    }

    const sl = alpha(line, 0.56), sh = alpha('#050811', 0.48);

    // Real Detailed Facial Structure: Brow Ridge, Eye Sockets + Iris, Nasal Bridge + Nostrils, Lips, Cheekbones, Jawline
    for (const d of [-1, 1]) {
      drawQuadCurve(g, [[d * 4, -365], [d * 14, -369], [d * 24, -364]], 1.9, sl); // sculpted eyebrow
      g.fillStyle = sh;
      g.beginPath(); g.ellipse(d * 13, -356, 7.5, 4.2, 0, 0, Math.PI * 2); g.fill(); // orbital socket shadow
      circle(g, d * 13, -356, 2.2, alpha(hi, 0.65)); // eye cornea glint
      drawQuadCurve(g, [[d * 27, -345], [d * 21, -330], [d * 12, -312]], 1.4, sh); // cheekbone hollow
      drawQuadCurve(g, [[d * 28, -326], [d * 20, -309], [d * 5, -304]], 1.5, sl); // defined jawline edge
    }
    // 3D Nose Bridge, Tip & Nostrils
    drawQuadCurve(g, [[-3, -362], [-3, -340], [-6, -335], [0, -333], [6, -335], [3, -340]], 1.6, sl);
    circle(g, -4.5, -335, 1.3, sh); circle(g, 4.5, -335, 1.3, sh);
    // Philtrum + Sculpted Upper & Lower Lips + Chin Cleft
    drawQuadCurve(g, [[-10, -323], [-3, -325], [0, -323], [3, -325], [10, -323]], 1.5, sl);
    drawQuadCurve(g, [[-8, -320], [0, -317], [8, -320]], 1.4, sh);
    seg(g, [[-4, -308], [4, -308]], 1.2, sl);

    // Sternocleidomastoid Neck V + Suprasternal Notch + Clavicles
    seg(g, [[-15, -300], [-3, -262], [3, -262], [15, -300]], 1.8, sl);
    g.strokeStyle = sl; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -258, 6, 0.2, Math.PI - 0.2); g.stroke();

    // Proportional Chest, Midline Linea Alba, 6-Pack Abs (-182..-96), Adonis V (-74..-22)
    seg(g, [[0, -248], [0, -40]], 1.6, sl);
    circle(g, 0, -96, 2.4, sl);
    for (let ab = 0; ab < 3; ab++) {
      const ay = -168 + ab * 26;
      drawQuadCurve(g, [[-21, ay + 4], [-10, ay], [0, ay + 4], [10, ay], [21, ay + 4]], 1.3, sh);
    }
    for (const d of [-1, 1]) {
      drawQuadCurve(g, [[d * 7, -256], [d * 46, -264], [d * 90, -244]], 1.8, sl); // Clavicles
      drawQuadCurve(g, [[d * 3, -186], [d * 42, -176], [d * 80, -194], [d * 92, -230]], 2, sh); // Pecs
      drawQuadCurve(g, [[d * 94, -234], [d * 118, -198], [d * 102, -162]], 1.6, sh); // Deltoid cap
      drawQuadCurve(g, [[d * 106, -158], [d * 116, -104], [d * 130, -26]], 1.4, sh); // Arm bicep/forearm line
      drawQuadCurve(g, [[d * 60, -72], [d * 38, -32], [d * 10, -8]], 1.8, sl); // Iliac V-line
      // Proportional Quads, Kneecap & Sculpted Calves
      drawQuadCurve(g, [[d * 68, 28], [d * 44, 118], [d * 26, 198]], 1.7, sh);
      drawQuadCurve(g, [[d * 70, 68], [d * 60, 152], [d * 46, 198]], 1.4, sl);
      g.strokeStyle = sl; g.lineWidth = 1.5;
      g.beginPath(); g.arc(d * 40, 212, 10, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.beginPath(); g.arc(d * 40, 218, 12, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      drawQuadCurve(g, [[d * 52, 250], [d * 44, 308], [d * 38, 362]], 1.5, sh);
    }
    g.restore();
  }

  traceHumanContour(g);
  g.strokeStyle = alpha(line, 0.9); g.lineWidth = 2.5; g.stroke();
  g.restore();
}

/** Layer B: Museum-Grade Articulated 8-Head Skeleton */
export function drawAnatomyBonesLayer(g, o = {}) {
  const { bone = '#e2e8f0', shadow = '#94a3b8', cavity = '#080d1a', ghostSkin = false } = o;
  g.save();
  if (ghostSkin) drawAnatomySkinLayer(g, { tone: '#1e293b', line: '#475569', fillAlpha: 0.12, detail: false });

  // 1. Skull (orbital sockets, zygomatic cheek arches, nasal cavity, teeth, mandible)
  g.fillStyle = linGrad(g, 0, -404, 0, -304, ['#f8fafc', bone, mix(bone, shadow, 0.35)]);
  g.strokeStyle = shadow; g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, -404);
  g.bezierCurveTo(26, -404, 33, -380, 30, -352);
  g.lineTo(28, -336); g.lineTo(22, -318);
  g.quadraticCurveTo(14, -304, 0, -302);
  g.quadraticCurveTo(-14, -304, -22, -318);
  g.lineTo(-28, -336); g.lineTo(-30, -352);
  g.bezierCurveTo(-33, -380, -26, -404, 0, -404);
  g.closePath(); g.fill(); g.stroke();
  seg(g, [[-21, -367], [0, -371], [21, -367]], 1.5, shadow);
  for (const d of [-1, 1]) {
    seg(g, [[d * 18, -350], [d * 28, -344], [d * 21, -334]], 1.6, shadow);
    g.fillStyle = cavity; g.beginPath(); g.ellipse(d * 11.5, -355, 7, 5.8, d * 0.12, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shadow; g.lineWidth = 1.2; g.stroke();
  }
  poly(g, [[0, -348], [-3.8, -335], [3.8, -335]], cavity);
  rr(g, -11, -329, 22, 9, 2.5); g.fillStyle = '#f8fafc'; g.fill();
  g.strokeStyle = shadow; g.lineWidth = 1.0; g.stroke();
  for (let tx = -7.5; tx <= 7.5; tx += 3.75) seg(g, [[tx, -329], [tx, -320]], 0.8, shadow);
  seg(g, [[-11, -324.5], [11, -324.5]], 1.0, cavity);

  // 2. Vertebral Column (C1-L5) continuous into Sacrum (top -300 -> sacrum -46..+4)
  for (let i = 0; i < 18; i++) {
    const vy = -300 + i * 14.5;
    const vw = i < 5 ? 10 : i < 12 ? 12.5 : 16;
    rr(g, -vw / 2, vy, vw, 10.5, 2.5);
    g.fillStyle = mix(bone, shadow, 0.2); g.fill();
    g.strokeStyle = shadow; g.lineWidth = 1.1; g.stroke();
    seg(g, [[0, vy + 2], [0, vy + 8]], 2, '#f8fafc');
    if (i >= 12) seg(g, [[-vw * 0.78, vy + 5], [vw * 0.78, vy + 5]], 2, mix(bone, shadow, 0.35));
  }
  poly(g, [[-16, -42], [16, -42], [10, -8], [0, 6], [-10, -8]], mix(bone, shadow, 0.14));
  g.strokeStyle = shadow; g.lineWidth = 1.4; g.stroke();

  // 3. Sternum
  poly(g, [[-10, -252], [10, -252], [7, -234], [5.5, -162], [0, -150], [-5.5, -162], [-7, -234]], bone);
  g.strokeStyle = shadow; g.lineWidth = 1.4; g.stroke();

  // 4. Symmetric Clavicles, Ribcage, Proportional Arms+5-Finger Hands (+118), Pelvis (-64..+10), Long Legs (0..+406)
  for (const d of [-1, 1]) {
    poly(g, [[d * 20, -244], [d * 84, -236], [d * 50, -172]], alpha(shadow, 0.35));
    g.strokeStyle = bone; g.lineWidth = 4.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(d * 9, -252); g.bezierCurveTo(d * 38, -262, d * 74, -246, d * 104, -236); g.stroke();

    for (let r = 0; r < 10; r++) {
      const ry = -244 + r * 12.2;
      const rw = lerp(46, 78, Math.sin((r / 9) * Math.PI * 0.82)) * (r > 7 ? 0.82 : 1);
      g.strokeStyle = r >= 7 ? alpha(bone, 0.82) : bone;
      g.lineWidth = r < 7 ? 4.0 : 3.0;
      g.beginPath();
      g.moveTo(d * 7, ry - 3);
      g.bezierCurveTo(d * rw * 0.72, ry - 10, d * rw, ry + 5, d * (rw * 0.76), ry + 15);
      if (r < 7) g.quadraticCurveTo(d * 28, ry + 17, d * 6, ry + 9);
      g.stroke();
    }

    // Humerus -> Elbow (-110) -> Radius/Ulna -> Carpals -> Splayed Metacarpals & Phalanges (+116)
    circle(g, d * 105, -228, 8.5, bone);
    seg(g, [[d * 105, -224], [d * 114, -108]], 7.5, bone);
    circle(g, d * 114, -108, 6.5, bone);
    seg(g, [[d * 110, -106], [d * 125, 22]], 4.0, bone);
    seg(g, [[d * 119, -106], [d * 132, 22]], 3.2, mix(bone, shadow, 0.25));
    poly(g, [[d * 122, 22], [d * 135, 22], [d * 141, 44], [d * 122, 46]], bone);
    seg(g, [[d * 134, 34], [d * 145, 52], [d * 147, 63]], 2.1, bone); // thumb
    [[138, 98], [134, 114], [128, 116], [120, 108]].forEach(([fx, fy]) => {
      seg(g, [[d * (fx - 2), 44], [d * fx, (44 + fy) * 0.52], [d * fx, fy]], 1.7, bone);
    });

    // Pelvis (-56 .. +8)
    g.fillStyle = bone; g.strokeStyle = shadow; g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(d * 14, -44);
    g.bezierCurveTo(d * 50, -56, d * 70, -40, d * 66, -12);
    g.quadraticCurveTo(d * 60, 10, d * 46, 16);
    g.lineTo(d * 34, 24);
    g.quadraticCurveTo(d * 14, 24, d * 5, 4);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = cavity; g.beginPath(); g.ellipse(d * 23, 10, 6.5, 8.5, d * 0.25, 0, Math.PI * 2); g.fill();

    // Long Proportional Lower Limb (Hip +4 -> Femur -> Knee +212 -> Tibia/Fibula -> Foot +406)
    circle(g, d * 46, 12, 9, '#f8fafc');
    ring(g, d * 46, 12, 10, 1.4, shadow);
    seg(g, [[d * 46, 12], [d * 58, 18]], 7, bone);
    circle(g, d * 58, 18, 6, bone);
    seg(g, [[d * 56, 20], [d * 40, 208]], 9.5, bone); // Femur
    rr(g, d > 0 ? 30 : -50, 204, 20, 13, 5); g.fillStyle = bone; g.fill();
    circle(g, d * 40, 214, 6.8, '#f8fafc');
    seg(g, [[d * 36, 220], [d * 34, 376]], 7.8, bone); // Tibia
    seg(g, [[d * 47, 222], [d * 43, 376]], 3.2, mix(bone, shadow, 0.3)); // Fibula
    poly(g, [[d * 29, 376], [d * 45, 376], [d * 49, 392], [d * 25, 392]], bone);
    for (let t = 0; t < 4; t++) seg(g, [[d * (26 + t * 6.5), 392], [d * (27 + t * 6.5), 405]], 1.9, bone);
  }
  g.restore();
}

/** Layer D: Striated 8-Head Athletic Myology */
export function drawAnatomyMuscleLayer(g, o = {}) {
  const { m1 = '#dc2626', m2 = '#991b1b', m3 = '#7f1d1d', tendon = '#e2e8f0' } = o;
  g.save();
  drawAnatomySkinLayer(g, { tone: '#3a0d12', hi: '#7f1d1d', line: '#991b1b', fillAlpha: 0.76, detail: false });

  g.save(); traceHumanContour(g); g.clip();
  for (const d of [-1, 1]) {
    seg(g, [[d * 16, -310], [d * 5, -260]], 8.5, m1);
    poly(g, [[d * 6, -280], [d * 92, -248], [d * 12, -218]], m3);
    g.fillStyle = linGrad(g, d * 80, -248, d * 122, -168, [m1, m2]);
    g.beginPath(); g.moveTo(d * 78, -248); g.bezierCurveTo(d * 122, -236, d * 125, -198, d * 112, -162); g.quadraticCurveTo(d * 84, -184, d * 78, -248); g.fill();
    g.fillStyle = linGrad(g, 0, -238, d * 90, -180, [m1, m2]);
    g.beginPath(); g.moveTo(d * 3, -240); g.quadraticCurveTo(d * 52, -246, d * 90, -216); g.quadraticCurveTo(d * 64, -168, d * 4, -176); g.closePath(); g.fill();
    for (let ab = 0; ab < 3; ab++) {
      rr(g, d > 0 ? 3 : -24, -172 + ab * 32, 21, 28, 5); g.fillStyle = m1; g.fill();
      g.strokeStyle = alpha(tendon, 0.5); g.lineWidth = 1.2; g.stroke();
    }
    g.fillStyle = m1; g.beginPath(); g.ellipse(d * 110, -148, 14, 38, d * -0.09, 0, Math.PI * 2); g.fill();
    g.fillStyle = m2; g.beginPath(); g.ellipse(d * 122, -46, 12, 48, d * -0.12, 0, Math.PI * 2); g.fill();
    // Long Sweeping Quads & Calves
    poly(g, [[d * 12, 6], [d * 72, 6], [d * 54, 196], [d * 20, 196]], m3);
    g.fillStyle = m1; g.beginPath(); g.ellipse(d * 48, 102, 24, 92, d * 0.08, 0, Math.PI * 2); g.fill();
    rr(g, d > 0 ? 31 : -49, 196, 18, 26, 6); g.fillStyle = tendon; g.fill();
    g.fillStyle = m1; g.beginPath(); g.ellipse(d * 42, 294, 19, 64, d * 0.05, 0, Math.PI * 2); g.fill();
  }
  seg(g, [[0, -252], [0, -20]], 3.6, alpha(tendon, 0.78));
  g.restore();

  traceHumanContour(g); g.strokeStyle = '#ef4444'; g.lineWidth = 2.2; g.stroke();
  g.restore();
}

/** Layer G: Micro-Detailed Organs (re-anchored cleanly to 8-head torso -300..-10) */
export function drawAnatomyOrgansLayer(g, t = 0, o = {}) {
  const { ghostSkin = true } = o;
  g.save();
  if (ghostSkin) drawAnatomySkinLayer(g, { tone: '#121b2e', hi: '#334155', line: '#475569', fillAlpha: 0.22, detail: false });

  g.save(); traceHumanContour(g); g.clip();
  g.fillStyle = radGrad(g, 0, -145, 20, 155, ['rgba(15,23,42,0.75)', 'rgba(6,10,22,0)']);
  g.fillRect(-90, -265, 180, 290);
  g.restore();

  // 1. Brain Cortex
  g.save(); glow(g, 0, -372, 36, '#e2a3b7', 0.14);
  for (const d of [-1, 1]) {
    g.fillStyle = linGrad(g, 0, -396, d * 24, -342, ['#d8b4c4', '#a8708a', '#64384f']);
    g.strokeStyle = 'rgba(245, 208, 224, 0.72)'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(d * 1.5, -394); g.bezierCurveTo(d * 21, -396, d * 28, -378, d * 24, -360); g.quadraticCurveTo(d * 20, -346, d * 2, -348); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = '#7c4a64'; g.beginPath(); g.ellipse(0, -340, 15, 6, 0, 0, Math.PI * 2); g.fill();
  rr(g, -4, -335, 8, 25, 3); g.fillStyle = '#b6899d'; g.fill();
  g.restore();

  // 2. Trachea & Asymmetrical Lungs (-204)
  rr(g, -5.5, -290, 11, 56, 3); g.fillStyle = '#cbd5e1'; g.fill();
  for (let y = -284; y < -236; y += 6) seg(g, [[-5, y], [5, y]], 2, '#f8fafc');
  const breath = 1 + Math.sin(t * 2.4) * 0.03;
  g.save(); g.translate(0, -204); g.scale(breath, breath);
  for (const d of [-1, 1]) {
    g.fillStyle = linGrad(g, d * 8, -40, d * 64, 40, ['#be185d', '#881337', '#4c0519']);
    g.strokeStyle = 'rgba(253, 164, 175, 0.72)'; g.lineWidth = 1.5;
    g.beginPath();
    if (d === -1) { g.moveTo(-8, -36); g.bezierCurveTo(-44, -50, -64, -8, -58, 36); g.quadraticCurveTo(-30, 42, -8, 32); }
    else { g.moveTo(8, -36); g.bezierCurveTo(44, -50, 64, -8, 58, 36); g.quadraticCurveTo(32, 42, 26, 24); g.quadraticCurveTo(18, 8, 8, 2); }
    g.closePath(); g.fill(); g.stroke();
  }
  g.restore();

  // 3. Heart (-192)
  const beat = 1 + 0.06 * Math.max(0, Math.sin(t * 7)) ** 4;
  g.save(); g.translate(9, -192); g.scale(beat, beat);
  g.fillStyle = linGrad(g, -18, -16, 20, 26, ['#ef4444', '#991b1b', '#450a0a']);
  g.strokeStyle = '#fca5a5'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-5, -18); g.bezierCurveTo(-20, -14, -16, 12, 10, 26); g.bezierCurveTo(24, 14, 22, -12, -5, -18); g.fill(); g.stroke();
  g.restore();

  // 4. Liver (-150), Stomach, Kidneys & Haustrated Colon (-104..-18)
  g.fillStyle = linGrad(g, -54, -158, 16, -110, ['#7f1d1d', '#991b1b', '#450a0a']);
  g.beginPath(); g.moveTo(-54, -150); g.bezierCurveTo(-34, -164, 6, -158, 18, -146); g.bezierCurveTo(2, -138, -16, -130, -48, -108); g.quadraticCurveTo(-58, -124, -54, -150); g.closePath(); g.fill();
  g.fillStyle = linGrad(g, 4, -148, 42, -104, ['#b45309', '#92400e', '#451a03']);
  g.beginPath(); g.moveTo(8, -146); g.bezierCurveTo(32, -154, 48, -132, 36, -110); g.bezierCurveTo(24, -96, 4, -102, -4, -112); g.quadraticCurveTo(8, -118, 8, -146); g.closePath(); g.fill();

  const jRand = rng(707);
  for (let i = 0; i < 14; i++) {
    const lx = -22 + (i % 4) * 14 + (jRand() - 0.5) * 5, ly = -76 + Math.floor(i / 4) * 12;
    g.strokeStyle = i % 2 === 0 ? '#ea580c' : '#c2410c'; g.lineWidth = 5.5; g.lineCap = 'round';
    g.beginPath(); g.arc(lx, ly, 9 + jRand() * 3, 0, Math.PI * 1.3); g.stroke();
  }
  for (let h = 0; h < 15; h++) {
    const ang = (h / 15) * Math.PI * 1.8 + 0.4;
    const mx = Math.cos(ang) * 38, my = -60 + Math.sin(ang) * 30;
    g.fillStyle = '#9a3412'; circle(g, mx, my, 7.5, '#9a3412');
  }
  g.restore();
}

/** Layer E: Dense 8-Head Arterial Network */
export function drawAnatomyArteriesLayer(g, t = 0, o = {}) {
  const { ghostSkin = true } = o;
  g.save();
  if (ghostSkin) drawAnatomySkinLayer(g, { tone: '#14080e', hi: '#450a0a', line: '#475569', fillAlpha: 0.2, detail: false });
  const aCol = '#ef4444', hiCol = '#fca5a5', rand = rng(101);
  g.save(); traceHumanContour(g); g.clip();
  drawQuadCurve(g, [[6, -196], [8, -238], [-3, -238], [-2, -186], [-2, -26]], 7, aCol, 0.96);
  for (const d of [-1, 1]) {
    drawQuadCurve(g, [[d * 4, -234], [d * 12, -300], [d * 15, -360]], 3.4, aCol, 0.95);
    drawMicroArbor(g, d * 15, -360, -Math.PI * 0.5 + d * 0.12, 16, 2.0, 5, aCol, hiCol, rand);
    drawQuadCurve(g, [[d * 3, -232], [d * 58, -248], [d * 105, -224], [d * 114, -108], [d * 128, 34]], 4.0, aCol, 0.95);
    drawMicroArbor(g, d * 102, -220, d > 0 ? 0.8 : Math.PI - 0.8, 15, 1.7, 4, aCol, hiCol, rand);
    drawMicroArbor(g, d * 118, -46, d > 0 ? 1.45 : Math.PI - 1.45, 13, 1.3, 4, aCol, hiCol, rand);
    drawMicroArbor(g, d * 128, 42, Math.PI * 0.5, 14, 1.4, 4, aCol, hiCol, rand);
    drawQuadCurve(g, [[-2, -26], [d * 30, 8], [d * 44, 102], [d * 40, 212], [d * 37, 376]], 4.4, aCol, 0.95);
    drawMicroArbor(g, d * 36, 48, d > 0 ? 1.1 : Math.PI - 1.1, 22, 2.0, 5, aCol, hiCol, rand);
    drawMicroArbor(g, d * 42, 124, d > 0 ? 1.3 : Math.PI - 1.3, 19, 1.7, 4, aCol, hiCol, rand);
    drawMicroArbor(g, d * 40, 294, d > 0 ? 1.42 : Math.PI - 1.42, 16, 1.4, 4, aCol, hiCol, rand);
  }
  g.restore();
  traceHumanContour(g); g.strokeStyle = 'rgba(239, 68, 68, 0.45)'; g.lineWidth = 2; g.stroke();
  g.restore();
}

/** Layer A: Dense 8-Head Venous Network */
export function drawAnatomyVeinsLayer(g, t = 0, o = {}) {
  const { ghostSkin = true } = o;
  g.save();
  if (ghostSkin) drawAnatomySkinLayer(g, { tone: '#071224', hi: '#0c4a6e', line: '#475569', fillAlpha: 0.2, detail: false });
  const vCol = '#38bdf8', deepCol = '#0284c7', hiCol = '#bae6fd', rand = rng(202);
  g.save(); traceHumanContour(g); g.clip();
  drawQuadCurve(g, [[-9, -238], [-8, -26]], 7.5, deepCol, 0.96);
  for (const d of [-1, 1]) {
    drawQuadCurve(g, [[d * 14, -368], [d * 15, -304], [-8 + d * 10, -238]], 3.6, vCol, 0.92);
    drawMicroArbor(g, d * 15, -362, -Math.PI * 0.5 + d * 0.14, 16, 1.9, 5, vCol, hiCol, rand);
    drawQuadCurve(g, [[-8, -236], [d * 66, -242], [d * 108, -214], [d * 118, -106], [d * 131, 34]], 3.8, vCol, 0.92);
    drawMicroArbor(g, d * 120, -48, d > 0 ? 1.45 : Math.PI - 1.45, 13, 1.3, 4, vCol, hiCol, rand);
    drawQuadCurve(g, [[-8, -26], [d * 32, 12], [d * 34, 212], [d * 34, 378]], 4.4, deepCol, 0.94);
    drawMicroArbor(g, d * 36, 56, d > 0 ? 1.1 : Math.PI - 1.1, 22, 1.8, 5, vCol, hiCol, rand);
    drawMicroArbor(g, d * 38, 294, d > 0 ? 1.42 : Math.PI - 1.42, 16, 1.4, 4, vCol, hiCol, rand);
  }
  g.restore();
  traceHumanContour(g); g.strokeStyle = 'rgba(56, 189, 248, 0.45)'; g.lineWidth = 2; g.stroke();
  g.restore();
}

/** Layer F: Synovial Capsules on 8-Head Joints */
export function drawAnatomyJointsLayer(g, t = 0, o = {}) {
  const { color = '#38bdf8', accent = '#fde047' } = o;
  g.save();
  drawAnatomyBonesLayer(g, { bone: 'rgba(148,163,184,0.22)', shadow: 'rgba(148,163,184,0.34)', cavity: '#070b14', ghostSkin: true });
  const joints = [
    { x: 0, y: -304, r: 10 }, { x: -104, y: -228, r: 14 }, { x: 104, y: -228, r: 14 },
    { x: -114, y: -108, r: 12 }, { x: 114, y: -108, r: 12 }, { x: -127, y: 26, r: 10 }, { x: 127, y: 26, r: 10 },
    { x: -46, y: 12, r: 15 }, { x: 46, y: 12, r: 15 }, { x: -40, y: 212, r: 15 }, { x: 40, y: 212, r: 15 },
    { x: -36, y: 376, r: 11 }, { x: 36, y: 376, r: 11 },
  ];
  const pulse = 0.55 + 0.45 * Math.sin(t * 3.8);
  joints.forEach((j) => {
    glow(g, j.x, j.y, j.r * 2.1, color, 0.25 * pulse);
    g.fillStyle = alpha(color, 0.24); g.strokeStyle = alpha(color, 0.8); g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(j.x, j.y, j.r, j.r * 1.12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    seg(g, [[j.x - j.r * 0.4, j.y - j.r * 0.5], [j.x + j.r * 0.4, j.y + j.r * 0.5]], 1.6, alpha(accent, 0.85));
    seg(g, [[j.x + j.r * 0.4, j.y - j.r * 0.5], [j.x - j.r * 0.4, j.y + j.r * 0.5]], 1.6, alpha(accent, 0.85));
  });
  g.restore();
}

/** Layer H: Diagnostic X-Ray Vision Pass w/ Realistic Face Contour & 8-Head Bones */
export function drawAnatomyXRayLayer(g, t = 0, o = {}) {
  const { scanY = ((t * 0.32) % 1) * 820 - 410 } = o;
  g.save();
  traceHumanContour(g);
  g.fillStyle = 'rgba(10, 42, 68, 0.36)'; g.fill();
  g.strokeStyle = 'rgba(126, 232, 255, 0.72)'; g.lineWidth = 2.4; g.stroke();

  drawAnatomyOrgansLayer(g, t, { ghostSkin: false });
  g.fillStyle = 'rgba(6, 22, 42, 0.72)';
  traceHumanContour(g); g.fill();

  drawAnatomyBonesLayer(g, { bone: 'rgba(186, 230, 253, 0.88)', shadow: 'rgba(56, 189, 248, 0.78)', cavity: '#040b14', ghostSkin: false });

  // Horizontal diagnostic X-ray scanner beam + subtle HUD scanlines clipped inside silhouette
  g.save(); traceHumanContour(g); g.clip();
  for (let sy = -400; sy < 410; sy += 12) seg(g, [[-160, sy], [160, sy]], 0.8, 'rgba(126, 232, 255, 0.08)');
  g.fillStyle = linGrad(g, 0, scanY - 36, 0, scanY + 36, ['rgba(126,232,255,0)', 'rgba(126,232,255,0.48)', 'rgba(126,232,255,0)']);
  g.fillRect(-200, scanY - 36, 400, 72);
  seg(g, [[-200, scanY], [200, scanY]], 2.5, '#e0f2fe');
  g.restore();
  g.restore();
}

export function drawHumanAnatomyLayer(g, layerName = 'bones', cx = 540, cy = 920, s = 1, t = 0, o = {}) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  switch (layerName) {
    case 'skin':     drawAnatomySkinLayer(g, o); break;
    case 'bones':    drawAnatomyBonesLayer(g, o); break;
    case 'muscle':   drawAnatomyMuscleLayer(g, o); break;
    case 'organs':   drawAnatomyOrgansLayer(g, t, o); break;
    case 'arteries': drawAnatomyArteriesLayer(g, t, o); break;
    case 'veins':    drawAnatomyVeinsLayer(g, t, o); break;
    case 'joints':   drawAnatomyJointsLayer(g, t, o); break;
    case 'xray':     drawAnatomyXRayLayer(g, t, o); break;
    default:         drawAnatomyBonesLayer(g, o); break;
  }
  g.restore();
}
