// scenes/sets/brain_mascot.js — Micro-detailed neural backdrops, sentient Brain Mascot (eyes, arms, legs, eraser, switch, mixer),
// layered anatomical eyeball socket, binocular nose HUD, and thoracic visceral squish cutaway.
import { E, clamp, lerp, prog, ease, spring, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, FONTS } from '/engine/core.js';

export function drawNeuralBackdrop(g, lt, accent = '#38bdf8', o = {}) {
  const { alert = 0 } = o;
  const bgTop = alert > 0.3 ? '#1e0810' : '#050a14';
  const bgMid = alert > 0.3 ? '#2c0d19' : '#0b152a';
  const bgBot = '#03060c';
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [bgTop, bgMid, bgBot]);
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

  // Subtle cortical bokeh & drifting synaptic connections
  const r = rng(404);
  const nodes = [];
  for (let i = 0; i < 18; i++) {
    const nx = r() * E.W;
    const ny = 180 + r() * (E.H - 360);
    const driftX = Math.sin(lt * (0.4 + r() * 0.5) + i * 1.7) * 18;
    const driftY = Math.cos(lt * (0.35 + r() * 0.4) + i * 2.3) * 14;
    nodes.push([nx + driftX, ny + driftY, 3 + r() * 5]);
  }
  const col = alert > 0.4 ? '#ff4757' : accent;
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i], b = nodes[(i + 3) % nodes.length];
    seg(g, [[a[0], a[1]], [b[0], b[1]]], 1.4, alpha(col, 0.08 + alert * 0.08));
    // Travelling neural spike dot
    const u = (lt * (0.45 + (i % 4) * 0.15) + i * 0.17) % 1;
    const sx = lerp(a[0], b[0], u), sy = lerp(a[1], b[1], u);
    circle(g, sx, sy, 2.8, alpha(col, 0.35));
    circle(g, a[0], a[1], a[2], alpha(col, 0.06));
  }
  glow(g, E.W / 2, E.H * 0.46, 520, col, 0.14 + alert * 0.14);
}

