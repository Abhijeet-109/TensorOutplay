// scenes/shots/04_day21_day30_collapse.js — s017..s021: Day 21 Stomach Acid Burn, Trembling Nerves, Day 30 Dehydration, Multi-Organ Failure, Nervous System Plug Pull
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, FONTS } from '/engine/core.js';
import { drawCollapsedFigure, bigFace, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame, callout } from '/engine/ui2d.js';
import { realisticFire, lightning, crtScanlines, lightCone, floorLines } from '/engine/fx2d.js';
import { drawHandGrip } from '/engine/longform.js';
import { HERO } from '../cast.js';
import { bioIcon, drawEnergyCan, drawAnatomicalTorso } from '../sets/_bio_props.js';

// s017 (40.45 -> 43.75s): "By day 21, acid eats away your stomach lining," — Stomach Anatomy + Acid Erosion + Fire Embers
registerShot('s017', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.78 });
    g.fillStyle = '#0d0914'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const acidP = ease.power2Out(prog(lt, 0.35, 2.4));
    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 790;
      glow(gg, cx, cy, 350, '#84cc16', 0.25);
      bioIcon(gg, 'stomach-outline', cx, cy, 460, { color: '#ff8a5c', glowAmt: 20 });
      // Bubbling corrosive green-amber acid pool inside stomach base
      const r = rng(21);
      for (let i = 0; i < 14; i++) {
        const bx = cx - 75 + r() * 165;
        const by = cy + 60 + r() * 90 - ((lt * 70 + r() * 40) % 50);
        circle(gg, bx, by, 7 + r() * 7, alpha('#a3e635', 0.75));
      }
      // Mucosal gastric wall cutaway bar at bottom showing protective lining eroding
      const wx = 180, wy = 1220, ww = 720;
      rr(gg, wx, wy, ww, 58, 14); g.fillStyle = '#451a1a'; g.fill();
      const intactW = ww * lerp(0.82, 0.16, acidP);
      rr(gg, wx, wy, intactW, 58, 14); g.fillStyle = '#fb7185'; g.fill();
      realisticFire(gg, lt, { x: wx + intactW, y: wy + 12, scale: 0.52, intensity: 0.7 + 0.3 * acidP });
      text(gg, 'MUCOSAL BARRIER ERODING', E.W / 2, 1340, { size: 24, font: FONTS.ui, weight: 900, color: '#ff8a5c', spacing: 2 });
    });
    const pop = anticipationPop(lt, 0.15, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 260); g.scale(pop, pop);
      text(g, 'DAY 21', 0, 0, { size: 96, color: '#ff8a5c', glow: 28, glowColor: 'rgba(255,138,92,0.65)', spacing: 3 });
      g.restore();
    }
  }
});

// s018 (43.75 -> 45.95s): "and every nerve trembles." — Peripheral Nerve Jitter + Trembling Hand Grip
registerShot('s018', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 1.25 });
    xrayFrame(g, lt, { title: 'PERIPHERAL NERVES', rightLabel: 'TREMOR', color: '#ff8a5c' }, gg => {
      layer(gg, cam, 1.0, ngg => {
        const cx = E.W / 2, cy = 960;
        drawAnatomicalTorso(ngg, cx, cy, 1.25, { color: 'rgba(126,232,255,0.48)' });
        // Spinal + brachial + sciatic nerve branches firing erratic crimson/gold impulses
        const branches = [
          [[cx, cy - 355], [cx, cy + 120]],
          [[cx, cy - 230], [cx - 175, cy - 180], [cx - 215, cy + 20]],
          [[cx, cy - 230], [cx + 175, cy - 180], [cx + 215, cy + 20]],
          [[cx, cy + 115], [cx - 85, cy + 365]],
          [[cx, cy + 115], [cx + 85, cy + 365]],
        ];
        branches.forEach((pts, i) => {
          const jx = Math.sin(lt * 52 + i * 2) * 5;
          const shifted = pts.map(([px, py]) => [px + jx, py]);
          seg(ngg, shifted, 5.5, i % 2 ? '#ef4444' : '#fde047');
        });
        // Macro trembling gripping hand inset on bottom right
        const tx = 810 + Math.sin(lt * 58) * 7, ty = 1360 + Math.cos(lt * 49) * 5;
        drawHandGrip(ngg, tx, ty, { s: 0.9, sleeveColor: HERO.color, rim: '#ef4444', heat: 0.5 });
      });
    });
  }
});

