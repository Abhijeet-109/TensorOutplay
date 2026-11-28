import { registerShot, cameraRig, layer, prog, ease, lerp, seg, circle, rr, poly, glow, alpha, text, FONTS, talkAmount } from '/engine/core.js';
import { drawFigure, drawFigureFront, drawSeatedFigure, bigFace, drawAnimal, posesAt, POSES, blinkAt } from '/engine/rig2d.js';
import { windowFrame, counter, cafeStorefront, classroomChalkboard, sun, dust, floorLines } from '/engine/fx2d.js';
import { badge } from '/engine/ui2d.js';
import { preloadIcons, drawIconProp, eraBadge, citationStrip, thoughtBubble, bonkCloud, animeBurst } from '/engine/longform.js';
import { CAST } from '../../cast.js';

await preloadIcons('lucide');

// s01: Morning sunlit kitchen interior (cabinets, tile backsplash, tiled stove, orange cat mascot on counter)
registerShot('s01_kitchen', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { drift: 0.2 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#1c1724'; g.fillRect(-400, -200, 2720, 1480);
      // Tile kitchen backsplash + upper cabinetry
      g.fillStyle = '#272033'; g.fillRect(0, 180, 1920, 440);
      g.fillStyle = '#181320'; g.fillRect(80, 60, 520, 220); g.fillRect(1320, 60, 520, 220);
      windowFrame(g, { x: 660, y: 120, w: 600, h: 360, cols: 3, rows: 2, frame: '#3d2c28', bar: 10 }, (gg, x, y, w, h) => {
        gg.fillStyle = '#2d2240'; gg.fillRect(x, y, w, h);
        sun(gg, x + w * 0.72, y + h * 0.28, 42);
      });
      counter(g, { x: 80, y: GY, w: 1760, h: 170, color: '#2b2028', top: '#4a353b', doors: 6 });
      // Gas stove cooktop + brass kettle on counter
      rr(g, 1080, GY - 188, 220, 20, 5); g.fillStyle = '#11131a'; g.fill();
      glow(g, 1190, GY - 196, 65, '#38bdf8', 0.65);
      rr(g, 1130, GY - 270, 110, 78, 24); g.fillStyle = '#d49b38'; g.fill();
      g.strokeStyle = '#b4781f'; g.lineWidth = 8; g.beginPath(); g.arc(1185, GY - 270, 42, Math.PI, 0); g.stroke();
      poly(g, [[1230, GY - 250], [1265, GY - 274], [1258, GY - 235]], '#e2a944');
    });
    layer(g, cam, 1.0, () => {
      const reach = posesAt(t, [[0, 'relaxed'], [0.6, 'reach']], 0.5);
      drawFigure(g, { x: 980, y: GY, s: 1.25, facing: 1, pose: reach, outfit: CAST.mc, expr: 'neutral', blink: blinkAt(t), rim: { color: '#ffd088' } });
      drawAnimal(g, { type: 'cat', x: 340, y: GY - 178, s: 1.1, t, color: '#e67e22', blink: blinkAt(t, 2.5) });
      dust(g, t, { count: 24, a: 0.35 });
    });
    eraBadge(g, t, { era: '07:45 AM', loc: 'KITCHEN · DAY 1' });
  }
});

// s02: Grounded macro over oak countertop + glowing burner + 100C flame Lucide prop (ZERO void!)
registerShot('s02_kettle_macro', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'pushFast', { amt: 0.45, focusX: 980, focusY: 540 });
    layer(g, cam, 0.9, () => {
      g.fillStyle = '#1a1218'; g.fillRect(-400, -200, 2720, 1480);
      g.fillStyle = '#33221c'; g.fillRect(-400, 740, 2720, 540);
      floorLines(g, 740, 1080, 'rgba(0,0,0,0.35)', 0.14);
      glow(g, 960, 710, 280, '#38bdf8', 0.55);
      // Giant sculpted brass kettle resting on stove grate
      g.fillStyle = '#101218'; g.fillRect(620, 720, 680, 24);
      rr(g, 660, 420, 600, 300, 110); g.fillStyle = '#c88c28'; g.fill();
      g.strokeStyle = '#f5be4f'; g.lineWidth = 10; g.stroke();
      // Arch handle + reaching dark ink hand
      g.strokeStyle = '#8b5a14'; g.lineWidth = 28; g.beginPath(); g.arc(960, 420, 210, Math.PI, 0); g.stroke();
      const grip = ease.power2Out(prog(t, 0, 0.9));
      seg(g, [[560, 220], [lerp(720, 910, grip), lerp(180, 215, grip)]], 36, '#0e0b12');
      circle(g, lerp(720, 910, grip), lerp(180, 215, grip), 28, '#0e0b12');
      drawIconProp(g, 'flame', 1420, 320, 110, { color: '#ff7043', glowAmt: 22 });
      text(g, '100°C BOIL', 1420, 415, { size: 32, font: FONTS.ui, weight: 900, color: '#ffab91' });
    });
  }
});

