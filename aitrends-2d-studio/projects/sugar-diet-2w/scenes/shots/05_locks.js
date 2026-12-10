// scenes/shots/05_locks.js
import { registerShot } from "../../../../engine/core.js";

registerShot('s000', {
  id: "s005",
  duration: 5.5,
  render: async () => {
    // Clinical-Pop Style: Insulin Locks
    const cell = visual.shape('cell_membrane');
    const lock = visual.icon('lock_red', { scale: 1.2 });

    camera.cutCurve('x', -1, 0.3);
    cell.display(lock);
    await lock.animate({ rotation: 90, duration: 0.5 });
  }
});
