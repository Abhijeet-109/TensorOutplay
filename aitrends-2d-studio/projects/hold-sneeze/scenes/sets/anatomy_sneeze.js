// scenes/sets/anatomy_sneeze.js — Sobotta/Netter Medical-Atlas Procedural Biological Visuals (Canvas 2D)
import { E, clamp, lerp, prog, ease, alpha, shade, mix, rng, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { dust } from '/engine/fx2d.js';

function drawCurvedBranch(g, x0, y0, ang, len, lw, depth, col, hiCol, rand, spikeAmt = 0) {
  if (depth <= 0 || len < 3.5) return;
  const bend = (rand() - 0.5) * 0.48;
  const cx = x0 + Math.cos(ang + bend * 0.6) * (len * 0.55);
  const cy = y0 + Math.sin(ang + bend * 0.6) * (len * 0.55);
  const x1 = x0 + Math.cos(ang + bend) * len;
  const y1 = y0 + Math.sin(ang + bend) * len;
  g.strokeStyle = depth <= 2 ? alpha(hiCol, 0.55 + depth * 0.14) : alpha(col, 0.78 + depth * 0.05);
  g.lineWidth = Math.max(0.75, lw * (1 + spikeAmt * 0.35));
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  const n = depth >= 3 ? 2 : (rand() > 0.25 ? 2 : 1);
  for (let i = 0; i < n; i++) {
    const da = (i === 0 ? -1 : 1) * (0.34 + rand() * 0.45) + (rand() - 0.5) * 0.18;
    drawCurvedBranch(g, x1, y1, ang + da, len * (0.65 + rand() * 0.16), lw * 0.64, depth - 1, col, hiCol, rand, spikeAmt);
  }
}

export function drawClinicalBackdrop(g, t, tint = '#38bdf8') {
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.48, 30, 980, [alpha(tint, 0.12), '#070d1b', '#03060e']);
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.strokeStyle = alpha(tint, 0.055);
  g.lineWidth = 1.3;
  for (let x = 0; x <= E.W; x += 60) { seg(g, [[x, 0], [x, E.H]], 1.2, alpha(tint, x % 180 === 0 ? 0.09 : 0.04)); }
  for (let y = 0; y <= E.H; y += 60) { seg(g, [[0, y], [E.W, y]], 1.2, alpha(tint, y % 180 === 0 ? 0.09 : 0.04)); }
  dust(g, t, { count: 22, color: tint, a: 0.22 });
}

/**
 * Sagittal Upper Airway & Craniofacial Cross-Section:
 * Frontal & sphenoid sinuses, 3 nasal turbinates (conchae), hard/soft palate, uvula,
 * striated muscular tongue, mandible/teeth, epiglottis, C1-C5 cervical spine, C-ring trachea,
 * plus occluded nasal-lip clamp, trapped pressure waves & reversed shock arcs.
 */
