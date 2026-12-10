import { registerShot } from '../../../../engine/core.js';

registerShot('s001', {
  duration: 2.5,
  draw: (g, t, info) => {
    // Clinical-Pop Style: Glucose Gauge
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 1080, 1920);
    // Draw gauge placeholder
    g.fillStyle = '#ff0055';
    g.beginPath();
    g.arc(540, 960, 200, 0, Math.PI * 2 * Math.min(1, t / 2.0));
    g.fill();
  }
});
