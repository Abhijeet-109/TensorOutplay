import { registerShot } from '../../../../engine/core.js';

registerShot('s002', {
  duration: 2.0,
  draw: (g, t, info) => {
    // Clinical-Pop Style: Desaturation Flash
    g.fillStyle = t < 0.2 ? '#ffffff' : '#e0e0e0';
    g.fillRect(0, 0, 1080, 1920);
    // Draw placeholder text
    g.fillStyle = '#000';
    g.font = '60px Arial';
    g.textAlign = 'center';
    g.fillText('THE SLUDGE SETS IN', 540, 960);
  }
});