export function drawSagittalAirway(g, cx, cy, s = 1, t = 0, o = {}) {
  const { clampAmt = 0, pressureP = 0, reboundP = 0, showClampFingers = true } = o;
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  const stressCol = mix('#38bdf8', '#ef4444', clamp(pressureP));
  glow(g, -10, -20, 320, stressCol, 0.14 + 0.18 * clamp(pressureP));

  // 1. Translucent Cranial & Facial Dermal Profile (facing LEFT so airflow shoots left / rebounds right!)
  g.fillStyle = linGrad(g, -220, -240, 180, 260, ['rgba(14, 165, 233, 0.16)', 'rgba(15, 23, 42, 0.65)']);
  g.strokeStyle = 'rgba(125, 211, 252, 0.68)'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(40, -250);
  g.bezierCurveTo(-90, -252, -165, -210, -172, -145);
  g.lineTo(-175, -105);
  g.lineTo(-228, -32);
  g.quadraticCurveTo(-240, -16, -212, -8); // nose tip / nares
  g.lineTo(-194, -4);
  const lipTight = clamp(clampAmt) * 8;
  g.quadraticCurveTo(-206, 18, -196 + lipTight * 0.4, 34); // upper lip
  g.quadraticCurveTo(-188 + lipTight, 42, -194 + lipTight * 0.5, 50); // lower lip
  g.lineTo(-188, 72);
  g.quadraticCurveTo(-192, 122, -142, 134); // chin
  g.lineTo(-64, 136);
  g.quadraticCurveTo(-48, 186, -54, 260); // anterior neck
  g.lineTo(155, 260);
  g.quadraticCurveTo(168, 90, 175, -60);
  g.bezierCurveTo(185, -175, 132, -250, 40, -250);
  g.closePath();
  g.fill(); g.stroke();

  // 2. Trabecular Cranial Vault & C1-C5 Cervical Vertebrae along Posterior Spine
  g.fillStyle = 'rgba(226, 232, 240, 0.16)';
  g.strokeStyle = 'rgba(148, 163, 184, 0.55)'; g.lineWidth = 2;
  g.beginPath(); g.ellipse(-10, -175, 135, 62, -0.08, Math.PI * 0.9, Math.PI * 2.05); g.fill(); g.stroke();
  for (let v = 0; v < 5; v++) {
    const vy = 65 + v * 39;
    rr(g, 82, vy, 36, 28, 6); g.fillStyle = '#cbd5e1'; g.fill();
    g.strokeStyle = '#64748b'; g.lineWidth = 1.6; g.stroke();
    if (v < 4) { rr(g, 84, vy + 30, 32, 7, 3); g.fillStyle = '#38bdf8'; g.fill(); } // IV disc
  }

  // 3. Paranasal Sinuses (Frontal & Sphenoid air cavities inflating under pressure)
  const sinPulse = 1 + 0.08 * clamp(pressureP) * (0.5 + 0.5 * Math.sin(t * 22));
  g.fillStyle = alpha(stressCol, 0.25 + 0.25 * clamp(pressureP));
  g.strokeStyle = alpha(stressCol, 0.85); g.lineWidth = 2.2;
  g.beginPath(); g.ellipse(-152, -112, 18 * sinPulse, 26 * sinPulse, -0.25, 0, Math.PI * 2); g.fill(); g.stroke(); // Frontal sinus
  g.beginPath(); g.ellipse(-28, -96, 28 * sinPulse, 19 * sinPulse, 0.1, 0, Math.PI * 2); g.fill(); g.stroke();   // Sphenoid sinus

  // 4. Nasal Cavity + 3 Curved Conchae (Turbinates)
  g.fillStyle = mix('#2d1624', '#581221', clamp(pressureP) * 0.7);
  g.strokeStyle = '#fb7185'; g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-202, -16);
  g.bezierCurveTo(-168, -82, -108, -92, -32, -62);
  g.quadraticCurveTo(18, -38, 22, 18);
  g.lineTo(14, 240);
  g.lineTo(-34, 240);
  g.lineTo(-28, 128);
  g.quadraticCurveTo(-48, 86, -68, 72);
  g.lineTo(-175, 42);
  g.quadraticCurveTo(-190, 22, -158, 16);
  g.lineTo(-76, 12);
  g.lineTo(-194, -6);
  g.closePath();
  g.fill(); g.stroke();

  // Superior, Middle, Inferior Nasal Turbinates (distinct fleshy curved conchae ridges)
  for (let tc = 0; tc < 3; tc++) {
    const ty = -64 + tc * 20, tw = 56 + tc * 16;
    g.strokeStyle = '#fda4af'; g.lineWidth = 5.5 - tc * 0.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-148, ty); g.quadraticCurveTo(-148 + tw * 0.55, ty - 11, -148 + tw, ty + 4); g.stroke();
  }

  // 5. Hard Palate (Bone) + Muscular Soft Palate & Uvula + Tongue Body
  g.fillStyle = '#e2e8f0';
  poly(g, [[-174, 2], [-72, 2], [-66, 13], [-172, 13]], '#cbd5e1'); // Maxilla palate
  const palateBow = clamp(pressureP) * 14 * Math.sin(t * 20);
  g.strokeStyle = '#fb7185'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-68, 8); g.quadraticCurveTo(-24, 14 - palateBow, -8, 44 - palateBow * 0.5); g.stroke(); // Uvula bowing!
  g.fillStyle = linGrad(g, -172, 22, -64, 72, ['#f43f5e', '#9f1239']);
  g.beginPath(); g.moveTo(-176, 36); g.bezierCurveTo(-136, 14, -76, 22, -62, 68); g.lineTo(-162, 74); g.closePath(); g.fill();
  rr(g, -182, 10, 12, 13, 3); g.fillStyle = '#f8fafc'; g.fill();
  rr(g, -182, 54, 12, 13, 3); g.fillStyle = '#f8fafc'; g.fill();

  // 6. Trachea C-Rings + Epiglottis Leaf + Posterior Pharyngeal Wall Highlight
  for (let ry = 148; ry <= 232; ry += 14) {
    seg(g, [[-34, ry], [-24, ry]], 5, '#e2e8f0');
    seg(g, [[10, ry], [20, ry]], 5, '#e2e8f0');
  }
  seg(g, [[-26, 98], [-4, 72]], 5.5, '#cbd5e1'); // Epiglottis
  // Eustachian Tube Ostium entry dot in Nasopharynx
  circle(g, 8, -22, 6.5, '#fbbf24');
  glow(g, 8, -22, 22, '#fbbf24', 0.45);

  // 7. Kinetic Outgoing / Rebounding Shockwave Arrows & Pressure Compression Rings
  if (clampAmt < 0.35) {
    // Open burst airflow exiting nostrils + mouth
    for (let k = 0; k < 4; k++) {
      const p = (t * 2.2 + k * 0.25) % 1;
      const fx = lerp(-28, -285, p), fy = lerp(120, -14 + k * 14, p);
      circle(g, fx, fy, 4 + (1 - p) * 3, alpha('#7ee8ff', (1 - p) * 0.85));
    }
  } else {
    // Clamped mouth & nose seal -> pressure rings radiate + rebound slam posteriorly onto spine wall!
    for (let k = 0; k < 4; k++) {
      const rp = (t * 2.6 + k * 0.25) % 1;
      ring(g, -110, -12, lerp(16, 118, rp), 3.2, alpha('#ef4444', (1 - rp) * 0.78 * clamp(pressureP)));
    }
    if (reboundP > 0.05) {
      for (let b = 0; b < 5; b++) {
        const bp = (t * 3.1 + b * 0.2) % 1;
        const rx = lerp(-180, 18, ease.power2In(bp));
        const ry = lerp(-16 + b * 8, 28 + b * 14, bp);
        glow(g, rx, ry, 24, '#ff4757', 0.55 * (1 - bp));
        g.strokeStyle = alpha('#ffd026', 0.9 * (1 - bp * 0.5)); g.lineWidth = 4;
        g.beginPath(); g.arc(rx, ry, 22, -0.75, 0.75); g.stroke();
      }
      // Highlight strained posterior pharyngeal wall impact spot
      glow(g, 24, 34, 48 * clamp(reboundP), '#ef4444', 0.65);
    }
  }

  // 8. Articulated Hand Pinching Nose & Mouth Shut when clampAmt > 0
  if (showClampFingers && clampAmt > 0.02) {
    const cEase = ease.power4Out(clamp(clampAmt));
    const px = lerp(-290, -214, cEase);
    g.save();
    g.fillStyle = linGrad(g, px - 28, -40, px + 18, 60, ['#1e293b', '#0b0912']);
    g.strokeStyle = '#ffaa00'; g.lineWidth = 2.6;
    // Curved pinching index finger + thumb on nose bridge + palm clamping lips
    rr(g, px - 14, -46, 30, 22, 10); g.fill(); g.stroke();
    rr(g, px - 22, 18, 34, 46, 12); g.fill(); g.stroke();
    // Glowing orange force contact points
    if (cEase > 0.75) {
      circle(g, -208, -22, 8, alpha('#ff4757', 0.7));
      circle(g, -196, 38, 8, alpha('#ff4757', 0.7));
    }
    g.restore();
  }

  g.restore();
}

