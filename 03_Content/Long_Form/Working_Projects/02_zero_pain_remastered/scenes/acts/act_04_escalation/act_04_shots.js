import { registerShot, cameraRig, layer, prog, ease, lerp, seg, circle, rr, poly, glow, alpha, text, FONTS, blurLayer, talkAmount } from '/engine/core.js';
import { drawFigure, drawSeatedFigure, bigFace, drawAnimal, POSES, walkPose, blinkAt } from '/engine/rig2d.js';
import { windowFrame, newsDesk, realisticFire, facade, drops, lightCone } from '/engine/fx2d.js';
import { ecgMonitor } from '/engine/ui2d.js';
import { preloadIcons, drawIconProp, splitComparePanel } from '/engine/longform.js';
import { CAST } from '../../cast.js';

await preloadIcons('lucide');

// s24: Warm Evening Living Room — Maya spots MC's scarred/bandaged hands and weeps
registerShot('s24_maya_spots', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.16 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#1b1426'; g.fillRect(-400, -200, 2720, 1480);
      windowFrame(g, { x: 240, y: 140, w: 520, h: 360, cols: 2, rows: 2, frame: '#3d282e', bar: 10 }, (gg, x, y, w, h) => {
        gg.fillStyle = '#131d38'; gg.fillRect(x, y, w, h);
        circle(gg, x + 380, y + 90, 32, '#fde68a');
      });
      // Floor lamp casting warm amber cone
      seg(g, [[1560, GY], [1560, 420]], 10, '#2c1e2e');
      poly(g, [[1510, 420], [1610, 420], [1585, 360], [1535, 360]], '#d97706');
      lightCone(g, 1560, 420, { angle: Math.PI / 2, spread: 0.65, len: 520, color: '#ffcf80', a: 0.24 });
      g.fillStyle = '#14101c'; g.fillRect(-400, GY, 2720, 320);
    });
    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(680, GY + 2, 42, 7, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, { x: 680, y: GY, s: 1.22, facing: 1, pose: POSES.reach, outfit: CAST.mcBandage, expr: 'neutral', blink: blinkAt(t) });
      // Red bandage wraps glowing subtly on MC's extended hands
      circle(g, 745, GY - 150, 11, '#ef4444');
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(1160, GY + 2, 42, 7, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, { x: 1160, y: GY, s: 1.22, facing: -1, pose: POSES.handsOnHead, outfit: CAST.maya, expr: 'cry', blink: blinkAt(t) });
      // Gentle animated tear droplets near Maya
      const td = (t * 85) % 90;
      circle(g, 1126, GY - 220 + td, 4.5, '#7ee8ff');
      drawAnimal(g, { type: 'cat', x: 920, y: GY, s: 1.05, facing: 1, t, color: '#e67e22' });
    });
  }
});

// s25: Workbench Macro — Fastening glowing biometric monitor to MC's wrist
registerShot('s25_wrist_watch', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.22 });
    blurLayer(g, 5, (bg) => {
      bg.fillStyle = '#1d1528'; bg.fillRect(-200, -200, 2320, 1480);
      glow(bg, 960, 540, 620, '#38bdf8', 0.22);
    }, cam, 0.6);
    layer(g, cam, 1.0, () => {
      // Oak kitchen table surface filling lower 45% (ZERO black void)
      g.fillStyle = '#4a2e22'; g.fillRect(-200, 610, 2320, 600);
      seg(g, [[-200, 610], [2120, 610]], 8, '#6e4735');
      // MC's forearm & hand resting horizontally on table
      rr(g, 240, 480, 620, 96, 48); g.fillStyle = '#1e56a0'; g.fill();
      rr(g, 820, 492, 340, 74, 37); g.fillStyle = '#0e0b12'; g.fill();
      // Maya's violet sleeve + hand sliding glowing smartwatch strap onto wrist
      const clasp = ease.snappy(prog(t, 0.2, 1.3));
      const wy = lerp(290, 470, clasp);
      rr(g, 895, wy - 260, 50, 270, 24); g.fillStyle = '#9b59b6'; g.fill();
      rr(g, 860, wy, 120, 118, 22); g.fillStyle = '#0f172a'; g.fill();
      g.strokeStyle = '#7ee8ff'; g.lineWidth = 4; g.stroke();
      drawIconProp(g, 'watch', 920, wy + 59, 64, { color: '#4ade80', glowAmt: 16 });
      // Live floating telemetry readout
      rr(g, 1190, 320, 560, 220, 16); g.fillStyle = 'rgba(10,16,28,0.9)'; g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
      text(g, 'VITALS LINKED · WRIST PROBE', 1470, 375, { size: 22, color: '#7ee8ff', spacing: 2 });
      text(g, 'PROMISE ME YOU CHECK IT', 1470, 455, { size: 32, color: '#fde68a' });
    });
  }
});