// s03: Kitchen window view — brass spout blasting dense volumetric steam plumes across sunlit pane
registerShot('s03_steam_plume', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'panRight', { amt: 0.4 });
    layer(g, cam, 0.8, () => {
      g.fillStyle = '#161220'; g.fillRect(-400, -200, 2720, 1480);
      windowFrame(g, { x: 240, y: 120, w: 1440, h: 760, cols: 3, rows: 2, frame: '#2a1f24', bar: 14 }, (gg, x, y, w, h) => {
        gg.fillStyle = '#28203c'; gg.fillRect(x, y, w, h);
        sun(gg, x + w * 0.78, y + h * 0.25, 70);
      });
    });
    layer(g, cam, 1.0, () => {
      g.fillStyle = '#2d2026'; g.fillRect(-400, 860, 2720, 400);
      rr(g, 380, 560, 340, 300, 60); g.fillStyle = '#c88c28'; g.fill();
      poly(g, [[690, 640], [820, 540], [740, 720]], '#e2a944');
      for (let i = 0; i < 16; i++) {
        const life = ((t * 0.75 + i / 16) % 1);
        const sx = lerp(820, 1480, life) + Math.sin(life * 7 + i) * 34;
        const sy = lerp(540, 180, life);
        circle(g, sx, sy, 26 + life * 95, alpha('#f1f5f9', (1 - life) * 0.34));
      }
    });
  }
});

// s04: BigFace calm smirk with lateral clear HUD + thoughtBubble
registerShot('s04_bigface_calm', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.3 });
    layer(g, cam, 0.7, () => {
      g.fillStyle = '#120e1b'; g.fillRect(-400, -200, 2720, 1480);
      glow(g, 960, 540, 620, '#ff9f43', 0.22);
    });
    layer(g, cam, 1.0, () => {
      bigFace(g, 960, 626, 280, {
        outfit: CAST.mc, expr: 'smirk', blink: blinkAt(t),
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });
    });
    // Strictly lateral safe zone X in [80, 580] and [1340, 1840]
    text(g, 'PAIN SIGNAL', 310, 380, { size: 22, font: FONTS.ui, weight: 900, color: '#94a3b8', spacing: 3 });
    text(g, '0.0 mV', 310, 440, { size: 64, color: '#7ee8ff', glow: 18, glowColor: 'rgba(126,232,255,0.6)' });
    thoughtBubble(g, t, 1580, 360, { str: 'Wait... zero?', start: 0.2, tailX: 1290, tailY: 500 });
  }
});

// s05: Concrete Park Street Wipeout (impact shake + seated Jake on park bench)
registerShot('s05_skate_wipeout', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'impact', { at: 0.35, amt: 1.1 });
    const GY = 840;
    layer(g, cam, 0.7, () => {
      g.fillStyle = '#1b162c'; g.fillRect(-400, -200, 2720, 1480);
      // Park trees & suburban roofs (distinct from generic skyline)
      g.fillStyle = '#251e38'; g.fillRect(-400, GY - 180, 2720, 180);
      for (let tx = 120; tx < 1920; tx += 360) {
        seg(g, [[tx, GY], [tx, GY - 160]], 16, '#141020');
        circle(g, tx, GY - 210, 85, '#192a38');
      }
      g.fillStyle = '#14131c'; g.fillRect(-400, GY, 2720, 440);
      g.fillStyle = '#f59e0b'; for (let x = 0; x < 2000; x += 180) g.fillRect(x, GY + 80, 90, 10);
    });
    layer(g, cam, 1.0, () => {
      const drop = ease.power3In(prog(t, 0, 0.45));
      drawSeatedFigure(g, { x: 420, y: GY + 30, s: 1.05, facing: 1, outfit: CAST.jake, expr: 'shocked', prop: 'cup' }, GY - 60);
      drawFigure(g, { x: lerp(860, 1140, drop), y: lerp(GY - 90, GY + 10, drop), rot: lerp(0.1, 1.35, drop), s: 1.15, pose: POSES.fall, outfit: CAST.mc, expr: 'happy', rim: { color: '#ffaa00' } });
      // Tossed spinning skateboard
      g.save(); g.translate(lerp(960, 1420, t / info.dur), lerp(GY - 20, GY - 140, Math.sin(t * 2.5))); g.rotate(t * 9);
      rr(g, -65, -8, 130, 16, 6); g.fillStyle = '#f97316'; g.fill();
      g.restore();
    });
  }
});