/**
 * 4-Layer Histological Pharyngeal Wall Tear (Clinical Cross-Section — Zero Gore):
 * Squamous Mucosa -> Vascular Submucosa -> Muscular Constrictor Fascicles -> Fascia + Escaping Gas Pockets
 */
export function drawPharyngealWallTear(g, cx, cy, s = 1, t = 0, o = {}) {
  const { strain = 0, tear = 0 } = o;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const gap = ease.power3Out(clamp(tear)) * 68;
  const bow = Math.sin(clamp(strain) * Math.PI * 0.5) * 28;

  // Clip rounded clinical histology card frame
  rr(g, -340, -250, 680, 500, 32);
  g.fillStyle = '#070c18'; g.fill();
  g.strokeStyle = tear > 0.2 ? '#ef4444' : '#38bdf8'; g.lineWidth = 3.5; g.stroke();
  g.save(); rr(g, -338, -248, 676, 496, 30); g.clip();

  // Left Airway Lumen w/ intense high-pressure pulsing cyan/crimson wave front
  glow(g, -170, 0, 260, tear > 0.2 ? '#ef4444' : '#38bdf8', 0.28 + 0.22 * Math.sin(t * 14));

  // Draw Upper and Lower Split Halves of the 4 Histological Wall Layers
  for (const half of [-1, 1]) {
    const dy = half * gap;
    const edgeY = dy + (half === -1 ? -6 : 6);
    const yStart = half === -1 ? -255 : edgeY;
    const yEnd = half === -1 ? edgeY : 255;

    // Layer 4: Outer Retropharyngeal Fascia (Right side `x: 110..240`)
    g.fillStyle = '#1e293b';
    g.fillRect(105 + bow * 0.4, yStart, 140, yEnd - yStart);
    // Layer 3: Pharyngeal Constrictor Muscle (`x: 10..105`) + striated sarcomere lines
    g.fillStyle = linGrad(g, 10, 0, 105, 0, ['#be123c', '#881337']);
    g.fillRect(10 + bow * 0.7, yStart, 98, yEnd - yStart);
    for (let fy = yStart + 10; fy < yEnd; fy += 14) {
      seg(g, [[16 + bow * 0.7, fy], [102 + bow * 0.5, fy + half * 4]], 2, 'rgba(253, 164, 175, 0.36)');
    }
    // Layer 2: Vascular Submucosa (`x: -36..10`) + coiled micro arterioles
    g.fillStyle = '#4c0519';
    g.fillRect(-36 + bow, yStart, 48, yEnd - yStart);
    // Layer 1: Squamous Mucosa Lining (`x: -64..-36`)
    g.fillStyle = '#fda4af';
    g.fillRect(-62 + bow, yStart, 26, yEnd - yStart);
  }

  // Fractured torn fiber bridges across gap
  if (tear > 0.05) {
    for (let i = 0; i < 6; i++) {
      const fx = -52 + i * 32 + bow * 0.6;
      seg(g, [[fx, -gap * 0.85], [fx + (i % 2 ? 12 : -10), -gap * 0.32]], 3, '#fecdd3');
      seg(g, [[fx + (i % 2 ? -8 : 10), gap * 0.32], [fx, gap * 0.85]], 3, '#fecdd3');
    }
    glow(g, 20, 0, 120, '#ef4444', 0.42);
    // Pressurized cyan air bubbles escaping THROUGH the tear right into the retropharyngeal fascia!
    const rB = rng(901);
    for (let b = 0; b < 14; b++) {
      const ph = clamp(tear * 1.4 - b * 0.05 + (t * 0.8 + rB()) * 0.35);
      const bx = lerp(-90, 265, (b * 0.14 + t * 0.75) % 1);
      const by = (rB() - 0.5) * (35 + bx * 0.55);
      const br = 5 + rB() * 11;
      circle(g, bx, by, br, alpha('#bae6fd', 0.42 * ph));
      ring(g, bx, by, br, 1.8, alpha('#7ee8ff', 0.85 * ph));
    }
  }

  g.restore();
  // Clean non-overlapping side tier labels strictly separated across lumen vs wall
  text(g, 'HIGH-PRESSURE LUMEN', -208, -212, { size: 19, font: FONTS.ui, weight: 900, color: '#7ee8ff' });
  text(g, 'PHARYNGEAL WALL', 175, -212, { size: 19, font: FONTS.ui, weight: 900, color: '#fda4af' });
  g.restore();
}

