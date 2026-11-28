// scenes/sets/_chamber_props.js — Anechoic chamber architecture + multi-layer auditory & respiratory anatomy
import { E, clamp, lerp, prog, ease, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';

/** Full anechoic chamber backdrop with 3D-shaded fiberglass wedges & suspended wire-mesh floor at floorY. */
export function drawAnechoicChamber(g, t, o = {}) {
  const { floorY = E.H * 0.78, doorOpen = 0, pulseWave = 0, tilt = 0 } = o;
  g.save();
  if (tilt) { g.translate(E.W / 2, E.H / 2); g.rotate(tilt); g.translate(-E.W / 2, -E.H / 2); }
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#070914', '#101528', '#080b16']);
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

  // Back wall repeating pyramid wedge grid
  const cols = 8, rows = 10, bw = E.W / cols, bh = (floorY - 120) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * bw, wy = 120 + r * bh;
      const alt = (r + c) % 2 === 0;
      const baseCol = alt ? '#1a2038' : '#14192e';
      const litCol = alt ? '#283254' : '#1e2642';
      poly(g, [[wx, wy], [wx + bw, wy], [wx + bw * 0.5, wy + bh * 0.5]], litCol);
      poly(g, [[wx, wy], [wx + bw * 0.5, wy + bh * 0.5], [wx, wy + bh]], baseCol);
      poly(g, [[wx + bw, wy], [wx + bw, wy + bh], [wx + bw * 0.5, wy + bh * 0.5]], '#0d1120');
      poly(g, [[wx, wy + bh], [wx + bw * 0.5, wy + bh * 0.5], [wx + bw, wy + bh]], '#11162a');
    }
  }

  // Left & Right projecting fiberglass wedge teeth
  for (let i = 0; i < 11; i++) {
    const wy = 140 + i * 125;
    poly(g, [[-80, wy], [95, wy + 45], [-80, wy + 90]], i % 2 ? '#232c4a' : '#1a223b');
    poly(g, [[-80, wy + 45], [95, wy + 45], [-80, wy + 90]], '#0e1222');
    poly(g, [[E.W + 80, wy], [E.W - 95, wy + 45], [E.W + 80, wy + 90]], i % 2 ? '#232c4a' : '#1a223b');
    poly(g, [[E.W + 80, wy + 45], [E.W - 95, wy + 45], [E.W + 80, wy + 90]], '#0e1222');
  }

  // Optional glowing vault door at rear center
  if (doorOpen > 0.01) {
    const dw = 230 * doorOpen, dh = 410;
    glow(g, E.W / 2, floorY - dh / 2, 340 * doorOpen, '#ffc68a', 0.45 * doorOpen);
    rr(g, E.W / 2 - dw / 2, floorY - dh, dw, dh, 8);
    g.fillStyle = linGrad(g, 0, floorY - dh, 0, floorY, ['#fff4dc', '#ffc68a']);
    g.fill();
  }

  // Acoustic shockwave pulse rippling across chamber if active
  if (pulseWave > 0) {
    ring(g, E.W / 2, floorY - 220, lerp(80, 620, pulseWave), 5 * (1 - pulseWave) + 1.5, alpha('#ef4444', 0.55 * (1 - pulseWave)));
  }

  // Sub-floor acoustic wedge pit + suspended steel wire-mesh deck at floorY
  g.fillStyle = '#070a14';
  g.fillRect(-E.W, floorY, E.W * 3, E.H);
  for (let i = 0; i < 9; i++) {
    const px = i * 135;
    poly(g, [[px, floorY + 180], [px + 67, floorY + 28], [px + 135, floorY + 180]], '#13182b');
  }
  // Wire-mesh floor beams & crosshatch grating
  g.fillStyle = '#202840'; g.fillRect(-E.W, floorY - 6, E.W * 3, 12);
  seg(g, [[-E.W, floorY - 6], [E.W * 2, floorY - 6]], 2.5, 'rgba(148, 163, 184, 0.45)');
  for (let x = 0; x <= E.W; x += 48) seg(g, [[x, floorY], [x - 40, floorY + 120]], 1.5, 'rgba(148, 163, 184, 0.16)');
  // Top editorial vignette fade so Header Tier (Y=215) stays ultra-crisp above wedges
  g.fillStyle = linGrad(g, 0, 100, 0, 400, ['rgba(7,9,20,0.92)', 'rgba(7,9,20,0)']);
  g.fillRect(-E.W, 0, E.W * 3, 410);
  g.restore();
}