// s26: Split-Panel Comparison — Biological Instinct vs Digital Wrist Gauge
registerShot('s26_split_instinct', {
  draw(g, t, info) {
    splitComparePanel(g, t, [
      {
        label: 'HUMAN INSTINCT · NOCICEPTORS',
        draw(gg, tt, x0, cw, H) {
          gg.fillStyle = '#191326'; gg.fillRect(x0, 0, cw, H);
          const GY = 840;
          gg.fillStyle = '#120e1c'; gg.fillRect(x0, GY, cw, H - GY);
          glow(gg, x0 + cw / 2, 460, 280, '#fbbf24', 0.22);
          drawFigure(gg, { x: x0 + cw / 2, y: GY, s: 1.25, facing: 1, pose: POSES.recoil, outfit: CAST.mc, expr: 'shocked', blink: blinkAt(tt) });
          drawIconProp(gg, 'zap', x0 + cw / 2 + 170, 420, 96, { color: '#ffd026', glowAmt: 22 });
          text(gg, '0.02s REFLEX FLINCH', x0 + cw / 2, 920, { size: 28, color: '#fde68a' });
        },
      },
      {
        label: 'EXTERNAL GAUGE · MANUAL CHECK',
        draw(gg, tt, x0, cw, H) {
          gg.fillStyle = '#0d1726'; gg.fillRect(x0, 0, cw, H);
          const GY = 840;
          gg.fillStyle = '#09101a'; gg.fillRect(x0, GY, cw, H - GY);
          ecgMonitor(gg, tt, { x: x0 + 130, y: 260, w: cw - 260, h: 330, bpm: 84, color: '#38bdf8', label: 'DELAYED TELEMETRY' });
          drawIconProp(gg, 'watch', x0 + cw / 2, 710, 88, { color: '#7ee8ff', glowAmt: 16 });
          text(gg, 'ONLY WORKS IF YOU LOOK', x0 + cw / 2, 920, { size: 28, color: '#94a3b8' });
        },
      },
    ]);
  }
});

// s27: Emergency Broadcast Studio — News Desk + Siren Strobe Alert
registerShot('s27_sirens_news', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'impact', { at: 0.2, amt: 0.65 });
    const GY = 907;
    layer(g, cam, 1.0, () => {
      newsDesk(g, t, {
        banner: 'BREAKING NEWS',
        sub: 'WAREHOUSE COLLAPSE ON 5TH AVE — TWO CHILDREN TRAPPED',
        floorY: GY,
        accent: '#dc2626',
      }, (gg, sx, sy, sw, sh) => {
        gg.fillStyle = '#180c12'; gg.fillRect(sx, sy, sw, sh);
        realisticFire(gg, t, { x: sx + sw / 2, y: sy + sh, w: 460, h: 260, seed: 27 });
        drawIconProp(gg, 'siren', sx + 75, sy + 65, 58, { color: Math.sin(t * 22) > 0 ? '#ef4444' : '#3b82f6', glowAmt: 20 });
      });
      drawSeatedFigure(g, { x: 690, y: GY - 36, s: 1.38, facing: 1, outfit: { top: 'suit', color: '#334155', head: 'none' }, expr: 'worried', talk: talkAmount(info.globalT) }, GY - 182);
    });
  }
});