/**
 * Macro Photorealistic Eye Globe w/ Eyelid Folds, Lash Contour, Level-5 Tortuous Conjunctival Capillaries & Crimson Bleed
 */
export function drawEyeAnatomy(g, cx, cy, s = 1, t = 0, o = {}) {
  const { stressP = 0, ruptureP = 0 } = o;
  g.save(); g.translate(cx, cy); g.scale(s, s);

  glow(g, 0, 0, 320, ruptureP > 0.2 ? '#ef4444' : '#38bdf8', 0.16 + 0.14 * clamp(stressP));

  // Almond Orbital Eye Opening Clip (sclera + iris + eyelids)
  const traceEyeOpen = () => {
    g.beginPath();
    g.moveTo(-245, 8);
    g.bezierCurveTo(-130, -125, 130, -125, 245, 8);
    g.bezierCurveTo(130, 125, -130, 125, -245, 8);
    g.closePath();
  };

  // Realistic Anatomical Orbital Socket + Sculpted Upper/Lower Eyelid Creases (zero pill rectangle!)
  g.fillStyle = radGrad(g, 0, -10, 80, 320, ['rgba(30, 41, 59, 0.72)', 'rgba(15, 23, 42, 0.18)', 'rgba(15, 23, 42, 0)']);
  g.beginPath(); g.ellipse(0, 0, 320, 185, 0, 0, Math.PI * 2); g.fill();
  // Upper eyelid skin fold + delicate eyebrow arch
  g.strokeStyle = 'rgba(148, 163, 184, 0.45)'; g.lineWidth = 3.2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-252, -16); g.bezierCurveTo(-128, -168, 128, -168, 252, -16); g.stroke();
  g.beginPath(); g.moveTo(-235, 28); g.bezierCurveTo(-118, 148, 118, 148, 235, 28); g.stroke();
  // Fine subtle upper eyelashes along palpebral margin
  for (let i = -8; i <= 8; i++) {
    const lx = i * 24, ly = -88 + (i * i) * 1.15;
    seg(g, [[lx, ly], [lx + i * 2.5, ly - 24]], 2.2, '#0b101d');
  }

  g.save(); traceEyeOpen(); g.clip();
  // 1. Porcelaneous 3D Sclera Sphere
  const scG = radGrad(g, -28, -24, 14, 245, ['#ffffff', '#e2e8f0', '#94a3b8']);
  g.fillStyle = scG; g.fillRect(-260, -145, 520, 290);

  // 2. Medial Lacrimal Caruncle (pink inner corner fold)
  circle(g, -226, 8, 28, '#fb7185');

  // 3. Tortuous Level-5 Episcleral/Conjunctival Vascular Trees from Lateral & Medial Canthi!
  const rand = rng(404);
  const vSpike = clamp(stressP);
  drawCurvedBranch(g, -238, -6, 0.08, 44, 3.2, 5, '#dc2626', '#f87171', rand, vSpike);
  drawCurvedBranch(g, -234, 28, -0.25, 42, 3.0, 5, '#dc2626', '#f87171', rand, vSpike);
  drawCurvedBranch(g, 242, -14, Math.PI - 0.14, 48, 3.4, 5, '#dc2626', '#f87171', rand, vSpike);
  drawCurvedBranch(g, 236, 32, Math.PI + 0.28, 44, 3.1, 5, '#dc2626', '#f87171', rand, vSpike);

  // 4. Spreading Subconjunctival Hemorrhage Crimson Blotch when capillaries snap (`ruptureP > 0.05`)
  if (ruptureP > 0.03) {
    const bleed = ease.power3Out(clamp(ruptureP));
    const hx = 148, hy = 8, hr = lerp(12, 92, bleed);
    const hg = radGrad(g, hx, hy, 4, hr, ['rgba(185, 28, 28, 0.94)', 'rgba(220, 38, 38, 0.82)', 'rgba(239, 68, 68, 0)']);
    circle(g, hx, hy, hr, hg);
    circle(g, -145, 22, hr * 0.55, radGrad(g, -145, 22, 2, hr * 0.55, ['rgba(185, 28, 28, 0.85)', 'rgba(239, 68, 68, 0)']));
    if (bleed < 0.75) ring(g, hx, hy, lerp(8, 52, bleed), 3, alpha('#fde047', (1 - bleed) * 0.9));
  }

  // 5. Crisp Limbus Ring + 24-Fiber Radial Iris Stroma + Constricted Pupil + Wet Specular Glint
  circle(g, 0, 2, 96, '#082f49');
  const irisG = radGrad(g, 0, 2, 28, 92, ['#38bdf8', '#0284c7', '#0c4a6e']);
  circle(g, 0, 2, 90, irisG);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    seg(g, [[Math.cos(a) * 32, 2 + Math.sin(a) * 32], [Math.cos(a) * 86, 2 + Math.sin(a) * 86]], i % 2 ? 1.6 : 1.0, alpha('#bae6fd', i % 2 ? 0.38 : 0.20));
  }
  ring(g, 0, 2, 48, 2.2, alpha('#e0f2fe', 0.35));
  circle(g, 0, 2, 34, '#03050a');
  circle(g, 28, -28, 15, 'rgba(255, 255, 255, 0.88)');
  circle(g, -22, 32, 6, 'rgba(255, 255, 255, 0.45)');

  g.fillStyle = linGrad(g, 0, -130, 0, -45, ['rgba(2, 6, 16, 0.55)', 'rgba(2, 6, 16, 0)']);
  g.fillRect(-260, -135, 520, 95);
  g.restore();

  traceEyeOpen();
  g.strokeStyle = '#ffaa00'; g.lineWidth = 3.5; g.stroke();
  g.restore();
}

