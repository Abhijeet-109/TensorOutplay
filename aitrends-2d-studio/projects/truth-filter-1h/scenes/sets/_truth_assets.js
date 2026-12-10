import { E, S, clamp, lerp, ease, rr, seg, circle, ring, text, FONTS } from '/engine/core.js';

export function drawTruthAppPhone(g, cx, cy, scale, lt, opts = {}) {
  const {
    targetName = 'JAKE',
    timerStr = '60:00',
    locked = false,
    danger = false,
    promptMode = false,
    statusLabel = 'TRUTH FILTER v1.0',
    bottomLabel = null,
  } = opts;

  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);

  const pw = 360, ph = 660;
  const accent = danger ? '#ef4444' : promptMode ? '#fbbf24' : '#38bdf8';
  const accentSoft = danger ? 'rgba(239,68,68,0.22)' : promptMode ? 'rgba(251,191,36,0.22)' : 'rgba(56,189,248,0.22)';

  // Outer ambient glow
  const glow = g.createRadialGradient(0, 0, 60, 0, 0, 380);
  glow.addColorStop(0, accentSoft);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, 380, 0, Math.PI * 2); g.fill();

  // Chassis
  rr(g, -pw / 2 - 8, -ph / 2 - 8, pw + 16, ph + 16, 48);
  g.fillStyle = '#1e293b'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 3; g.stroke();

  // Screen
  rr(g, -pw / 2, -ph / 2, pw, ph, 40);
  g.fillStyle = '#070b18'; g.fill();
  g.strokeStyle = accent; g.lineWidth = 2.5; g.stroke();

  // Dynamic Island
  rr(g, -54, -ph / 2 + 16, 108, 24, 12);
  g.fillStyle = '#02040a'; g.fill();

  // App header
  text(g, statusLabel, 0, -ph / 2 + 78, { size: 18, weight: 800, color: accent, align: 'center', font: FONTS.ui });

  // Central Radar / Voice-Truth Ring
  const pulseR = 104 + Math.sin(lt * (danger ? 10 : 4)) * 7;
  ring(g, 0, -55, pulseR + 22, 2, accentSoft);
  ring(g, 0, -55, pulseR, 5, accent);
  circle(g, 0, -55, 86, '#0f172a');

  // Waveform bars inside ring
  for (let i = -4; i <= 4; i++) {
    const h = 16 + Math.abs(Math.sin(lt * 8 + i * 0.9)) * 42;
    rr(g, i * 13 - 3.5, -55 - h / 2, 7, h, 3.5);
    g.fillStyle = accent; g.fill();
  }

  // Target Pill
  rr(g, -130, 82, 260, 56, 14);
  g.fillStyle = '#111a2e'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1.5; g.stroke();
  text(g, promptMode ? "WHO'S NEXT?" : `TARGET: ${targetName}`, 0, 118, { size: 24, weight: 900, color: '#f8fafc', align: 'center', font: FONTS.ui });

  // Timer readout
  text(g, timerStr, 0, 198, { size: 54, weight: 900, color: danger ? '#f87171' : '#ffffff', align: 'center', font: FONTS.title });

  // Bottom Status / Lock Button
  rr(g, -130, 232, 260, 54, 27);
  g.fillStyle = locked ? 'rgba(239,68,68,0.18)' : 'rgba(34,255,153,0.16)';
  g.fill();
  g.strokeStyle = locked ? '#ef4444' : '#22ff99';
  g.lineWidth = 2; g.stroke();
  text(g, bottomLabel || (locked ? 'CANNOT CANCEL' : 'ACTIVE • 1 HOUR'), 0, 267, {
    size: 20, weight: 900, color: locked ? '#fca5a5' : '#86efac', align: 'center', font: FONTS.ui
  });

  g.restore();
}