// s28: Corrugated Industrial Warehouse Engulfed in Flames (Zero void boxes, sawtooth roof + realisticFire!)
registerShot('s28_warehouse', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'handheld', { amt: 0.6 });
    const GY = 860;
    layer(g, cam, 0.7, () => {
      g.fillStyle = '#140c10'; g.fillRect(-400, -200, 2720, 1480);
      glow(g, 960, 480, 720, '#ff4d00', 0.35);
      // Sawtooth industrial roof + corrugated warehouse wall
      g.fillStyle = '#241b22'; g.fillRect(180, GY - 480, 1560, 480);
      for (let rx = 180; rx < 1740; rx += 312) {
        poly(g, [[rx, GY - 480], [rx + 180, GY - 585], [rx + 312, GY - 480]], '#2d222b');
      }
      // Corrugated steel wall grooves + glowing broken multi-pane windows + roll-up loading shutter
      g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 4;
      for (let gx = 210; gx < 1710; gx += 42) seg(g, [[gx, GY - 460], [gx, GY]], 4, 'rgba(0,0,0,0.25)');
      for (const wx of [320, 1340]) {
        rr(g, wx, GY - 390, 260, 150, 6); g.fillStyle = '#ff6b1a'; g.fill();
        seg(g, [[wx + 130, GY - 390], [wx + 130, GY - 240]], 8, '#1a1216');
        seg(g, [[wx, GY - 315], [wx + 260, GY - 315]], 8, '#1a1216');
      }
      // Partially collapsed roll-up cargo bay revealing burning interior + 2 kids
      rr(g, 740, GY - 360, 440, 360, 6); g.fillStyle = '#2d0b08'; g.fill();
      g.fillStyle = '#3f3542'; g.fillRect(740, GY - 360, 440, 75);
      for (let sy = GY - 345; sy < GY - 290; sy += 18) seg(g, [[745, sy], [1175, sy]], 3, '#1f1922');
      g.fillStyle = '#18141c'; g.fillRect(-400, GY, 2720, 320);
    });
    layer(g, cam, 1.0, () => {
      realisticFire(g, t, { x: 840, y: GY, w: 320, h: 310, seed: 11, tongues: 12 });
      realisticFire(g, t, { x: 1080, y: GY, w: 300, h: 280, seed: 19, tongues: 10 });
      drawFigure(g, { x: 910, y: GY, s: 1.0, facing: 1, pose: POSES.handsOnHead, outfit: CAST.kid1, expr: 'scared' });
      drawFigure(g, { x: 1020, y: GY, s: 1.0, facing: -1, pose: POSES.scared, outfit: CAST.kid2, expr: 'cry' });
      drawIconProp(g, 'flame', 220, 210, 72, { color: '#ef4444', glowAmt: 18 });
      text(g, 'TRAPPED INSIDE COLLAPSE', 300, 210, { size: 32, color: '#fca5a5', align: 'left', spacing: 2 });
    });
  }
});

// s29: Firefighters Recoiling Backwards While MC Walks Straight Into Lethal Fire
registerShot('s29_walk_into_fire', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'pushFast', { amt: 0.7 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      g.fillStyle = '#1a0c0e'; g.fillRect(-400, -200, 2720, 1480);
      // Red Fire Engine cab, extending silver ladder & emergency strobes on far left
      rr(g, 60, GY - 260, 390, 220, 14); g.fillStyle = '#b91c1c'; g.fill();
      rr(g, 60, GY - 125, 390, 22, 4); g.fillStyle = '#f8fafc'; g.fill();
      rr(g, 295, GY - 230, 125, 95, 8); g.fillStyle = '#93c5fd'; g.fill();
      seg(g, [[65, GY - 265], [460, GY - 355]], 10, '#cbd5e1');
      seg(g, [[80, GY - 285], [475, GY - 375]], 10, '#94a3b8');
      rr(g, 290, GY - 278, 70, 20, 6); g.fillStyle = Math.sin(t * 20) > 0 ? '#ef4444' : '#3b82f6'; g.fill();
      circle(g, 155, GY - 28, 36, '#111'); circle(g, 375, GY - 28, 36, '#111');
      glow(g, 325, GY - 275, 130, Math.sin(t * 20) > 0 ? '#ef4444' : '#3b82f6', 0.85);
      // Burning warehouse portal on right half
      rr(g, 1220, GY - 450, 620, 450, 10); g.fillStyle = '#360a05'; g.fill();
      g.fillStyle = '#151018'; g.fillRect(-400, GY, 2720, 320);
    });
    layer(g, cam, 1.0, () => {
      // Two firefighters pulling backwards in shock (+8 deg tilt)
      g.save(); g.translate(640, GY); g.rotate(-0.14);
      drawFigure(g, { x: 0, y: 0, s: 1.15, facing: 1, pose: POSES.recoil, outfit: CAST.firefighter, expr: 'shocked', shadow: false });
      g.restore();
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(640, GY + 2, 42, 7, 0, 0, Math.PI * 2); g.fill();

      // MC striding calmly forward right into wall of realisticFire
      const mx = lerp(820, 1340, ease.out(prog(t, 0.4, info.dur)));
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(mx, GY + 2, 42, 7, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, { x: mx, y: GY, s: 1.22, facing: 1, pose: walkPose(t * 1.6), outfit: CAST.mc, expr: 'determined', blink: blinkAt(t), rim: { color: '#ff8c00', w: 5.5 } });
      realisticFire(g, t, { x: 1520, y: GY, w: 540, h: 420, seed: 29, tongues: 14 });
    });
  }
});