/**
 * Cranial Cerebrovascular Arterial Tree (True Sagittal Cranio-Cervical Profile + Scalloped Gyri Folds + Circle of Willis)
 */
export function drawCranialArteries(g, cx, cy, s = 1, t = 0, o = {}) {
  const { spikeP = 0 } = o;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const pulse = 0.5 + 0.5 * Math.sin(t * 16);
  const lwMult = 1 + clamp(spikeP) * (0.45 + 0.35 * pulse);

  glow(g, 0, -10, 320, '#ef4444', 0.16 + 0.25 * clamp(spikeP));

  // True Anatomical Lateral Head & Occipital Skull Silhouette (brow -> nose ridge -> chin -> cervical neck)
  g.fillStyle = linGrad(g, -180, -220, 180, 180, ['rgba(15, 23, 42, 0.88)', 'rgba(30, 41, 59, 0.55)']);
  g.strokeStyle = 'rgba(126, 232, 255, 0.65)'; g.lineWidth = 3;
  g.beginPath();
  g.moveTo(45, -245);
  g.bezierCurveTo(-110, -248, -195, -185, -192, -88); // smooth brow -> temple
  g.lineTo(-212, -32); g.quadraticCurveTo(-208, -12, -192, -6); // nose bridge
  g.lineTo(-185, 52); g.quadraticCurveTo(-175, 95, -110, 108); // jaw & chin
  g.lineTo(-44, 120); g.lineTo(-56, 212); // anterior neck
  g.lineTo(78, 212); g.quadraticCurveTo(88, 130, 138, 86); // posterior neck -> occipital base
  g.bezierCurveTo(220, 38, 235, -102, 168, -198); // occipital vault
  g.quadraticCurveTo(120, -245, 45, -245);
  g.closePath();
  g.fill(); g.stroke();

  // Scalloped Folded Cerebral Cortex Gyri & Sulci + Striated Cerebellum Folia
  g.fillStyle = 'rgba(168, 112, 138, 0.22)';
  g.strokeStyle = 'rgba(244, 182, 210, 0.42)'; g.lineWidth = 2.2;
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const wob = 8 * Math.sin(i * 3.1);
    const px = 14 + Math.cos(a) * (174 + wob), py = -62 + Math.sin(a) * (134 + wob * 0.7);
    i === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
  }
  g.closePath(); g.fill(); g.stroke();
  // Sulci folds inside cortex
  for (const [fx, fy, fw] of [[-95, -110, 58], [-20, -142, 65], [75, -115, 62], [115, -45, 52], [-105, -35, 48]]) {
    g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + fw * 0.5, fy - 18, fx + fw, fy + 6); g.stroke();
  }
  // Cerebellum w/ folia stripes (bottom-right occipital fossa)
  g.fillStyle = 'rgba(140, 86, 114, 0.28)';
  g.beginPath(); g.ellipse(98, 52, 56, 36, -0.25, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let f = -18; f <= 18; f += 9) seg(g, [[56, 52 + f], [140, 44 + f]], 1.2, 'rgba(244, 182, 210, 0.35)');

  // Bilateral Internal Carotids -> Circle of Willis -> Recursive Cerebral Arterial Trees
  const rand = rng(606);
  g.strokeStyle = '#dc2626'; g.lineWidth = 7 * lwMult; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-8, 208); g.quadraticCurveTo(-12, 95, 2, 16); g.stroke();
  g.beginPath(); g.moveTo(26, 208); g.quadraticCurveTo(28, 95, 16, 16); g.stroke();
  ring(g, 9, -2, 26, 5.2 * lwMult, '#ef4444');

  drawCurvedBranch(g, 9, -24, -Math.PI * 0.5, 48, 4.4 * lwMult, 5, '#ef4444', '#fca5a5', rand, spikeP);
  drawCurvedBranch(g, 32, -8, -0.35, 56, 4.6 * lwMult, 5, '#ef4444', '#fca5a5', rand, spikeP);
  drawCurvedBranch(g, -15, -8, Math.PI + 0.38, 54, 4.4 * lwMult, 5, '#ef4444', '#fca5a5', rand, spikeP);
  drawCurvedBranch(g, 24, 24, 0.45, 38, 3.4 * lwMult, 4, '#ef4444', '#fca5a5', rand, spikeP);

  if (spikeP > 0.1) {
    for (let i = 0; i < 3; i++) {
      const rp = (t * 2.4 + i * 0.33) % 1;
      ring(g, 9, -2, lerp(20, 145, rp), 3.5, alpha('#ffd026', (1 - rp) * clamp(spikeP) * 0.9));
    }
  }
  g.restore();
}
