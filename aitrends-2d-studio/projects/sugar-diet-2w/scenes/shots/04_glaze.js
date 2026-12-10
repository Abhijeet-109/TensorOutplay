// scenes/shots/04_glaze.js
import { registerShot } from "../../../../engine/core.js";

registerShot('s000', {
  id: "s004",
  duration: 7.0,
  render: async () => {
    // Clinical-Pop Style: Bloodstream Glaze
    const blood = visual.particleSystem('sugar_glaze', { color: '#00e5ff' });

    camera.zoom(1.5, 0.3, { easing: 'easeInCubic' });
    blood.emit(1000, { radius: 50 });
    await visual.blurEffect(0.5, { duration: 2.0 });
  }
});
