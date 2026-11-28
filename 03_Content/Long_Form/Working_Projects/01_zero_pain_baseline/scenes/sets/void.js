// sets/void.js — Technical void with blueprint grids and neural schematics
import { E, V, layer, backdrop, seg, circle, glow, alpha, linGrad } from '/engine/core.js';
import * as UI from '/engine/ui2d.js';

export function voidSet(g, t, cam = { z: 1, x: 0, y: 0 }) {
  const CX = E.W / 2, CY = E.H / 2;

  layer(g, cam, 0.1, (g) => {
    backdrop(g, ['#090812', '#121024', '#0d0a1a']);

    // Subtle drifting technical grid
    g.strokeStyle = 'rgba(70, 110, 180, 0.14)';
    g.lineWidth = 1.5;
    const gridStep = 80;
    const offsetX = (t * 15) % gridStep;
    for (let x = -gridStep; x <= E.W + gridStep; x += gridStep) {
      g.beginPath(); g.moveTo(x - offsetX, 0); g.lineTo(x - offsetX, E.H); g.stroke();
    }
    for (let y = 0; y <= E.H; y += gridStep) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke();
    }
  });

  return { CX, CY };
}

// Draw stylized human neural spine diagram
export function drawNeuralNetwork(g, cx, cy, active = true, t = 0) {
  g.save();
  g.translate(cx, cy);

  // Central spine column
  const spineColor = active ? '#38bdf8' : '#64748b';
  seg(g, [[0, -220], [0, 180]], 6, spineColor);

  // Peripheral nerve branches
  const branchCount = 8;
  for (let i = 0; i < branchCount; i++) {
    const y = -160 + i * 44;
    const pulse = Math.sin(t * 8 - i * 0.6);
    const col = active && pulse > 0.3 ? '#f59e0b' : 'rgba(56, 189, 248, 0.35)';

    // Left nerve
    seg(g, [[0, y], [-60, y - 10], [-130, y + 20]], 3, col);
    circle(g, -130, y + 20, 5, col);

    // Right nerve
    seg(g, [[0, y], [60, y - 10], [130, y + 20]], 3, col);
    circle(g, 130, y + 20, 5, col);
  }

  // Brain cluster glow
  circle(g, 0, -230, 24, spineColor);
  glow(g, 0, -230, 80, spineColor, active ? 0.45 : 0.15);

  g.restore();
}
