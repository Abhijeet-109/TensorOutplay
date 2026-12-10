import { E, clamp, lerp, ease, rng, rr, seg, circle, ring, text, linGrad, radGrad, FONTS } from '/engine/core.js';

export function drawBunkerExterior(g, W, H, GY, lt, opts = {}) {
  const { sirenPulse = 1 } = opts;
  const flash = 0.5 + 0.5 * Math.sin(lt * 9 * sirenPulse);

  // Stormy apocalyptic sky
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#07060d');
  bg.addColorStop(0.55, '#1c0b16');
  bg.addColorStop(1, '#090910');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Sweeping red emergency beacon cone
  g.save();
  g.translate(W * 0.68, GY - 235);
  g.rotate(Math.sin(lt * 4.5) * 0.55);
  const cone = g.createLinearGradient(0, 0, 0, -900);
  cone.addColorStop(0, `rgba(239,68,68,${0.32 * flash + 0.12})`);
  cone.addColorStop(1, 'rgba(239,68,68,0)');
  g.fillStyle = cone;
  g.beginPath(); g.moveTo(-18, 0); g.lineTo(-260, -900); g.lineTo(260, -900); g.lineTo(18, 0); g.closePath(); g.fill();
  g.restore();

  // Deterministic drifting ash/embers
  const r = rng(42);
  for (let i = 0; i < 36; i++) {
    const bx = ((r() * W + lt * (40 + r() * 60)) % (W + 80)) - 40;
    const by = ((r() * GY + lt * (25 + r() * 45)) % GY);
    circle(g, bx, by, 1.5 + r() * 2.5, r() > 0.4 ? 'rgba(251,146,60,0.55)' : 'rgba(226,232,240,0.28)');
  }

  // Reinforced concrete bunker dome & steel blast hatch
  const bx = W * 0.52, bw = 540, bh = 220;
  g.fillStyle = linGrad(g, bx - bw / 2, GY - bh, bx + bw / 2, GY, ['#334155', '#1e293b', '#0f172a']);
  g.beginPath();
  g.moveTo(bx - bw / 2 - 40, GY);
  g.lineTo(bx - bw / 2 + 30, GY - bh);
  g.lineTo(bx + bw / 2 - 30, GY - bh);
  g.lineTo(bx + bw / 2 + 40, GY);
  g.closePath();
  g.fill();
  g.strokeStyle = '#475569'; g.lineWidth = 4; g.stroke();

  // Hazard yellow-black chevron strip
  for (let i = 0; i < 10; i++) {
    g.fillStyle = i % 2 === 0 ? '#f59e0b' : '#111827';
    g.fillRect(bx - 200 + i * 40, GY - bh + 18, 40, 14);
  }

  // Steel Blast Hatch Door + 8 rivets + locking wheel
  rr(g, bx - 115, GY - 165, 230, 165, 14);
  g.fillStyle = '#0f172a'; g.fill();
  g.strokeStyle = '#64748b'; g.lineWidth = 5; g.stroke();
  ring(g, bx, GY - 82, 38, 6, '#94a3b8');
  seg(g, [[bx - 36, GY - 82], [bx + 36, GY - 82]], 5, '#94a3b8');
  seg(g, [[bx, GY - 118], [bx, GY - 46]], 5, '#94a3b8');

  // Beacon strobe bulb on top of dome
  circle(g, W * 0.68, GY - 235, 16, flash > 0.5 ? '#ef4444' : '#7f1d1d');
  circle(g, W * 0.68, GY - 235, 32, `rgba(239,68,68,${0.35 * flash})`);

  // Ground
  g.fillStyle = '#0b0d16';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 4, '#334155');
}