// s019 (45.95 -> 48.20s): "By day 30, severe dehydration" — Cellular Hydration Collapse + Shrinking Blood Cells
registerShot('s019', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 920, 40, 820, ['#21101d', '#0f0812', '#050408']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const p = ease.power2Out(prog(lt, 0.2, 1.8));
    const hyd = Math.round(lerp(52, 18, p));
    layer(g, cam, 1.0, gg => {
      // Crenated shrinking blood cells + electrolyte depletion bar
      const scale = lerp(1.0, 0.68, p);
      gg.save(); gg.translate(E.W / 2, 830); gg.scale(scale, scale);
      bioIcon(gg, 'blood-cells-outline', 0, 0, 380, { color: '#ef4444', glowAmt: 24 });
      gg.restore();
      text(gg, `${hyd}%`, E.W / 2, 1180, { size: 112, color: '#ef4444', glow: 26, glowColor: 'rgba(239,68,68,0.65)' });
      text(gg, 'CELLULAR HYDRATION · CRITICAL', E.W / 2, 1270, { size: 24, font: FONTS.ui, weight: 900, color: '#fca5a5', spacing: 2 });
    });
    const pop = anticipationPop(lt, 0.15, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 260); g.scale(pop, pop);
      text(g, 'DAY 30', 0, 0, { size: 96, color: '#ef4444', glow: 30, glowColor: 'rgba(239,68,68,0.7)', spacing: 3 });
      g.restore();
    }
  }
});

// s020 (48.20 -> 50.65s): "pushes your organs toward total failure..." — Multi-Organ Cascade Bio-Scan
registerShot('s020', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.78 });
    xrayFrame(g, lt, { title: 'MULTI-ORGAN BIO-SCAN', rightLabel: 'FAILURE', color: '#ef4444' }, gg => {
      layer(gg, cam, 1.0, ogg => {
        const cx = E.W / 2, cy = 980;
        drawAnatomicalTorso(ogg, cx, cy, 1.25, { color: 'rgba(126,232,255,0.42)' });
        const organs = [
          { icon: 'neurology-outline',   x: cx,      y: cy - 412, sz: 96,  at: 0.15, lbl: 'BRAIN',   to: [cx + 215, cy - 425] },
          { icon: 'heart-organ-outline', x: cx + 22, y: cy - 210, sz: 102, at: 0.55, lbl: 'HEART',   to: [cx - 265, cy - 265] },
          { icon: 'stomach-outline',     x: cx - 18, y: cy - 75,  sz: 98,  at: 0.95, lbl: 'STOMACH', to: [cx + 235, cy - 75] },
          { icon: 'kidneys-outline',     x: cx,      y: cy + 52,  sz: 108, at: 1.35, lbl: 'KIDNEYS', to: [cx - 260, cy + 85] },
        ];
        for (const o of organs) {
          const fail = prog(lt, o.at, o.at + 0.35);
          const col = fail > 0.25 ? '#ef4444' : '#7ee8ff';
          glow(ogg, o.x, o.y, 90, col, 0.35 + 0.35 * fail);
          bioIcon(ogg, o.icon, o.x, o.y, o.sz, { color: col, glowAmt: 16 });
          callout(ogg, lt, { at: [o.x, o.y], to: o.to, str: o.lbl, color: col, size: 22, start: o.at });
        }
      });
    });
  }
});

// s021 (50.65 -> 53.05s): "until your nervous system pulls the plug." — Grounded Collapse + Rolling Can + CRT Power-Off
registerShot('s021', {
  draw(g, lt, info) {
    const plugAt = Math.max(0.8, (wordTime('plug', 50.6) ?? 52.66) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: plugAt - 0.15, amt: 0.95 });
    const FY = E.H * 0.78;
    g.fillStyle = '#070912'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      lightCone(gg, E.W / 2, 140, { angle: Math.PI / 2, spread: 0.48, len: 1450, color: '#a9b8ff', a: 0.22 });
      gg.fillStyle = '#0c101d'; gg.fillRect(-E.W, FY, E.W * 3, E.H);
      floorLines(gg, FY, E.H, 'rgba(130,170,255,0.08)', 0.08);
      // Grounded horizontal collapsed figure flush on floor FY (zero levitation)
      drawCollapsedFigure(gg, {
        x: E.W / 2 - 40, y: FY, s: 1.65, facing: 1, outfit: HERO,
        expr: lt >= plugAt ? 'sleepy' : 'sad', blink: lt >= plugAt,
        rim: { color: lt >= plugAt ? '#7ee8ff' : '#ef4444' }
      });
      // Dropped energy can rolling off to the right via spring settle
      const roll = spring(lt, { stiffness: 90, damping: 14 });
      drawEnergyCan(gg, lerp(580, 840, roll), FY - 26, 0.88, 1.57 + roll * 4.2, { accent: '#84cc16' });
    });
    // CRT power-off collapse line synced to "plug."
    if (lt >= plugAt - 0.15) {
      const k = ease.power4Out(prog(lt, plugAt - 0.15, plugAt + 0.25));
      g.fillStyle = '#020307'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      if (k < 0.96) {
        const w = lerp(E.W, 14, k);
        seg(g, [[E.W / 2 - w / 2, E.H / 2], [E.W / 2 + w / 2, E.H / 2]], lerp(10, 2, k), '#fff');
      }
    }
  }
});
