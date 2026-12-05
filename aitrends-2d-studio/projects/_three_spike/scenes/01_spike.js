import { cameraRig, layer, registerShot, prog, lerp } from '/engine/core.js';
import { renderCam3D } from '/engine/cam3d.js';
import { drawFigure, POSES } from '/engine/rig2d.js';
import {
  drawRailYardLayerSky,
  drawRailYardLayerFar,
  drawRailYardLayerMid,
  drawRailYardLayerRain,
  drawDogFull,
} from '/project/scenes/sets/_rail_assets.js';

const W = 1080, H = 1920, GY = H - 160;
const HERO_OUTFIT = { top: 'hoodie', color: '#1e56a0', emblem: true };

registerShot('s001', {
  draw(g, lt) {
    const cam = cameraRig(lt, 1.0, 'dollyIn', { zoom: 0.08 });
    layer(g, cam, 0.25, () => drawRailYardLayerSky(g, W, H, GY, lt));
    layer(g, cam, 0.55, () => drawRailYardLayerFar(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawRailYardLayerMid(g, W, H, GY, lt, -0.35);
      drawDogFull(g, W * 0.34, GY - 10, 1.55, lt, 'sit', 'sit', 1, false);
      drawFigure(g, { x: W * 0.65, y: GY, s: 1.35, facing: -1, outfit: HERO_OUTFIT, pose: POSES.reach, expr: 'worried', rim: '#ffaa00' });
    });
    layer(g, cam, 1.15, () => drawRailYardLayerRain(g, W, H, lt));
  }
});

registerShot('s002', {
  draw(g, lt) {
    const p = prog(lt, 0, 1.0);
    renderCam3D(g, W, H, [
      { z: -6.0, draw: (lg) => drawRailYardLayerSky(lg, W, H, GY, lt) },
      { z: -2.8, draw: (lg) => drawRailYardLayerFar(lg, W, H, GY, lt) },
      { z: 0.0, draw: (lg) => {
        drawRailYardLayerMid(lg, W, H, GY, lt, -0.35);
        drawDogFull(lg, W * 0.34, GY - 10, 1.55, lt, 'sit', 'sit', 1, false);
        drawFigure(lg, { x: W * 0.65, y: GY, s: 1.35, facing: -1, outfit: HERO_OUTFIT, pose: POSES.reach, expr: 'worried', rim: '#ffaa00' });
      }},
      { z: 1.2, draw: (lg) => drawRailYardLayerRain(lg, W, H, lt) },
    ], {
      z: lerp(0, -1.6, p),
      yaw: lerp(-0.04, 0.05, p),
      pitch: 0.015,
      focusZ: lerp(-2.8, 0.0, p),
      dof: 1.1,
    });
  }
});
