// scenes/shots/07_crash.js
import { registerShot } from "../../../../engine/core.js";

registerShot('s000', {
  id: "s007",
  duration: 7.0,
  render: async () => {
    // Clinical-Pop Style: The Final Crash
    const mc = rig.get('hero');

    camera.zoom(1.2, 0.3);
    await mc.animate({ position: 'slump', duration: 1.0 });
    visual.glitchEffect(0.9, { duration: 0.5 });
    visual.textOverlay('RESET SENSITIVITY NOW');
  }
});
