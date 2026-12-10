import { E, backdrop, registerShot } from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawStrange, drawStrangeFaceCloseUp } from '/shared_assets/cast/strange_CANONICAL.js';

const BG = ['#0a0612', '#170d22', '#26121c'];
function stage(g, W, H, GY) {
  backdrop(g, BG);
  g.fillStyle = '#08050c';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
}
const ACC = '#ff9a3c';
const full = (id, status, dot, extra) => registerShot(id, {
  draw(g, lt) {
    const { W, H } = E; const GY = H - 300;
    stage(g, W, H, GY);
    drawStrange(g, Object.assign({ x: W * 0.5, y: GY, s: 4.9, rimColor: ACC }, extra));
    hudHeader(g, lt, { title: 'DOCTOR STRANGE', status, dotColor: dot, boxed: false, y: 220 });
  }
});
full('s001', 'ANGLE 1: FRONT HEROIC', ACC, { angle: 'front' });
full('s002', 'ANGLE 2: 3/4 VIEW', ACC, { facing: 1, angle: 'threeQuarter' });
full('s003', 'ANGLE 3: SIDE PROFILE', ACC, { facing: 1, angle: 'side' });
full('s004', 'ANGLE 4: BACK CLOAK', ACC, { angle: 'back' });
full('s005', 'POSE: TWIN MANDALAS', '#fbbf24', { angle: 'front', pose: 'dual', s: 4.4 });
full('s006', 'POSE: SHIELD RAISED', ACC, { facing: 1, angle: 'threeQuarter', pose: 'raise' });
registerShot('s007', {
  draw(g, lt) {
    const { W, H } = E;
    backdrop(g, BG);
    drawStrangeFaceCloseUp(g, W * 0.5, H * 0.5, 300, { collar: true, rimColor: ACC });
    hudHeader(g, lt, { title: 'FACE MACRO', status: 'THE SORCERER SUPREME', dotColor: '#94a3b8', boxed: false, y: 220 });
  }
});
full('s008', 'EYE OF AGAMOTTO IGNITED', '#22ff66', { angle: 'front', eye: 1 });