// Micro-detailed Anthropomorphic Brain Character with cortical gyri, expressive face, arms, legs, sneakers & action props!
export function drawBrainMascot(g, x, y, s = 1, lt = 0, o = {}) {
  const {
    expr = 'smug',      // smug | focus | panic | innocent | shocked
    pose = 'idle',      // idle | erase | lever | mixer | panic | slam | point
    prop = null,        // eraser | lever | mixer | tape
    propState = 0,      // 0..1 continuous action phase
    facing = 1,
    talk = 0,
    rimColor = '#7ee8ff',
    keyColor = '#ffaa00',
    shavingSeed = 11,
    grounded = false,   // true = floor shadow ellipse, false = subtle hovering neural pad
  } = o;

  const bob = pose === 'panic' ? Math.sin(lt * 22) * 5 : Math.sin(lt * 3.8) * 3.5;
  const tilt = pose === 'erase' ? Math.sin(lt * 11) * 0.05 : pose === 'panic' ? Math.sin(lt * 18) * 0.08 : Math.sin(lt * 2.5) * 0.025;

  g.save();
  g.translate(x, y);

  if (grounded) {
    // Ground contact shadow (flush on floor plane at local y = 0)
    g.fillStyle = 'rgba(0,0,0,0.40)';
    g.beginPath();
    g.ellipse(0, 3, 56 * s, 9 * s, 0, 0, Math.PI * 2);
    g.fill();
  } else {
    // Subtle hovering psychic/neural levitation pulse ring underneath sneakers
    const pulse = 0.88 + 0.12 * Math.sin(lt * 6);
    g.save();
    g.scale(1, 0.22);
    glow(g, 0, 36, 58 * s * pulse, expr === 'panic' ? '#ff4757' : rimColor, 0.24);
    ring(g, 0, 36, 44 * s * pulse, 2 * s, alpha(expr === 'panic' ? '#ff4757' : rimColor, 0.35));
    g.restore();
  }

  g.scale(s * facing, s);

  // Legs (ink + rear depth shade + mini sneakers flush at y=0)
  const step = pose === 'panic' ? Math.sin(lt * 20) * 10 : pose === 'erase' ? Math.sin(lt * 7) * 4 : 0;
  const drawLeg = (hipX, footX, lift, col) => {
    const kx = (hipX + footX) * 0.5 + 4, ky = -34 + lift * 0.5;
    seg(g, [[hipX, -66 + bob], [kx, ky], [footX, lift]], 9, col);
    // Tiny royal-cyan & cream sneaker flush at ground
    rr(g, footX - 11, lift - 10, 26, 10, 4);
    g.fillStyle = col === '#2b2333' ? '#163b69' : '#1e56a0';
    g.fill();
    rr(g, footX - 11, lift - 3, 27, 4, 2);
    g.fillStyle = '#f4efe6';
    g.fill();
  };
  drawLeg(-18, -22 - step * 0.5, -Math.max(0, -step * 0.4), '#2b2333');
  drawLeg(16, 20 + step * 0.5, -Math.max(0, step * 0.4), '#0e0b12');

  // Brain stem collar base
  g.save();
  g.translate(0, -78 + bob);
  g.rotate(tilt);

  // Rear arm
  let bArm = [[-48, -14], [-72, 2], [-56, 18]];
  let fArm = [[48, -12], [74, 4], [88, -10]];
  if (pose === 'erase') {
    const sw = Math.sin(lt * 15) * 18;
    bArm = [[-46, -12], [-72, 12], [-44, 22]];
    fArm = [[46, -16], [78 + sw * 0.35, -34 + sw * 0.25], [108 + sw, -46 + Math.cos(lt * 15) * 10]];
  } else if (pose === 'lever') {
    const pull = lerp(-42, 16, propState);
    bArm = [[-46, -12], [-66, 8], [-48, 22]];
    fArm = [[48, -16], [84, pull * 0.4 - 16], [104, pull]];
  } else if (pose === 'mixer') {
    const slide = Math.sin(lt * 10) * 12;
    bArm = [[-46, -14], [-72, -4], [-58, 12]];
    fArm = [[48, -16], [80, -8 + slide * 0.3], [106, -14 + slide]];
  } else if (pose === 'panic') {
    bArm = [[-48, -22], [-74, -52], [-46, -68]];
    fArm = [[48, -22], [74, -52], [46, -68]];
  } else if (pose === 'slam') {
    const sl = ease.power4Out(propState);
    bArm = [[-46, -12], [-68, lerp(-32, 8, sl)], [-42, lerp(-28, 16, sl)]];
    fArm = [[48, -14], [76, lerp(-44, 4, sl)], [96, lerp(-56, 12, sl)]];
  } else if (pose === 'idle') {
    bArm = [[-48, -12], [-68, 6], [-48, 16]];
    fArm = [[48, -12], [68, 8], [50, 18]];
  }

  // Draw Rear Arm
  seg(g, bArm, 8.5, '#2b2333');
  circle(g, bArm[2][0], bArm[2][1], 6, '#2b2333');

  // Brain stem nub
  poly(g, [[-14, -4], [14, -4], [10, 18], [-10, 18]], '#f472b6');
  // Cerebellum tucked behind right-lower cortex
  g.save();
  g.fillStyle = radGrad(g, -26, -6, 4, 34, ['#fb7185', '#be123c']);
  g.beginPath();
  g.ellipse(-26, -4, 24, 16, -0.25, 0, Math.PI * 2);
  g.fill();
  for (let i = -3; i <= 3; i++) {
    seg(g, [[-44, -6 + i * 3.5], [-8, -2 + i * 3.2]], 1.4, 'rgba(136,19,55,0.48)');
  }
  g.restore();

  // Main Cerebral Cortex Mass (asymmetrical bumpy multi-lobe silhouette)
  const traceBrain = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-48, -8);
    ctx.bezierCurveTo(-72, -16, -74, -56, -46, -76);
    ctx.bezierCurveTo(-24, -96, 22, -98, 48, -76);
    ctx.bezierCurveTo(78, -56, 74, -14, 48, -4);
    ctx.bezierCurveTo(32, 6, 8, 2, -2, -2);
    ctx.bezierCurveTo(-18, 4, -36, 2, -48, -8);
    ctx.closePath();
  };

  // Ambient soft cortical aura
  glow(g, 0, -44, 96, expr === 'panic' ? '#ff4757' : rimColor, 0.24);

  traceBrain(g);
  g.fillStyle = radGrad(g, 18, -68, 10, 92, ['#fecdd3', '#fda4af', '#fb7185', '#be123c']);
  g.fill();

  // Rim lighting (warm top-right key + cool neural left rim)
  g.save();
  traceBrain(g);
  g.clip();

  // Deep shadow underside AO
  g.fillStyle = 'rgba(76, 5, 25, 0.26)';
  g.beginPath();
  g.ellipse(-22, -8, 65, 28, -0.15, 0, Math.PI * 2);
  g.fill();

  // Micro-detailed Sobotta gyri/sulci cortical folds + arterial capillary twigs
  const gyri = [
    [[-34, -64], [-18, -52], [-28, -36]],
    [[-10, -82], [2, -62], [-8, -46]],
    [[18, -78], [32, -60], [20, -44]],
    [[44, -56], [56, -38], [40, -24]],
    [[-54, -44], [-40, -30], [-50, -16]],
    [[-8, -32], [12, -24], [28, -34]],
  ];
  for (const pts of gyri) {
    g.strokeStyle = 'rgba(136, 19, 55, 0.55)';
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    g.stroke();
    // Specular ridge right beside sulcus fold
    g.strokeStyle = 'rgba(255, 241, 242, 0.36)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(pts[0][0] + 2.5, pts[0][1] - 2);
    g.quadraticCurveTo(pts[1][0] + 2.5, pts[1][1] - 2, pts[2][0] + 2.5, pts[2][1] - 2);
    g.stroke();
  }

  // Glossy specular highlight upper right
  g.fillStyle = 'rgba(255, 255, 255, 0.22)';
  g.beginPath();
  g.ellipse(26, -68, 22, 9, 0.35, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Outer cortical outline + dual key/rim highlight strokes
  traceBrain(g);
  g.strokeStyle = '#4c0519';
  g.lineWidth = 3.2;
  g.stroke();

  g.save();
  g.strokeStyle = keyColor;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(6, -46, 62, -1.25, 0.1);
  g.stroke();
  g.strokeStyle = rimColor;
  g.lineWidth = 2.6;
  g.beginPath();
  g.arc(-4, -44, 62, 2.35, 3.65);
  g.stroke();
  g.restore();

  // Expressive Eyes, Eyebrows & Mouth positioned on lower-front cerebral face
  const blink = (lt % 3.1) < 0.12;
  const exL = -10, exR = 18, ey = -40;
  const lookDx = expr === 'smug' ? 2.5 : expr === 'focus' ? 3 : Math.sin(lt * 5) * 1.5;

  for (const ex of [exL, exR]) {
    if (blink && expr !== 'panic') {
      seg(g, [[ex - 8, ey], [ex + 8, ey]], 3, '#0e0b12');
    } else {
      const er = expr === 'panic' || expr === 'shocked' ? 11.5 : 9.5;
      circle(g, ex, ey, er, '#ffffff');
      g.strokeStyle = '#4c0519'; g.lineWidth = 1.8; g.stroke();
      const pr = expr === 'panic' ? 3.5 : 5;
      circle(g, ex + lookDx, ey + 0.5, pr, '#0e0b12');
      circle(g, ex + lookDx - 1.5, ey - 1.5, 1.8, '#ffffff');
      if (expr === 'smug') {
        // Half-lidded mischievous eyelid
        g.fillStyle = '#fb7185';
        g.beginPath();
        g.arc(ex, ey, er + 0.5, Math.PI, Math.PI * 2);
        g.fill();
        seg(g, [[ex - er, ey], [ex + er, ey]], 2.4, '#4c0519');
      }
    }
  }
  // Eyebrows
  if (expr === 'smug') {
    seg(g, [[exL - 9, ey - 11], [exL + 7, ey - 14]], 3.2, '#4c0519');
    seg(g, [[exR - 6, ey - 15], [exR + 10, ey - 9]], 3.2, '#4c0519');
  } else if (expr === 'panic' || expr === 'shocked') {
    seg(g, [[exL - 9, ey - 14], [exL + 6, ey - 19]], 3.2, '#4c0519');
    seg(g, [[exR - 6, ey - 19], [exR + 9, ey - 14]], 3.2, '#4c0519');
  } else if (expr === 'focus') {
    seg(g, [[exL - 8, ey - 14], [exL + 8, ey - 10]], 3.2, '#4c0519');
    seg(g, [[exR - 8, ey - 10], [exR + 8, ey - 14]], 3.2, '#4c0519');
  }

  // Mouth
  const mx = 4, my = -19;
  g.strokeStyle = '#4c0519';
  g.lineWidth = 3;
  g.lineCap = 'round';
  if (expr === 'panic' || expr === 'shocked') {
    g.fillStyle = '#4c0519';
    g.beginPath();
    g.ellipse(mx, my + 2, 10, 7 + Math.sin(lt * 24) * 1.5, 0, 0, Math.PI * 2);
    g.fill();
    rr(g, mx - 5, my - 4, 10, 3, 1.5); g.fillStyle = '#fff'; g.fill();
  } else if (expr === 'smug') {
    g.beginPath();
    g.moveTo(mx - 10, my);
    g.quadraticCurveTo(mx + 4, my + 6, mx + 12, my - 3);
    g.stroke();
  } else if (talk > 0.1) {
    g.fillStyle = '#4c0519';
    g.beginPath();
    g.ellipse(mx, my, 7, 2 + talk * 5, 0, 0, Math.PI * 2);
    g.fill();
  } else {
    g.beginPath();
    g.moveTo(mx - 8, my);
    g.quadraticCurveTo(mx, my + 4, mx + 8, my);
    g.stroke();
  }

  // Front Arm
  seg(g, fArm, 8.5, '#0e0b12');
  circle(g, fArm[2][0], fArm[2][1], 6, '#0e0b12');

  // Props in front hand
  const hx = fArm[2][0], hy = fArm[2][1];
  if (prop === 'eraser') {
    g.save();
    g.translate(hx + 8, hy - 6);
    g.rotate(-0.4 + Math.sin(lt * 15) * 0.2);
    // Iconic dual-color rubber eraser (pink + grit blue sleeve)
    rr(g, -20, -11, 26, 22, 4); g.fillStyle = '#fb7185'; g.fill();
    rr(g, 4, -11, 16, 22, 4); g.fillStyle = '#38bdf8'; g.fill();
    rr(g, -20, -11, 40, 22, 4); g.strokeStyle = '#0e0b12'; g.lineWidth = 2.4; g.stroke();
    g.restore();
    // Flying pink rubber shavings + cyan pixel dust falling under gravity 0.5*g*t^2
    const rp = rng(shavingSeed);
    for (let k = 0; k < 10; k++) {
      const u = (lt * 2.2 + rp()) % 1;
      const sx = hx + 18 + (rp() - 0.3) * 42 * u;
      const sy = hy - 8 + 48 * u * u + (rp() - 0.5) * 10;
      circle(g, sx, sy, 2.5 * (1 - u * 0.5), alpha(k % 2 ? '#fda4af' : '#7ee8ff', 1 - u));
    }
  } else if (prop === 'tape') {
    // Silver duct tape strip being slapped down (keep label un-mirrored even when facing < 0)
    g.save();
    g.translate(hx + 6, hy);
    g.rotate(0.2);
    rr(g, -24, -9, 48, 18, 3); g.fillStyle = '#cbd5e1'; g.fill();
    g.strokeStyle = '#64748b'; g.lineWidth = 2; g.stroke();
    if (facing < 0) g.scale(-1, 1);
    text(g, 'FIX', 0, 1, { size: 12, font: FONTS.ui, weight: 900, color: '#0f172a' });
    g.restore();
  }

  g.restore(); // body tilt
  g.restore(); // mascot x, y
}