export function drawOfficeCubicleSet(g, W, H, GY, lt) {
  // Architectural office gradient
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a0f1f');
  bg.addColorStop(0.65, '#131d36');
  bg.addColorStop(1, '#070a14');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Recessed ceiling light fixtures
  for (let i = 0; i < 3; i++) {
    const lx = 180 + i * 320;
    rr(g, lx - 90, 80, 180, 14, 7);
    g.fillStyle = 'rgba(186,230,253,0.22)'; g.fill();
  }

  // Office glass partition & mullions
  g.fillStyle = 'rgba(30,41,59,0.55)';
  g.fillRect(60, 380, W - 120, GY - 380);
  g.strokeStyle = '#334155'; g.lineWidth = 6;
  g.strokeRect(60, 380, W - 120, GY - 380);
  for (let x = 300; x < W - 120; x += 240) {
    seg(g, [[x, 380], [x, GY]], 4, '#334155');
  }

  // Office Desk on right side
  const dx = 660, dw = 340, dh = 140;
  rr(g, dx, GY - dh, dw, 18, 5);
  g.fillStyle = '#475569'; g.fill();
  g.fillStyle = '#1e293b';
  g.fillRect(dx + 20, GY - dh + 18, 18, dh - 18);
  g.fillRect(dx + dw - 38, GY - dh + 18, 18, dh - 18);

  // Monitor on desk
  rr(g, dx + 90, GY - dh - 115, 160, 96, 8);
  g.fillStyle = '#0f172a'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#334155';
  g.fillRect(dx + 160, GY - dh - 19, 20, 19);

  // Ceramic Coffee Mug with gentle steam
  rr(g, dx + 268, GY - dh - 34, 28, 34, 4);
  g.fillStyle = '#f8fafc'; g.fill();
  const sOff = Math.sin(lt * 3) * 4;
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(dx + 282, GY - dh - 40); g.quadraticCurveTo(dx + 282 + sOff, GY - dh - 56, dx + 282, GY - dh - 72); g.stroke();

  // Floor
  g.fillStyle = '#0f172a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 4, '#334155');
}

export function drawGroupChatPhone(g, cx, cy, scale, lt) {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);

  const pw = 410, ph = 640;
  rr(g, -pw / 2, -ph / 2, pw, ph, 36);
  g.fillStyle = '#0b1222'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();

  // Header bar
  rr(g, -pw / 2 + 12, -ph / 2 + 14, pw - 24, 68, 22);
  g.fillStyle = '#172554'; g.fill();
  circle(g, -pw / 2 + 52, -ph / 2 + 48, 12, '#22c55e');
  text(g, 'THE BOYS • 6 ONLINE', -pw / 2 + 80, -ph / 2 + 56, { size: 22, weight: 900, color: '#f8fafc', align: 'left', font: FONTS.ui });

  const msgs = [
    { from: 'JAKE', body: 'HE CALLED IN SICK TO PLAY GAMES', y: -155, t0: 0.0, col: '#14532d' },
    { from: 'BOSS', body: 'JAKE... COME TO MY OFFICE NOW.', y: -35, t0: 0.18, col: '#7f1d1d' },
    { from: 'MAYA', body: 'HE JUST EXPOSED THE WHOLE CHAT', y: 85, t0: 0.36, col: '#1e293b' },
    { from: 'SYSTEM', body: '59:41 LEFT • FILTER LOCKED', y: 205, t0: 0.52, col: '#78350f' },
  ];

  for (const m of msgs) {
    const p = ease.outBack(clamp((lt - m.t0) / 0.25));
    if (p <= 0.01) continue;
    g.save();
    g.translate(0, m.y);
    g.scale(p, p);
    rr(g, -176, -46, 352, 92, 16);
    g.fillStyle = m.col; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1.5; g.stroke();
    text(g, m.from, -154, -16, { size: 16, weight: 900, color: '#93c5fd', align: 'left', font: FONTS.ui });
    text(g, m.body, -154, 18, { size: 15, weight: 800, color: '#f8fafc', align: 'left', font: FONTS.ui });
    g.restore();
  }

  g.restore();
}
