// Custom micro-detailed assets for silent-cure-pill
// Deterministic rendering: rng(seed) only, zero Math.random()

import { FONTS, clamp, lerp, rng, text, circle, ring, rr, seg, linGrad, radGrad, alpha } from '/engine/core.js';
import { blinkAt, POSES } from '/engine/rig2d.js';
import { drawMotherBigFace } from '/shared_assets/cast/mother_CANONICAL.js';

/**
 * 3D Glossy White Cure Pill with macro scratch & carved "YOU" (never user's real name)
 */
export function drawGlowPill(g, cx, cy, s = 1, t = 0, o = {}) {
  const { flipP = 0, showScratch = true, label = 'YOU', auraColor = '#7ee8ff' } = o;
  g.save();
  g.translate(cx, cy);
  const scaleX = Math.cos(flipP * Math.PI);
  g.scale(s * (Math.abs(scaleX) < 0.12 ? 0.12 : Math.abs(scaleX)), s);
  g.rotate(-0.22 + Math.sin(t * 2) * 0.03);

  const aura = radGrad(g, 0, 0, 20, 210, [alpha(auraColor, 0.38), alpha(auraColor, 0.1), 'rgba(0,0,0,0)']);
  circle(g, 0, 0, 210, aura);

  const pw = 240, ph = 96;
  const bodyGrad = linGrad(g, 0, -ph / 2, 0, ph / 2, ['#ffffff', '#e2e8f0', '#94a3b8']);
  g.fillStyle = bodyGrad;
  g.strokeStyle = '#cbd5e1';
  g.lineWidth = 3;
  rr(g, -pw / 2, -ph / 2, pw, ph, ph / 2);
  g.fill(); g.stroke();

  g.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -ph / 2 + 4); g.lineTo(0, ph / 2 - 4); g.stroke();

  g.fillStyle = 'rgba(255, 255, 255, 0.72)';
  rr(g, -pw * 0.40, -ph * 0.34, pw * 0.80, ph * 0.16, 8);
  g.fill();

  if (flipP > 0.5) {
    g.shadowColor = '#ef4444';
    g.shadowBlur = 14;
    text(g, label, 0, 4, { size: 42, weight: 900, color: '#ef4444', align: 'center', font: FONTS.title, spacing: 6 });
    g.shadowBlur = 0;
  } else if (showScratch) {
    g.strokeStyle = '#475569';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(32, -10); g.lineTo(58, 12);
    g.moveTo(42, -14); g.lineTo(52, 16);
    g.stroke();
  }
  g.restore();
}

/**
 * Micro-detailed ICU Hospital Room:
 * - Bedside Vital-Signs ECG Monitor on rolling stand + glowing BPM screen
 * - IV Stand + Infusion Pump w/ LED + saline bag + curved IV tubing
 * - Oxygen cylinder & wall gauge + bedside table w/ warm lamp & family photo
 * - Full uncropped reclining hospital bed w/ backrest, side rail, blanket & Mother resting comfortably
 */
