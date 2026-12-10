// scenes/shots/06_chaos.js
import { registerShot } from "../../../../engine/core.js";

registerShot('s000', {
  id: "s006",
  duration: 8.0,
  render: async () => {
    // Clinical-Pop Style: Mitochondrial Chaos
    const mito = visual.rig('mitochondria');

    camera.rackFocus(0.3);
    mito.burn('sucrose', { color: '#76ff03' });
    await visual.glitchEffect(0.8, { duration: 1.0 });
  }
});