// s06: Grounded Asphalt Curb Macro — skateboard snaps in two with CRACK comic burst (ZERO void!)
registerShot('s06_snap_macro', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'impact', { at: 0.15, amt: 0.9 });
    layer(g, cam, 1.0, () => {
      g.fillStyle = '#181a24'; g.fillRect(-400, -200, 2720, 1480);
      // Textured sidewalk curb + yellow curb paint
      g.fillStyle = '#2a2e3d'; g.fillRect(-400, 620, 2720, 660);
      g.fillStyle = '#eab308'; g.fillRect(-400, 608, 2720, 18);
      const sep = ease.expoOut(prog(t, 0.1, 0.8));
      g.save(); g.translate(780 - sep * 90, 600); g.rotate(-0.28 * sep);
      rr(g, -220, -18, 220, 32, 8); g.fillStyle = '#ea580c'; g.fill();
      g.restore();
      g.save(); g.translate(1140 + sep * 90, 600); g.rotate(0.28 * sep);
      rr(g, 0, -18, 220, 32, 8); g.fillStyle = '#ea580c'; g.fill();
      g.restore();
      bonkCloud(g, t, 960, 480, { str: 'CRACK!', start: 0.02, r: 120, color: '#ff5252' });
    });
  }
});

// s07: Jake Anime Reaction Cutaway (silent drop contrast!)
registerShot('s07_jake_stunned', {
  draw(g, t, info) {
    animeBurst(g, t, { bg: '#1e1b4b', lines: 68 });
    bigFace(g, 960, 620, 275, { outfit: CAST.jake, expr: 'terrified', blink: blinkAt(t), rimColor: '#7ee8ff' });
    text(g, 'NOT A WHISPER?!', 320, 380, { size: 42, color: '#fde047', stroke: 6, strokeColor: '#090b12', glow: 16 });
  }
});

// s08: Dusk Street Full-Body Front View MC standing confidently with cat & broken board
registerShot('s08_stand_grin', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyOut', { amt: 0.25 });
    const GY = 860;
    layer(g, cam, 0.65, () => {
      g.fillStyle = '#151226'; g.fillRect(-400, -200, 2720, 1480);
      // Warm dusk townhomes + lit windows so background is grounded, never void
      for (let i = 0; i < 6; i++) {
        const bx = 60 + i * 320, bh = 250 + (i % 3) * 70;
        g.fillStyle = '#201a33'; g.fillRect(bx, GY - bh, 270, bh);
        g.fillStyle = '#fbbf24'; g.fillRect(bx + 45, GY - bh + 55, 55, 70);
        if (i % 2 === 0) g.fillRect(bx + 165, GY - bh + 55, 55, 70);
      }
    });
    layer(g, cam, 0.85, () => {
      g.fillStyle = '#14121f'; g.fillRect(-400, GY, 2720, 440);
      g.fillStyle = '#242038'; g.fillRect(-400, GY, 2720, 14);
      glow(g, 960, GY - 180, 480, '#ffaa00', 0.26);
      // Snapped skateboard halves on ground behind MC
      rr(g, 640, GY - 12, 110, 14, 5); g.fillStyle = '#ea580c'; g.fill();
      rr(g, 765, GY - 18, 95, 14, 5); g.fillStyle = '#ea580c'; g.fill();
    });
    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(960, GY + 2, 46, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigureFront(g, { x: 960, y: GY, s: 1.35, outfit: CAST.mc, expr: 'joy', blink: blinkAt(t), talk: talkAmount(info.globalT), waveR: 0.35 });
      drawAnimal(g, { type: 'cat', x: lerp(1380, 1180, ease.out(prog(t, 0, 1.8))), y: GY, s: 1.25, facing: -1, t, color: '#e67e22' });
    });
  }
});

