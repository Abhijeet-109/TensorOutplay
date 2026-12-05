// scenes/_loop.js — Seamless Loop Anchor (frame 0 and final frame are identical)
// Phase-locked to T = 28.76s so every repeating motion completes integer cycles k.
export const LOOP_T = 28.76;
export const GY = 1760;

export const LOOP_STATE = {
  T: LOOP_T,
  W: 1080,
  H: 1920,
  GY,
  camera: {
    x: 0,
    y: 170,          // center (540, 1130) relative to (540, 960)
    z: 1.0,
    r: 0,
    swayAmp: 3,      // handheld sway amplitude 3px (phase-locked)
  },
  hero: {
    x: 380,
    y: GY,
    scale: 1.0,      // normalized state multiplier
    heightScale: 1.65, // ~390px visual height at camera zoom 1.0
    facing: 1,       // screen-right
    expr: 'worried',
    talk: 0,
    breathPhase: 0,
    // Local character space IK pose: arm raised ~70 deg holding gauntlet
    pose: {
      head: [7, -207],
      sh: [1, -174],
      hip: [0, -100],
      eF: [28, -190],
      hF: [48, -214],
      eB: [-9, -137],
      hB: [-12, -102],
      kF: [7, -50],
      fF: [6, 0],
      kB: [-6, -50],
      fB: [-11, 0],
    },
  },
  gauntlet: {
    offsetX: 98,
    offsetY: -362,
    scale: 0.22,
    snapProg: 0.62,
    energy: 0.85,
  },
  world: {
    cityLit: 1,
    warmDotX: 820,
    warmDotY: 1540,
    warmDotR: 9,
    warmDotIntensity: 1,
    crackIntensity: 0.55,
  },
  title: {
    kicker: 'WOULD YOU',
    main: 'SNAP…',
    kickerColor: '#94a3b8',
    mainColor: '#fbbf24',
    yKicker: 148,
    yMain: 224,
  },
  k: {
    stars: 36,
    embers: 18,
    gauntlet: 36,
    heartbeat: 36,   // ~75 bpm (0.80s)
    breathing: 7,
    fabric: 12,
    warmDot: 9,
  },
};

export const loopPhase = (k, t) => ((t / LOOP_T) * k * Math.PI * 2);
