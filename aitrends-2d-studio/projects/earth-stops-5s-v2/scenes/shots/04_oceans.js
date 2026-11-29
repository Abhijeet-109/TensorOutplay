// scenes/shots/04_oceans.js — Shots 10-11: "Supersonic winds shred cities... oceans unbulge and slam into continents."
import { registerShot, E, clamp, lerp, prog, ease, cameraRig, layer, glow, linGrad, text, FONTS, alpha, shake } from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { realisticFire, speedLines, dust } from '/engine/fx2d.js';
import { drawDetailedEarth } from '../sets/_earth_detailed.js';
import { spaceCosmos, detailedCitySkyline, megatsunamiWave } from '../sets/_earth_props.js';

registerShot('s10_shred_cities', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.45, focusY: 1050 });
    const p = clamp(lt / info.dur);
    const GY = 1480;

    layer(g, cam, 0.45, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#1f0c09', '#120812', '#060308']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(g, 540, 1280, 620, '#f97316', 0.25);
    });

    // City skyscrapers shearing violently off bedrock + layered realistic fire!
    layer(g, cam, 0.9, gg => {
      const [sx, sy] = shake(lt, 12, 22);
      gg.save();
      gg.translate(sx, sy);
      detailedCitySkyline(gg, GY, lt, { shear: lerp(0.15, 0.95, ease.power4In(p)), dir: 1 });
      realisticFire(gg, lt, { x: 320, y: GY + 20, scale: 1.45, wind: 0.7 });
      realisticFire(gg, lt, { x: 760, y: GY + 20, scale: 1.25, wind: 0.7 });
      gg.fillStyle = '#09070d';
      gg.fillRect(-100, GY, E.W + 200, 500);
      gg.restore();
    });

    layer(g, cam, 1.2, gg => {
      speedLines(gg, lt, { count: 42, angle: 0, speed: 2400, color: alpha('#fb923c', 0.34) });
      dust(gg, lt, { count: 32, color: alpha('#fed7aa', 0.35) });
      hudHeader(gg, lt, {
        title: 'SUPERSONIC WINDS',
        status: 'BEDROCK SHEAR',
        y: 250,
        dotColor: '#f97316'
      });
    });
  }
});

registerShot('s11_oceans_unbulge', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 1.1, focusY: 960 });
    const p = clamp(lt / info.dur);

    layer(g, cam, 0.45, gg => {
      spaceCosmos(gg, lt, { shift: lt, speed: 8, tint: '#0369a1' });
    });

    // Orbital Earth showing poleward ocean un-bulge
    layer(g, cam, 0.85, gg => {
      drawDetailedEarth(gg, 540, 740, 265, lt, {
        spinSpeed: 0,
        stopped: true,
        tsunamiSurge: ease.power4Out(p)
      });
    });

    // Foreground foaming megatsunami crashing right across lower tier!
    layer(g, cam, 1.1, gg => {
      const waveX = lerp(240, 880, ease.power4Out(p));
      megatsunamiWave(gg, waveX, 1620, 440, lt, { dir: 1 });
      hudHeader(gg, lt, {
        title: 'CENTRIFUGAL LOSS',
        status: 'MEGATSUNAMI SURGE',
        y: 250,
        dotColor: '#38bdf8'
      });
    });
  }
});