export function drawBunkerInterior(g, W, H, GY, lt, opts = {}) {
  const { o2Pct = 100, doorClose = 0, alarm = true } = opts;
  const pulse = alarm ? 0.5 + 0.5 * Math.sin(lt * 8) : 0.25;

  // Deep steel vault backdrop
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#070b14');
  bg.addColorStop(0.55, '#111827');
  bg.addColorStop(1, '#060912');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Structural steel bulkhead ribs & rivets
  for (let i = 0; i < 4; i++) {
    const rx = 140 + i * 260;
    g.fillStyle = '#1e293b';
    g.fillRect(rx, 360, 26, GY - 360);
    g.strokeStyle = '#334155'; g.lineWidth = 2;
    g.strokeRect(rx, 360, 26, GY - 360);
    for (let ry = 400; ry < GY - 40; ry += 90) {
      circle(g, rx + 13, ry, 3.5, '#475569');
    }
  }

  // Overhead emergency strobe + volumetric light cone
  const lx = W * 0.5, ly = 360;
  const cone = g.createLinearGradient(lx, ly, lx, GY);
  cone.addColorStop(0, alarm ? `rgba(239,68,68,${0.20 * pulse + 0.06})` : 'rgba(56,189,248,0.14)');
  cone.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = cone;
  g.beginPath(); g.moveTo(lx - 30, ly); g.lineTo(lx - 420, GY); g.lineTo(lx + 420, GY); g.lineTo(lx + 30, ly); g.closePath(); g.fill();
  rr(g, lx - 48, ly - 14, 96, 18, 6);
  g.fillStyle = alarm ? '#ef4444' : '#38bdf8'; g.fill();

  // O2 Scrubber Manifold on left wall
  const ox = 85, oy = GY - 360;
  rr(g, ox, oy, 128, 250, 12);
  g.fillStyle = '#0f172a'; g.fill();
  g.strokeStyle = '#475569'; g.lineWidth = 3; g.stroke();
  text(g, 'O2', ox + 64, oy + 36, { size: 22, weight: 900, color: '#94a3b8', align: 'center', font: FONTS.ui });
  // Coolant/O2 gauge bar
  rr(g, ox + 46, oy + 54, 36, 150, 8);
  g.fillStyle = '#1e293b'; g.fill();
  const fillH = 142 * clamp(o2Pct / 100);
  if (fillH > 2) {
    rr(g, ox + 50, oy + 58 + (142 - fillH), 28, fillH, 6);
    g.fillStyle = o2Pct > 30 ? '#22ff99' : '#ef4444'; g.fill();
  }
  text(g, `${Math.round(o2Pct)}%`, ox + 64, oy + 232, { size: 20, weight: 900, color: o2Pct > 30 ? '#86efac' : '#f87171', align: 'center', font: FONTS.ui });

  // Single bolted steel survival seat (center-left)
  const sx = 320;
  g.fillStyle = '#334155';
  g.fillRect(sx - 44, GY - 150, 16, 150); // backrest frame
  g.fillRect(sx - 44, GY - 68, 92, 16);   // seat base
  g.fillRect(sx - 28, GY - 52, 12, 52);   // leg 1
  g.fillRect(sx + 20, GY - 52, 12, 52);   // leg 2
  rr(g, sx - 36, GY - 146, 14, 78, 5); g.fillStyle = '#991b1b'; g.fill(); // padded cushion
  rr(g, sx - 32, GY - 80, 76, 14, 5); g.fill();
  text(g, 'SEAT 1/1', sx + 4, GY - 164, { size: 18, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.ui });

  // Right-side Hydraulic Blast Door (sliding down/shut based on doorClose)
  const doorW = 190, doorX = W - 210;
  const dropH = lerp(120, GY - 420, clamp(doorClose));
  g.fillStyle = '#05070e';
  g.fillRect(doorX, 420, doorW, GY - 420);
  g.fillStyle = linGrad(g, doorX, 420, doorX + doorW, 420 + dropH, ['#475569', '#334155', '#1e293b']);
  g.fillRect(doorX, 420, doorW, dropH);
  g.strokeStyle = '#64748b'; g.lineWidth = 4;
  g.strokeRect(doorX, 420, doorW, dropH);
  // Hazard stripe along bottom edge of closing blast door
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 === 0 ? '#f59e0b' : '#111827';
    g.fillRect(doorX + i * 38, 420 + dropH - 16, 38, 16);
  }

  // Floor grating
  g.fillStyle = '#0b101b';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 5, '#475569');
}

