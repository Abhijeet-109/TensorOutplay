// scenes/01_hook.js — s001 ("Drinking ocean water"), s002 ("sounds like a terrible idea."), s003 ("Your kidneys agree.")
import {
  E, FONTS, clamp, lerp, prog, ease, alpha, radGrad, text, circle, registerShot,
} from '/engine/core.js';
import { blinkAt, bigFace } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { drawAnatomicalKidneys } from '/engine/longform.js';
import {
  drawMidnightOceanWorld,
  drawSeawaterCup,
} from '/project/scenes/sets/_ocean_assets.js';
import {
  LOOP_STATE,
  loopPhase,
  editorialHeader,
  drawHeroRaftComposite,
} from '/project/scenes/_loop.js';

registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.dur;
    const gt = info.globalT;
    // Frame 0 exact LOOP_STATE -> gentle dolly-in push toward HERO/cup for zoomThrough seam into s002
    const pPush = ease.power2In(prog(lt, 0.0, dur));
    const zoom = lerp(LOOP_STATE.cam.zoom, 1.14, pPush);
    const camX = lerp(0, -18, pPush);
    const camY = lerp(0, -28, pPush);

    drawHeroRaftComposite(g, gt, lt, {
      W: E.W,
      H: E.H,
      camX,
      camY,
      zoom,
      expr: 'skeptical',
      blink: blinkAt(lt, 0.8),
      cupTremor: 0.12 * pPush,
    });

    // Header appears cleanly at 0.16s (never visible at frame 0 for clean seamless loop!)
    editorialHeader(g, lt, dur, '35 g/L SALINITY', 'OCEAN WATER', {
      kColor: '#7ee8ff',
      hColor: '#ffffff',
      start: 0.16,
      endFade: 0.14,
    });
  },
});

registerShot('s002', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pCam = ease.power3Out(prog(lt, 0.0, dur));
    const zoom = lerp(0.92, 1.07, pCam);
    const camX = Math.sin(loopPhase(18, gt)) * 14;
    const camY = Math.cos(loopPhase(12, gt)) * 9;

    g.save();
    g.translate(W * 0.5, H * 0.52);
    g.scale(zoom, zoom);
    g.translate(-W * 0.5, -H * 0.52);

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 860,
      storm: 0.35,
      lunarBoost: 0.85,
      macroBlur: 0.65,
      camX,
      camY,
    });

    // Dark vignette focus around bigFace
    g.fillStyle = radGrad(g, 540, 860, 140, 880, [
      alpha('#020617', 0.08),
      alpha('#020617', 0.68),
    ]);
    g.fillRect(-100, -100, W + 200, H + 200);

    const swayX = Math.sin(lt * 2.2) * 8;
    bigFace(g, 500 + swayX, 890, 290, {
      outfit: HERO,
      expr: lt > 0.7 ? 'worried' : 'skeptical',
      blink: blinkAt(lt, 1.15),
      look: [0.5, 0.35],
      rimColor: '#ffaa00',
      rim2: { color: '#7ee8ff', side: 1 },
    });

    // Foreground trembling cup held in lower-right corner
    const cupY = lerp(1280, 1210, ease.power2Out(prog(lt, 0.0, 0.9)));
    drawSeawaterCup(g, 790, cupY, 1.48, lt, gt, {
      fill: 0.84,
      showIons: 1.0,
      tilt: -0.09,
      tremor: 0.42,
    });
    g.restore();

    editorialHeader(g, lt, dur, 'OSMOLARITY ~1,200 mOsm/L', 'TERRIBLE IDEA', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.14,
      endFade: 0.14,
    });
  },
});

registerShot('s003', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pZoom = ease.power3Out(prog(lt, 0.0, dur));
    const scaleBody = lerp(1.92, 2.28, pZoom);

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 920,
      storm: 0.3,
      lunarBoost: 0.65,
      macroBlur: 0.85,
      camX: 0,
      camY: 0,
    });

    g.fillStyle = alpha('#040a18', 0.76);
    g.fillRect(0, 0, W, H);

    // Canonical 8-head Vitruvian X-ray body + properly scaled lumbar kidneys inside torso (skull kept below Y=400 header zone)
    const bodyY = lerp(1245, 1300, pZoom);
    const bodyS = lerp(1.88, 2.08, pZoom);
    drawHumanAnatomyLayer(g, 'xray', 540, bodyY, bodyS, lt);

    const kStrain = ease.power2Out(prog(lt, 0.25, dur));
    // Subtle pulse behind lumbar renal zone
    const pulseR = 135 + Math.sin(lt * 7.5) * 14;
    circle(g, 540, bodyY - 190 * (bodyS / 2.0), pulseR, alpha('#f59e0b', 0.16 * kStrain));

    drawAnatomicalKidneys(g, lt, {
      x: 540,
      y: bodyY - 192 * (bodyS / 2.0),
      s: bodyS * 0.40,
      strain: 0.45 + 0.55 * kStrain,
    });

    editorialHeader(g, lt, dur, 'MAX RENAL CEILING', '~1,200 mOsm/L', {
      kColor: '#fbbf24',
      hColor: '#ffaa00',
      start: 0.10,
      endFade: 0.14,
    });
  },
});