/** Macro acoustic fiberglass wedges absorbing incoming soundwaves to zero. */
export function drawWedgeAbsorption(g, t, o = {}) {
  const { cx = E.W / 2, cy = 920 } = o;
  // Right-side interlocking acoustic foam wedge peaks
  for (let i = -3; i <= 3; i++) {
    const wy = cy + i * 140;
    poly(g, [[cx + 420, wy - 70], [cx + 50, wy], [cx + 420, wy + 70]], '#222b48');
    poly(g, [[cx + 420, wy], [cx + 50, wy], [cx + 420, wy + 70]], '#12182b');
    seg(g, [[cx + 50, wy], [cx + 420, wy - 70]], 2, 'rgba(126,232,255,0.22)');
  }
  // Incoming soundwave crests hitting wedges and decaying cleanly to zero
  for (let k = 0; k < 4; k++) {
    const ph = (t * 0.9 + k * 0.25) % 1;
    const wx = lerp(120, cx + 190, ph);
    const amp = ph < 0.65 ? 1 : clamp(1 - (ph - 0.65) / 0.35);
    const col = ph < 0.65 ? '#ffc68a' : '#7ee8ff';
    if (amp > 0.03) {
      g.strokeStyle = alpha(col, 0.85 * amp);
      g.lineWidth = 6 * amp + 1;
      g.beginPath();
      g.arc(wx - 90, cy, 90, -0.55, 0.55);
      g.stroke();
    }
  }
}

/** Multi-layer anatomical human lungs + trachea rings + primary/secondary bronchioles + pleural friction. */
export function drawAnatomicalLungs(g, t, o = {}) {
  const { x = E.W / 2, y = 840, s = 1, friction = 0.7 } = o;
  const breath = 1 + Math.sin(t * 2.8) * 0.055;
  g.save(); g.translate(x, y); g.scale(s * breath, s * breath);
  glow(g, 0, 20, 220, '#38bdf8', 0.2);
  // Trachea with cartilaginous C-rings
  rr(g, -18, -210, 36, 128, 10); g.fillStyle = '#1e293b'; g.fill();
  g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.stroke();
  for (let ry = -196; ry <= -96; ry += 18) seg(g, [[-15, ry], [15, ry]], 4, '#cbd5e1');

  // Left & Right sculpted pleural lobes
  for (const dir of [-1, 1]) {
    g.save(); g.scale(dir, 1);
    const pGrad = linGrad(g, 25, -135, 195, 145, ['#1e40af', '#0f2952']);
    g.fillStyle = pGrad; g.strokeStyle = '#7ee8ff'; g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(24, -108);
    g.bezierCurveTo(66, -152, 146, -120, 174, -22);
    g.bezierCurveTo(196, 62, 188, 134, 152, 154);
    g.quadraticCurveTo(96, 166, 36, 126);
    g.bezierCurveTo(20, 62, 14, -44, 24, -108);
    g.closePath(); g.fill(); g.stroke();
    // Fissure line separating upper & lower lobes
    g.strokeStyle = 'rgba(126, 232, 255, 0.32)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(32, 26); g.quadraticCurveTo(106, -12, 174, 22); g.stroke();
    // Bronchial tree branches inside lobe
    g.strokeStyle = '#bae6fd'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(12, -92); g.quadraticCurveTo(56, -42, 92, 18); g.stroke();
    g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(56, -42); g.quadraticCurveTo(104, -56, 134, -36); g.stroke();
    g.beginPath(); g.moveTo(74, -12); g.quadraticCurveTo(118, 22, 138, 68); g.stroke();
    g.beginPath(); g.moveTo(92, 18); g.quadraticCurveTo(84, 72, 68, 114); g.stroke();
    // High-frequency acoustic sandpaper friction sparks on expansion
    if (friction > 0.2) {
      const r = rng(404 + dir);
      for (let k = 0; k < 6; k++) {
        const sx = 54 + r() * 98, sy = -68 + r() * 175;
        const on = Math.sin(t * 28 + k * 2.1) > 0.2;
        if (on) circle(g, sx, sy, 4.5, '#ffc68a');
      }
    }
    g.restore();
  }
  g.restore();
}

