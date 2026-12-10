import { E, backdrop, registerShot } from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawDoom, drawDoomMaskCloseUp } from '/shared_assets/cast/doom_CANONICAL.js';

function stage(g, W, H, GY) {
  backdrop(g, ['#040807', '#081711', '#0c2419']);
  g.fillStyle = '#060c0a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
}

registerShot('s001', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawDoom(g, { x: W * 0.5, y: GY, s: 4.7, angle: 'front', pose: 'stand', rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'DOCTOR DOOM', status: 'ANGLE 1: FRONT HEROIC', dotColor: '#22ff66', boxed: false, y: 220 });
  }
});

registerShot('s002', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawDoom(g, { x: W * 0.5, y: GY, s: 4.7, facing: 1, angle: 'threeQuarter', pose: 'stand', rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'DOCTOR DOOM', status: 'ANGLE 2: 3/4 VIEW', dotColor: '#22ff66', boxed: false, y: 220 });
  }
});

registerShot('s003', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawDoom(g, { x: W * 0.5, y: GY, s: 4.7, facing: 1, angle: 'side', pose: 'stand', rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'DOCTOR DOOM', status: 'ANGLE 3: SIDE PROFILE', dotColor: '#22ff66', boxed: false, y: 220 });
  }
});

registerShot('s004', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawDoom(g, { x: W * 0.5, y: GY, s: 4.7, angle: 'back', rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'DOCTOR DOOM', status: 'ANGLE 4: BACK CAPE', dotColor: '#22ff66', boxed: false, y: 220 });
  }
});

registerShot('s005', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawDoom(g, { x: W * 0.5, y: GY, s: 4.7, angle: 'front', pose: 'crossArms', rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'DOCTOR DOOM', status: 'POSE: CROSSED ARMS', dotColor: '#fbbf24', boxed: false, y: 220 });
  }
});

registerShot('s006', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawDoom(g, { x: W * 0.5, y: GY, s: 4.7, facing: 1, angle: 'threeQuarter', pose: 'raise', arcane: 1.3, rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'DOCTOR DOOM', status: 'POSE: ARCANE GAUNTLET', dotColor: '#22ff66', boxed: false, y: 220 });
  }
});

registerShot('s007', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, ['#040706', '#091510', '#0e2218']);
    drawDoomMaskCloseUp(g, W * 0.5, H * 0.52, 235, { eyeGlow: 0.12, hood: true, rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'MASK MACRO', status: 'SHADOWED STEEL', dotColor: '#94a3b8', boxed: false, y: 220 });
  }
});

registerShot('s008', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, ['#040706', '#091510', '#0e2218']);
    drawDoomMaskCloseUp(g, W * 0.5, H * 0.52, 235, { eyeGlow: 1.0, hood: true, rimColor: '#22ff66' });
    hudHeader(g, lt, { title: 'MASK MACRO', status: 'EMERALD EYES IGNITED', dotColor: '#22ff66', boxed: false, y: 220 });
  }
});
