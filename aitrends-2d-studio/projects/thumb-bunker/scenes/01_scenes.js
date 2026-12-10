import { E, registerShot } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawSaraBigFace } from '/shared_assets/cast/sara_CANONICAL.js';
import { drawBunkerInterior } from '/project/scenes/sets/_bunker_assets.js';

registerShot('s001', {
  draw(g) {
    const { W, H } = E;
    const GY = H - 340;

    // 1. Lit bunker vault interior
    drawBunkerInterior(g, W, H, GY, 1.8, { o2Pct: 12, doorClose: 0.58, alarm: true });

    // Warm crimson/amber radial backlight behind characters
    const bgGlow = g.createRadialGradient(W * 0.5, 1380, 60, W * 0.5, 1380, 640);
    bgGlow.addColorStop(0, 'rgba(251, 113, 133, 0.34)');
    bgGlow.addColorStop(0.55, 'rgba(251, 191, 36, 0.16)');
    bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = bgGlow;
    g.fillRect(0, 720, W, 1200);

    // 2. Top dark slate-navy header band fading smoothly into the vault
    const topG = g.createLinearGradient(0, 0, 0, 780);
    topG.addColorStop(0, '#090d1a');
    topG.addColorStop(0.68, '#090d1a');
    topG.addColorStop(1, 'rgba(9,13,26,0)');
    g.fillStyle = topG;
    g.fillRect(0, 0, W, 780);

    // 3. Bottom-left: MC (HERO) stressed hard-choice expression
    bigFace(g, 280, 1410, 185, {
      outfit: HERO,
      expr: 'panic',
      rimColor: '#ffd166',
      tilt: -0.05
    });

    // 4. Bottom-right: SARA upgraded plunging neckline & bust, pleading
    drawSaraBigFace(g, 800, 1410, 185, {
      expr: 'pleading',
      rimColor: '#ff758f',
      tilt: 0.05
    });
  }
});