export function drawHospitalRoom(g, W, H, GY, t, o = {}) {
  const { momInBed = true, momExpr = 'loving', momTalk = 0, alarmRed = 0, bpm = 72 } = o;

  // Cold ICU wall gradient + subtle panel wainscot
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#060d1a', '#0c182c', '#122440']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = 'rgba(30, 41, 59, 0.45)';
  g.fillRect(-100, GY - 260, W + 200, 260);
  g.strokeStyle = 'rgba(100, 116, 139, 0.25)';
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(-100, GY - 260); g.lineTo(W + 200, GY - 260); g.stroke();

  if (alarmRed > 0.05) {
    g.fillStyle = `rgba(239, 68, 68, ${0.14 * alarmRed * (0.5 + 0.5 * Math.sin(t * 8))})`;
    g.fillRect(-100, -100, W + 200, H + 200);
  }

  // ICU frosted window + soft moonlight shafts
  g.save();
  g.fillStyle = '#0f2947';
  g.strokeStyle = '#334155';
  g.lineWidth = 5;
  rr(g, 90, 380, 290, 380, 12); g.fill(); g.stroke();
  for (let by = 415; by < 745; by += 38) {
    g.strokeStyle = 'rgba(148, 163, 184, 0.24)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(98, by); g.lineTo(372, by); g.stroke();
  }
  g.restore();

  // Wall Medical Gas / Oxygen Panel behind bed
  g.fillStyle = '#1e293b';
  g.strokeStyle = '#475569';
  g.lineWidth = 2.5;
  rr(g, 620, GY - 510, 250, 72, 8); g.fill(); g.stroke();
  circle(g, 665, GY - 474, 14, '#22c55e');
  circle(g, 720, GY - 474, 14, '#38bdf8');
  rr(g, 765, GY - 492, 80, 36, 4); g.fillStyle = '#0f172a'; g.fill();
  text(g, 'O2 · ICU', 805, GY - 473, { size: 16, weight: 800, color: '#7ee8ff', align: 'center', font: FONTS.ui });

  // Floor
  g.fillStyle = '#0b1322';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  g.strokeStyle = '#1e293b';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(-100, GY); g.lineTo(W + 200, GY); g.stroke();

  // IV Stand + Saline Bag + Digital Infusion Pump
  const ivX = 165;
  g.strokeStyle = '#94a3b8';
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(ivX, GY); g.lineTo(ivX, GY - 590); g.lineTo(ivX + 46, GY - 590); g.stroke();
  g.beginPath(); g.moveTo(ivX - 35, GY); g.lineTo(ivX + 35, GY); g.stroke();
  // Saline bag
  g.fillStyle = 'rgba(126, 232, 255, 0.35)';
  g.strokeStyle = '#bae6fd';
  g.lineWidth = 2.5;
  rr(g, ivX + 26, GY - 575, 38, 76, 8); g.fill(); g.stroke();
  // Infusion Pump box on pole
  g.fillStyle = '#1e293b';
  g.strokeStyle = '#64748b';
  rr(g, ivX - 28, GY - 390, 56, 78, 8); g.fill(); g.stroke();
  g.fillStyle = '#0f172a';
  rr(g, ivX - 20, GY - 380, 40, 26, 4); g.fill();
  circle(g, ivX + 12, GY - 332, 4, '#22ff99');

  // Bedside Vital-Signs ECG Monitor on rolling stand (between bed & wall)
  const monX = 505;
  const monY = GY - 420;
  g.strokeStyle = '#64748b';
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(monX, GY); g.lineTo(monX, monY + 95); g.stroke();
  g.fillStyle = '#1e293b';
  g.strokeStyle = '#475569';
  g.lineWidth = 3;
  rr(g, monX - 78, monY - 58, 156, 114, 10); g.fill(); g.stroke();
  g.fillStyle = '#050b14';
  rr(g, monX - 66, monY - 46, 132, 76, 6); g.fill();
  // Mini sweeping ECG line
  g.strokeStyle = alarmRed > 0.3 ? '#ef4444' : '#22ff99';
  g.lineWidth = 2.5;
  g.beginPath();
  for (let px = 0; px <= 120; px += 4) {
    const ph = ((px / 120) + t * 0.7) % 1;
    const spike = (ph > 0.45 && ph < 0.55) ? Math.sin((ph - 0.45) * 31.4) * -22 : 0;
    const yy = monY - 8 + spike;
    if (px === 0) g.moveTo(monX - 60 + px, yy);
    else g.lineTo(monX - 60 + px, yy);
  }
  g.stroke();
  text(g, `${bpm} BPM`, monX + 26, monY - 34, { size: 15, weight: 800, color: alarmRed > 0.3 ? '#ef4444' : '#22ff99', align: 'center', font: FONTS.ui });

  // Hospital Bed (uncropped reclining position, right side x=470..985)
  if (momInBed) {
    const bx = 470;
    const by = GY - 195;
    // Frame & wheels
    g.fillStyle = '#475569';
    g.fillRect(bx + 25, GY - 140, 18, 140);
    g.fillRect(bx + 475, GY - 140, 18, 140);
    circle(g, bx + 34, GY - 10, 12, '#334155');
    circle(g, bx + 484, GY - 10, 12, '#334155');
    // Headboard & footboard
    g.fillStyle = '#334155';
    rr(g, bx + 455, by - 145, 52, 220, 10); g.fill();
    rr(g, bx, by - 45, 24, 120, 8); g.fill();
    // Reclined mattress + soft pillow
    g.fillStyle = '#e2e8f0';
    rr(g, bx + 18, by, 450, 56, 12); g.fill();

    // Mother reclining comfortably on angled backrest pillow (FULL upper body visible, zero cropping!)
    g.save();
    // Backrest cushion
    g.fillStyle = '#f8fafc';
    g.beginPath();
    g.moveTo(bx + 310, by);
    g.lineTo(bx + 455, by - 125);
    g.lineTo(bx + 455, by);
    g.closePath();
    g.fill();

    // Mother reclining upper torso + head (warm rose cardigan + cream collar)
    drawMotherBigFace(g, bx + 360, by - 115, 50, {
      expr: momExpr, talk: momTalk, blink: blinkAt(t), rimColor: '#ffc68a', tear: momExpr === 'bittersweet'
    });
    g.restore();

    // Soft folded hospital blanket over her waist/legs (never cutting her face/shoulders)
    g.fillStyle = '#1e40af';
    rr(g, bx + 22, by - 18, 315, 86, 16); g.fill();
    g.fillStyle = '#dbeafe';
    rr(g, bx + 295, by - 18, 42, 86, 8); g.fill();

    // Metal hospital side rail
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 4;
    rr(g, bx + 95, by - 46, 180, 52, 10); g.stroke();
  }
}

/**
 * Warm golden family dinner memory scene
 */
export function drawDinnerMemory(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, ['#1c1108', '#331d0c', '#452610']);
  g.fillRect(-100, -100, W + 200, H + 200);

  g.strokeStyle = '#78350f';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(W * 0.5, 0); g.lineTo(W * 0.5, 420); g.stroke();
  g.fillStyle = '#f59e0b';
  g.beginPath();
  g.moveTo(W * 0.5 - 90, 480); g.lineTo(W * 0.5 + 90, 480);
  g.lineTo(W * 0.5 + 35, 420); g.lineTo(W * 0.5 - 35, 420);
  g.closePath(); g.fill();

  const cone = linGrad(g, W * 0.5, 480, W * 0.5, GY, ['rgba(251, 191, 36, 0.34)', 'rgba(251, 191, 36, 0.02)']);
  g.fillStyle = cone;
  g.beginPath();
  g.moveTo(W * 0.5 - 88, 480); g.lineTo(W * 0.5 + 88, 480);
  g.lineTo(W * 0.5 + 420, GY); g.lineTo(W * 0.5 - 420, GY);
  g.closePath(); g.fill();

  g.fillStyle = '#241409';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  g.fillStyle = '#78350f';
  rr(g, 220, GY - 180, 640, 32, 8); g.fill();
  g.fillRect(260, GY - 150, 26, 150);
  g.fillRect(794, GY - 150, 26, 150);

  for (const px of [380, 680]) {
    g.fillStyle = '#f8fafc';
    g.beginPath(); g.ellipse(px, GY - 184, 54, 12, 0, 0, Math.PI * 2); g.fill();
  }
}