// s09: Classroom Chalkboard pain threshold 45C progressive diagram + Nature primary source citation
registerShot('s09_brain_45c', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.2 });
    layer(g, cam, 1.0, () => {
      classroomChalkboard(g, t, {}, (gg, x, y, w, h) => {
        const p = ease.power2Out(prog(t, 0.1, 1.5));
        text(gg, 'NOCICEPTOR ALARM THRESHOLD', x + w / 2, y + 72, { size: 40, color: '#f8fafc', spacing: 3 });
        // Progressive chalk mercury tube rising past 45C
        rr(gg, x + 280, y + 180, 64, 410, 32); gg.strokeStyle = '#cbd5e1'; gg.lineWidth = 4; gg.stroke();
        const fh = 380 * p;
        rr(gg, x + 292, y + 580 - fh, 40, fh, 20); gg.fillStyle = p > 0.65 ? '#ef4444' : '#f59e0b'; gg.fill();
        circle(gg, x + 312, y + 600, 52, '#ef4444');
        seg(gg, [[x + 360, y + 290], [x + 620, y + 290]], 4, '#ef4444');
        text(gg, '45°C — NORMAL SCREAM', x + 650, y + 290, { size: 32, color: '#fca5a5', align: 'left' });
        drawIconProp(gg, 'brain', x + 1080, y + 400, 210, { color: p > 0.65 ? '#ef4444' : '#7ee8ff', glowAmt: p > 0.65 ? 24 : 8 });
      });
    });
    citationStrip(g, t, { str: 'Source: Julius & Basbaum, 2001 · Nature (TRPV1 Heat Threshold)' });
  }
});

// s10: Deadpan BigFace + flatline 0.0 mV comparison
registerShot('s10_you_nothing', {
  draw(g, t, info) {
    g.fillStyle = '#0e1320'; g.fillRect(0, 0, 1920, 1080);
    bigFace(g, 960, 626, 275, { outfit: CAST.mc, expr: 'deadpan', blink: blinkAt(t), rimColor: '#7ee8ff' });
    text(g, 'YOUR BRAIN', 320, 420, { size: 24, font: FONTS.ui, weight: 900, color: '#94a3b8', spacing: 3 });
    text(g, 'SILENT', 320, 480, { size: 58, color: '#7ee8ff' });
    drawIconProp(g, 'shield-off', 1600, 440, 120, { color: '#ef4444', glowAmt: 16 });
  }
});

// s11: In-world Title Card integrated onto Downtown Cafe Glass & Dusk Streetlight Glow
registerShot('s11_title', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyOut', { amt: 0.25 });
    const GY = 860;
    layer(g, cam, 0.6, () => {
      const grad = g.createLinearGradient(0, -200, 0, GY);
      grad.addColorStop(0, '#0f172a'); grad.addColorStop(1, '#261a3b');
      g.fillStyle = grad; g.fillRect(-400, -200, 2720, 1280);
      sun(g, 1520, 260, 68);
    });
    layer(g, cam, 0.85, () => {
      cafeStorefront(g, t, { x: 140, w: 660, h: 450, floorY: GY, sign: 'OPEN LATE' });
      // Neighbor boutique storefront glass pane framing the in-world title
      g.fillStyle = '#19152b'; g.fillRect(880, GY - 540, 920, 540);
      rr(g, 920, GY - 480, 840, 390, 14); g.fillStyle = '#111626'; g.fill();
      g.strokeStyle = '#fbbf24'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#0c101d'; g.fillRect(-400, GY, 2720, 300);
    });
    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(480, GY + 2, 39, 7, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, { x: 480, y: GY, s: 1.15, facing: 1, pose: POSES.relaxed, outfit: CAST.mc, prop: 'cup', expr: 'smirk', blink: blinkAt(t) });
      drawAnimal(g, { type: 'cat', x: 610, y: GY, s: 1.1, facing: -1, t, color: '#e67e22' });
      const a = ease.power4Out(prog(t, 0.15, 0.75));
      text(g, 'WHAT IF YOU FELT', 1340, 445, { size: 46, color: '#f8fafc', alpha: a, spacing: 3 });
      text(g, 'ZERO PHYSICAL', 1340, 528, { size: 78, color: '#ffd026', alpha: a, glow: 28, glowColor: 'rgba(255,208,38,0.65)' });
      text(g, 'PAIN?', 1340, 634, { size: 112, color: '#ff5252', alpha: a, glow: 32, glowColor: 'rgba(255,82,82,0.6)' });
    });
  }
});