// Sobotta/Netter 8-Layer Macro Anatomical Eyeball + Striated Rectus Muscles + Optic Nerve + Eyelid Tear Film
export function drawAnatomicalEyeball(g, cx, cy, s = 1, lt = 0, o = {}) {
  const {
    gazeAngle = 0,          // -0.45..0.45 rad saccade rotation
    blinkClose = 0,         // 0..1 eyelid closing
    nerveActive = true,     // whether optic nerve transmits or is gated/blacked out
    frictionGlow = 0,       // 0..1 scraping friction heat sparks
    soundWaves = 0,         // 0..1 acoustic squeak rings
  } = o;

  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  // Orbital bone housing behind sclera + yellow orbital fat pad
  g.fillStyle = radGrad(g, -50, 0, 20, 260, ['#fef08a', '#ca8a04', '#422006']);
  g.beginPath();
  g.ellipse(-18, 0, 210, 168, 0, 0, Math.PI * 2);
  g.fill();

  // Extrinsic striated ocular muscles (Superior & Inferior Rectus)
  const stretch = Math.sin(gazeAngle) * 14;
  for (const dir of [-1, 1]) {
    g.save();
    g.fillStyle = linGrad(g, -210, dir * 110, 40, dir * 135, ['#991b1b', '#ef4444', '#fca5a5']);
    g.beginPath();
    g.moveTo(-215, dir * 75);
    g.quadraticCurveTo(-80, dir * (138 + dir * stretch * 0.4), 55, dir * 124);
    g.lineTo(48, dir * 146);
    g.quadraticCurveTo(-85, dir * (166 + dir * stretch * 0.4), -220, dir * 115);
    g.closePath();
    g.fill();
    // Muscle striation fibers
    for (let f = -190; f < 40; f += 18) {
      seg(g, [[f, dir * 102], [f + 8, dir * 136]], 1.4, 'rgba(69, 10, 10, 0.35)');
    }
    g.restore();
  }

  // Optic Nerve Trunk (CN II) exiting posterior pole
  const nerveCol = nerveActive ? '#7ee8ff' : '#334155';
  g.fillStyle = linGrad(g, -280, -30, -110, 30, ['#334155', '#94a3b8', '#e2e8f0']);
  rr(g, -295, -26, 175, 52, 16);
  g.fill();
  g.strokeStyle = '#0f172a'; g.lineWidth = 3; g.stroke();
  // Myelinated nerve action-potential packets
  if (nerveActive) {
    for (let k = 0; k < 4; k++) {
      const u = (lt * 2.2 + k * 0.25) % 1;
      const px = lerp(-130, -285, u);
      glow(g, px, 0, 24, '#38bdf8', 0.55);
      circle(g, px, 0, 6.5, '#bae6fd');
    }
  } else {
    // Red X gate / blackout cut across nerve
    seg(g, [[-215, -34], [-175, 34]], 6, '#ff4757');
    seg(g, [[-175, -34], [-215, 34]], 6, '#ff4757');
  }

  // Rotating Eyeball Globe
  g.save();
  g.rotate(gazeAngle);

  // Outer Sclera + Inner Choroid + Neural Retina Rings
  circle(g, 0, 0, 148, '#f8fafc');
  g.fillStyle = radGrad(g, 35, -35, 20, 148, ['#ffffff', '#e2e8f0', '#94a3b8']);
  g.fill();
  g.strokeStyle = '#0f172a'; g.lineWidth = 4; g.stroke();

  // Sub-scleral vascular choroid + fine branching capillaries on sclera
  const rV = rng(912);
  for (let v = 0; v < 9; v++) {
    const a0 = -2.2 + v * 0.55 + (rV() - 0.5) * 0.2;
    const x1 = Math.cos(a0) * 142, y1 = Math.sin(a0) * 142;
    const x2 = Math.cos(a0) * 95, y2 = Math.sin(a0) * 95;
    seg(g, [[x1, y1], [x2, y2]], 1.8 + rV() * 1.2, 'rgba(239, 68, 68, 0.52)');
  }

  // Cross-section cutaway wedge on upper half showing aqueous/vitreous interior + retina!
  g.save();
  g.beginPath();
  g.arc(0, 0, 142, -Math.PI * 0.95, 0.15);
  g.lineTo(0, 0);
  g.closePath();
  g.clip();
  circle(g, 0, 0, 138, '#9f1239'); // choroid
  circle(g, 0, 0, 130, '#fbbf24'); // retina
  circle(g, 0, 0, 122, '#1e293b'); // dark vitreous chamber interior
  // Vitreous humor specular shimmer
  circle(g, -20, -25, 70, 'rgba(56, 189, 248, 0.10)');
  g.restore();

  // Anterior Cornea bulge, Iris striations, Pupil & Lens (facing right +X)
  g.fillStyle = radGrad(g, 132, 0, 6, 56, ['rgba(186,230,253,0.55)', 'rgba(56,189,248,0.18)']);
  g.beginPath();
  g.ellipse(134, 0, 32, 68, 0, -Math.PI / 2, Math.PI / 2);
  g.fill();
  g.strokeStyle = '#7ee8ff'; g.lineWidth = 3; g.stroke();

  // Striated blue-cyan Iris & Lens
  g.fillStyle = linGrad(g, 118, -56, 118, 56, ['#0284c7', '#38bdf8', '#0284c7']);
  rr(g, 114, -58, 12, 34, 4); g.fill();
  rr(g, 114, 24, 12, 34, 4); g.fill();
  // Biconvex Crystalline Lens
  g.fillStyle = radGrad(g, 92, -6, 4, 40, ['#e0f2fe', '#7dd3fc', '#0369a1']);
  g.beginPath();
  g.ellipse(94, 0, 18, 42, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#bae6fd'; g.lineWidth = 2; g.stroke();
  g.restore(); // end globe rotation

  // Articulated Upper & Lower Eyelids sliding over wet corneal film (Right side)
  const lidGap = lerp(112, 6, blinkClose);
  g.fillStyle = linGrad(g, 80, -165, 165, -lidGap, ['#78350f', '#d97706', '#f59e0b']);
  g.beginPath();
  g.moveTo(60, -172);
  g.quadraticCurveTo(168, -145, 162, -lidGap);
  g.lineTo(138, -lidGap);
  g.quadraticCurveTo(136, -120, 60, -145);
  g.closePath();
  g.fill();
  // Eyelashes
  for (let e = 0; e < 5; e++) {
    seg(g, [[156, -lidGap - e * 4], [182, -lidGap - 16 - e * 4]], 2.5, '#0e0b12');
  }

  g.fillStyle = linGrad(g, 80, 165, 165, lidGap, ['#78350f', '#d97706', '#f59e0b']);
  g.beginPath();
  g.moveTo(60, 172);
  g.quadraticCurveTo(168, 145, 162, lidGap);
  g.lineTo(138, lidGap);
  g.quadraticCurveTo(136, 120, 60, 145);
  g.closePath();
  g.fill();

  // Corneal friction heat sparks when gating is off!
  if (frictionGlow > 0.05) {
    for (let k = 0; k < 8; k++) {
      const sy = lerp(-95, 95, (k / 7 + lt * 1.8) % 1);
      glow(g, 148, sy, 22, '#ffaa00', 0.45 * frictionGlow);
      circle(g, 150 + Math.sin(lt * 25 + k) * 6, sy, 4, alpha('#ffd026', frictionGlow));
    }
  }
  // Squeaking socket acoustic pressure rings
  if (soundWaves > 0.05) {
    for (let w = 0; w < 3; w++) {
      const u = (lt * 2.2 + w * 0.33) % 1;
      ring(g, 130, 0, lerp(55, 225, u), 3.5, alpha('#ffd026', (1 - u) * soundWaves * 0.85));
    }
  }

  g.restore();
}

// Binocular POV Nose Bridge Geometry (Troxler fading / Giant Nose Wall climax)
export function drawBinocularNosePOV(g, lt, o = {}) {
  const { opacity = 1, wallScale = 1, vignette = 0.35, alert = 0 } = o;
  if (opacity <= 0.01) return;

  const cy = 940;
  g.save();
  // Twin binocular ocular frame rings
  for (const side of [-1, 1]) {
    const cx = E.W / 2 + side * 215;
    ring(g, cx, cy, 315, 3, alpha(alert > 0.5 ? '#ff4757' : '#38bdf8', 0.45));
  }

  // Soft realistic twin nasal silhouette lobes encroaching into lower inner periphery
  g.globalAlpha = opacity;
  for (const side of [-1, 1]) {
    const nx = E.W / 2 + side * lerp(155, 72, wallScale - 1);
    g.save();
    g.fillStyle = radGrad(g, nx - side * 40, cy + 160, 20, 240, ['#e2a486', '#b67456', '#4a2518']);
    g.beginPath();
    g.moveTo(E.W / 2 + side * 450, E.H * 0.72);
    g.quadraticCurveTo(nx - side * (95 * wallScale), cy - 85 * wallScale, E.W / 2 + side * 440, cy - 220 * wallScale);
    g.lineTo(E.W / 2 + side * 480, E.H * 0.75);
    g.closePath();
    g.fill();
    g.strokeStyle = alert > 0.5 ? '#ffaa00' : 'rgba(126, 232, 255, 0.5)';
    g.lineWidth = 4;
    g.stroke();
    g.restore();
  }
  if (vignette > 0) {
    ring(g, E.W / 2, cy, 460, 12, alpha('#000', vignette));
  }
  g.restore();
}