/** Multi-layer auditory anatomy: Pinna -> Ear Canal -> Eardrum -> Ossicles -> Spiral Cochlea -> Auditory Nerve. */
export function drawAuditoryAnatomy(g, t, o = {}) {
  const { x = E.W / 2, y = 890, s = 1, gain = 0.2, active = true } = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  glow(g, 60, 0, 240, gain > 0.5 ? '#ef4444' : '#7ee8ff', 0.22);

  // Outer ear pinna + auditory canal cutaway
  g.strokeStyle = '#e2ecff'; g.lineWidth = 4; g.fillStyle = 'rgba(30, 46, 86, 0.35)';
  g.beginPath();
  g.moveTo(-220, -110);
  g.bezierCurveTo(-290, -135, -310, 10, -245, 78);
  g.bezierCurveTo(-225, 102, -195, 72, -195, 22);
  g.lineTo(-74, 24); g.lineTo(-74, -22); g.lineTo(-205, -24);
  g.quadraticCurveTo(-210, -78, -220, -110);
  g.fill(); g.stroke();

  // Eardrum (tympanic membrane) vibrating subtly
  const vib = active ? Math.sin(t * 36) * (2 + 5 * gain) : 0;
  g.strokeStyle = '#ffc68a'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-74, -34); g.quadraticCurveTo(-66 + vib, 0, -74, 34); g.stroke();

  // Middle ear ossicles (malleus, incus, stapes)
  seg(g, [[-68 + vib, -4], [-34, -22], [-14, 4], [14, -4]], 5, '#e2e8f0');

  // Spiral Cochlea (2.5-turn snail shell)
  const cx = 86, cy = 8;
  g.strokeStyle = gain > 0.5 ? '#ff8a5c' : '#7ee8ff'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 4.4;
    const rad = lerp(68, 8, i / 80);
    const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.stroke();

  // Semicircular vestibular balance canals above cochlea
  for (const ang of [-0.5, 0.1, 0.7]) {
    g.save(); g.translate(cx - 24, cy - 58); g.rotate(ang);
    g.strokeStyle = 'rgba(126, 232, 255, 0.65)'; g.lineWidth = 5;
    g.beginPath(); g.arc(0, 0, 34, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
    g.restore();
  }

  // Auditory nerve bundle exiting right toward temporal cortex + traveling signal pulses
  const nerveCol = gain > 0.5 ? '#ef4444' : '#7ee8ff';
  seg(g, [[cx + 55, cy - 10], [cx + 220, cy - 32]], 10, alpha(nerveCol, 0.75));
  if (active) {
    for (let k = 0; k < 4; k++) {
      const ph = (t * (0.9 + gain * 1.4) + k * 0.25) % 1;
      circle(g, lerp(cx + 55, cx + 220, ph), lerp(cy - 10, cy - 32, ph), 7, '#fde047');
    }
  }
  g.restore();
}

/** Precision acoustic dB dial with inscribed chord-safe readout pill. */
export function drawAcousticMeter(g, t, o = {}) {
  const { x = E.W / 2, y = 860, r = 240, db = -20.6, start = 0.2 } = o;
  const p = ease.expoOut(prog(t, start, start + 1.5));
  const curDb = lerp(42, db, p);
  const norm = clamp((curDb + 25) / 70);
  glow(g, x, y, r * 1.65, curDb < 0 ? '#7ee8ff' : '#ffc68a', 0.28);
  circle(g, x, y, r, 'rgba(11, 16, 30, 0.94)');
  ring(g, x, y, r, 4, 'rgba(148, 180, 255, 0.25)');
  // Colored arc gauge
  const a0 = Math.PI * 0.78, sweep = Math.PI * 1.44 * norm;
  g.strokeStyle = curDb < 0 ? '#7ee8ff' : '#ffc68a';
  g.lineWidth = 18; g.lineCap = 'round';
  g.beginPath(); g.arc(x, y, r - 28, a0, a0 + Math.max(0.06, sweep)); g.stroke();
  // 0 dB human hearing threshold tick mark
  const zA = a0 + Math.PI * 1.44 * (25 / 70);
  seg(g, [[x + Math.cos(zA) * (r - 48), y + Math.sin(zA) * (r - 48)], [x + Math.cos(zA) * (r - 8), y + Math.sin(zA) * (r - 8)]], 4, '#ef4444');
  // Needle
  const na = a0 + sweep;
  seg(g, [[x, y], [x + Math.cos(na) * (r - 58), y + Math.sin(na) * (r - 58)]], 7, '#ffd47e');
  circle(g, x, y, 16, '#ffd47e');
  // Chord-safe inscribed pill below center (never crosses dial ring)
  rr(g, x - 125, y + 54, 250, 62, 16); g.fillStyle = '#070b14'; g.fill();
  g.strokeStyle = curDb < 0 ? '#7ee8ff' : '#ffc68a'; g.lineWidth = 3; g.stroke();
  text(g, `${curDb.toFixed(1)} dBA`, x, y + 85, { size: 36, font: FONTS.ui, weight: 900, color: '#fff' });
}