export function drawO2CollapseModule(g, cx, cy, scale, lt) {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);

  rr(g, -280, -240, 560, 480, 28);
  g.fillStyle = '#090e1d'; g.fill();
  g.strokeStyle = '#ef4444'; g.lineWidth = 3.5; g.stroke();

  text(g, 'BUNKER O2 TELEMETRY', 0, -182, { size: 22, weight: 900, color: '#94a3b8', align: 'center', font: FONTS.ui });

  // Row 1: 1 Extra = 100%
  text(g, '1 EXTRA PERSON', -220, -96, { size: 24, weight: 800, color: '#e2e8f0', align: 'left', font: FONTS.ui });
  text(g, '100% O2', 220, -96, { size: 24, weight: 900, color: '#22ff99', align: 'right', font: FONTS.ui });
  rr(g, -220, -72, 440, 26, 13); g.fillStyle = '#1e293b'; g.fill();
  rr(g, -220, -72, 440, 26, 13); g.fillStyle = '#22ff99'; g.fill();

  // Row 2: 2 Extra = Drops to 0%
  const pct = Math.max(0, 100 - ease.power4Out(clamp(lt / 1.8)) * 100);
  text(g, '2 EXTRA PEOPLE', -220, 22, { size: 24, weight: 800, color: '#fca5a5', align: 'left', font: FONTS.ui });
  text(g, `${Math.round(pct)}% O2`, 220, 22, { size: 24, weight: 900, color: '#ef4444', align: 'right', font: FONTS.ui });
  rr(g, -220, 46, 440, 26, 13); g.fillStyle = '#1e293b'; g.fill();
  if (pct > 1) {
    rr(g, -220, 46, 440 * (pct / 100), 26, 13); g.fillStyle = '#ef4444'; g.fill();
  }

  // Bottom lock pill
  rr(g, -200, 128, 400, 62, 16);
  g.fillStyle = 'rgba(239,68,68,0.16)'; g.fill();
  g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.stroke();
  text(g, '0% OXYGEN = FATAL', 0, 168, { size: 26, weight: 900, color: '#f87171', align: 'center', font: FONTS.ui });

  g.restore();
}

export function drawNurseryFlashback(g, W, H, GY, lt) {
  // Warm sepia/golden childhood memory backdrop
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1f160c');
  bg.addColorStop(0.55, '#3b2814');
  bg.addColorStop(1, '#181008');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Sunlit classroom window
  rr(g, W * 0.5 - 190, 450, 380, 320, 14);
  g.fillStyle = 'rgba(253,230,138,0.22)'; g.fill();
  g.strokeStyle = '#b45309'; g.lineWidth = 8; g.stroke();
  seg(g, [[W * 0.5, 450], [W * 0.5, 770]], 6, '#b45309');
  seg(g, [[W * 0.5 - 190, 610], [W * 0.5 + 190, 610]], 6, '#b45309');

  // Wooden alphabet blocks A B C on floor
  const blocks = [
    { ch: 'A', x: 760, y: GY - 54, col: '#ef4444' },
    { ch: 'B', x: 822, y: GY - 54, col: '#3b82f6' },
    { ch: 'C', x: 791, y: GY - 110, col: '#fbbf24' },
  ];
  for (const b of blocks) {
    rr(g, b.x, b.y, 54, 54, 6);
    g.fillStyle = b.col; g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.stroke();
    text(g, b.ch, b.x + 27, b.y + 38, { size: 30, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
  }

  g.fillStyle = '#291c0e';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 4, '#92400e');
}

export function drawSteelDoorClosing(g, W, H, lt, closeFrac, num) {
  // Blinding amber/red corridor gap narrowing as massive steel doors clamp shut
  g.fillStyle = '#18080c';
  g.fillRect(-100, -100, W + 200, H + 200);

  const gap = lerp(W * 0.58, 70, clamp(closeFrac));
  const glow = g.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.45, 500);
  glow.addColorStop(0, 'rgba(239,68,68,0.55)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // Left & Right heavy steel slabs
  const lw = (W - gap) / 2;
  g.fillStyle = linGrad(g, 0, 0, lw, 0, ['#0f172a', '#1e293b', '#334155']);
  g.fillRect(-50, -50, lw + 50, H + 100);
  g.fillStyle = linGrad(g, W - lw, 0, W, 0, ['#334155', '#1e293b', '#0f172a']);
  g.fillRect(W - lw, -50, lw + 50, H + 100);

  // Steel edge trim
  seg(g, [[lw, 0], [lw, H]], 6, '#f59e0b');
  seg(g, [[W - lw, 0], [W - lw, H]], 6, '#f59e0b');

  // Giant countdown number
  text(g, `${num}`, W * 0.5, H * 0.54, { size: 220, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
}
