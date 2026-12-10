import { registerShot } from '../../../../engine/core.js';

registerShot('s003', {
  duration: 3.0,
  draw: (g, t, info) => {
    // Clinical-Pop Style: Jake Interaction
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#000';
    g.font = '60px Arial';
    g.textAlign = 'center';
    g.fillText('JAKE: "Just a sugar crash?"', 540, 800);
    if (t > 1.0) g.fillText('WRONG.', 540, 1000);
  }
});
