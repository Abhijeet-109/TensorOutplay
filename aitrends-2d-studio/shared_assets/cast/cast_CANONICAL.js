// shared_assets/cast/cast_CANONICAL.js — THE ONLY CAST. Single source of truth for every Tensor Outplay video.
// Projects must NOT define their own characters. scenes/cast.js in every project is just:
//     export * from '/shared_assets/cast/cast_CANONICAL.js';
// New character? Only the channel owner may approve it. Add it HERE (one place), never inside a project.
// Pass characters to the rig as:  drawFigure(g, { ..., outfit: HERO, expr: 'scared' })   (expr is a STRING key of EXPR)

// Main character (the narrator / MC). Signature deep-blue hoodie. LOCKED.
export const HERO = { id: 'mc', top: 'hoodie', color: '#1e56a0', color2: '#153e75', legs: null, rim: '#ffaa00', rim2: '#7ee8ff' };
// MC in a hood (cold scenes: poles, winter).
export const HERO_PARKA = { id: 'mc', top: 'hoodie', color: '#1e56a0', color2: '#153e75', head: 'hood', legs: null, rim: '#ffaa00', rim2: '#7ee8ff' };
// Friend 1: green hoodie + backwards cap.
export const JAKE = { id: 'jake', top: 'hoodie', color: '#27ae60', color2: '#1e8449', head: 'capBack', headColor: '#27ae60', legs: null, rim: '#ffaa00' };
// Friend 2: violet jersey + ponytail.
export const MAYA = { id: 'maya', top: 'jersey', color: '#9b59b6', color2: '#7d3c98', head: 'ponytail', headColor: '#120d18', legs: null, rim: '#ffaa00' };
// Supporting cast (from earlier videos).
export const DOC = { id: 'doc', top: 'labcoat', color: '#f0ecf6', face: 'glasses', legs: null };
export const KID = { id: 'kid', top: 'tshirt', color: '#f1c40f', kid: true };
export const KID2 = { id: 'kid2', top: 'tshirt', color: '#e67e22', kid: true };
export const FIREFIGHTER = { id: 'firefighter', top: 'tracksuit', color: '#b91c1c', head: 'helmet', headColor: '#fbbf24' };
