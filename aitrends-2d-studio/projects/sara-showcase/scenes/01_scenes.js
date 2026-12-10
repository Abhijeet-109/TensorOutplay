import { E, backdrop, registerShot } from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { POSES } from '/engine/rig2d.js';
import { drawSara, drawSaraBigFace } from '/shared_assets/cast/sara_CANONICAL.js';

function stage(g, W, H, GY) {
  backdrop(g, ['#090714', '#160e24', '#26132d']);
  g.fillStyle = '#0f0b1a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
}

registerShot('s001', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawSara(g, { x: W * 0.5, y: GY, s: 3.8, angle: 'front', expr: 'smile', rimColor: '#ffc68a' });
    hudHeader(g, lt, { title: 'SARA CANONICAL', status: 'ANGLE 1: FRONT VIEW', dotColor: '#fb7185', boxed: false, y: 220 });
  }
});

registerShot('s002', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawSara(g, { x: W * 0.5, y: GY, s: 3.8, facing: 1, angle: 'threeQuarter', pose: POSES.relaxed, expr: 'flirty', rimColor: '#ffc68a' });
    hudHeader(g, lt, { title: 'SARA CANONICAL', status: 'ANGLE 2: 3/4 VIEW', dotColor: '#fb7185', boxed: false, y: 220 });
  }
});

registerShot('s003', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawSara(g, { x: W * 0.5, y: GY, s: 3.8, facing: 1, angle: 'side', pose: POSES.wave, expr: 'smile', rimColor: '#ffc68a' });
    hudHeader(g, lt, { title: 'SARA CANONICAL', status: 'ANGLE 3: SIDE PROFILE', dotColor: '#fb7185', boxed: false, y: 220 });
  }
});

registerShot('s004', {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawSara(g, { x: W * 0.5, y: GY, s: 3.8, angle: 'back', rimColor: '#ffc68a' });
    hudHeader(g, lt, { title: 'SARA CANONICAL', status: 'ANGLE 4: BACK VIEW', dotColor: '#fb7185', boxed: false, y: 220 });
  }
});

registerShot('s005', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, ['#090714', '#160e24', '#26132d']);
    drawSaraBigFace(g, W * 0.5, H * 0.46, 240, { expr: 'smile', rimColor: '#ffc68a' });
    hudHeader(g, lt, { title: 'EXPRESSION 1', status: 'SWEET & ROMANTIC', dotColor: '#fb7185', boxed: false, y: 220 });
  }
});

registerShot('s006', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, ['#090714', '#160e24', '#26132d']);
    drawSaraBigFace(g, W * 0.5, H * 0.46, 240, { expr: 'wink', rimColor: '#ffc68a' });
    hudHeader(g, lt, { title: 'EXPRESSION 2', status: 'FLIRTY WINK', dotColor: '#fbbf24', boxed: false, y: 220 });
  }
});

registerShot('s007', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, ['#090714', '#160e24', '#26132d']);
    drawSaraBigFace(g, W * 0.5, H * 0.46, 240, { expr: 'guilty', rimColor: '#f43f5e' });
    hudHeader(g, lt, { title: 'EXPRESSION 3', status: 'GUILTY / SNEAKY SMIRK', dotColor: '#ef4444', boxed: false, y: 220 });
  }
});

registerShot('s008', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, ['#090714', '#160e24', '#26132d']);
    drawSaraBigFace(g, W * 0.5, H * 0.46, 240, { expr: 'pleading', rimColor: '#fbbf24' });
    hudHeader(g, lt, { title: 'EXPRESSION 4', status: 'PLEADING / CAUGHT', dotColor: '#fbbf24', boxed: false, y: 220 });
  }
});
