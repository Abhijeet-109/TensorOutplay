// engine/cam3d.js — Deterministic 2.5D/3D perspective camera rig placing 2D canvas layers as textured planes at Z depths.
import * as THREE from '/engine/vendor/three.module.js';

let _ctx = null;

function ensureRenderer(w, h) {
  if (_ctx && _ctx.w === w && _ctx.h === h) return _ctx;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true, antialias: true, alpha: true });
  } catch (e) {
    throw new Error('WebGL context creation failed in cam3d.js: ' + e.message);
  }
  const gl = renderer.getContext();
  if (!gl || gl.isContextLost()) {
    throw new Error('WebGL context creation failed in cam3d.js: null or lost context');
  }
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 200);
  _ctx = { w, h, canvas, renderer, scene, camera, pool: [] };
  return _ctx;
}

function getPlaneSlot(ctx, idx, w, h) {
  if (!ctx.pool[idx]) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const lg = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const geo = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.Mesh(geo, mat);
    ctx.scene.add(mesh);
    ctx.pool[idx] = { c, lg, tex, mat, mesh };
  }
  const slot = ctx.pool[idx];
  if (slot.c.width !== w || slot.c.height !== h) {
    slot.c.width = w; slot.c.height = h;
  }
  return slot;
}

/**
 * Deterministic 3D camera rig rendering 2D layer callbacks on Z-depth planes.
 * @param {CanvasRenderingContext2D} g2d target 2D canvas context
 * @param {number} W logical width (e.g. 1080)
 * @param {number} H logical height (e.g. 1920)
 * @param {Array<{z:number, draw:Function, blur?:number}>} layers sorted back-to-front
 * @param {{x?:number, y?:number, z?:number, yaw?:number, pitch?:number, fov?:number, focusZ?:number, dof?:number}} cam
 */
export function renderCam3D(g2d, W, H, layers, cam = {}) {
  const outW = g2d.canvas.width, outH = g2d.canvas.height;
  const ctx = ensureRenderer(outW, outH);
  const fov = cam.fov ?? 42;
  const baseDist = (H / 2) / Math.tan((fov * Math.PI / 180) / 2);
  // Normalize world units so 1 unit = H / 10 (e.g. 192px)
  const unit = H / 10;
  const camDist = baseDist / unit;

  ctx.camera.fov = fov;
  ctx.camera.aspect = outW / outH;
  ctx.camera.updateProjectionMatrix();
  ctx.camera.position.set((cam.x || 0) / unit, -(cam.y || 0) / unit, camDist + (cam.z || 0));
  ctx.camera.rotation.set(cam.pitch || 0, cam.yaw || 0, 0, 'YXZ');

  for (let i = 0; i < ctx.pool.length; i++) ctx.pool[i].mesh.visible = false;

  layers.forEach((L, idx) => {
    const slot = getPlaneSlot(ctx, idx, outW, outH);
    const lg = slot.lg;
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.clearRect(0, 0, outW, outH);
    const pxScale = outW / W;
    lg.setTransform(pxScale, 0, 0, pxScale, 0, 0);
    const dofBlur = cam.dof ? Math.min(18, Math.abs((L.z || 0) - (cam.focusZ ?? 0)) * cam.dof) : (L.blur || 0);
    if (dofBlur > 0.2) lg.filter = `blur(${(dofBlur * pxScale).toFixed(1)}px)`;
    L.draw(lg);
    lg.filter = 'none';
    slot.tex.needsUpdate = true;

    const z = L.z || 0;
    const distFromCam = Math.max(0.5, camDist - z);
    const planeH = 2 * distFromCam * Math.tan((fov * Math.PI / 180) / 2);
    const planeW = planeH * (outW / outH);
    slot.mesh.position.set(0, 0, z);
    slot.mesh.scale.set(planeW, planeH, 1);
    slot.mesh.visible = true;
  });

  ctx.renderer.render(ctx.scene, ctx.camera);
  g2d.save();
  g2d.setTransform(1, 0, 0, 1, 0, 0);
  g2d.drawImage(ctx.canvas, 0, 0, outW, outH);
  g2d.restore();
}
