// scenes/shots/03_concrete_lattice_traffic.js — s009..s013: Skyscrapers, Bridge, Tetrahedral Silicate Lattice, Real Slider-Crank Engine, Swept Widebody Jet
import { registerShot, E, clamp, lerp, prog, ease, spring, waterfall, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, shade, text, FONTS } from '/engine/core.js';
import { hudHeader } from '/engine/ui2d.js';
import { fog, speedLines } from '/engine/fx2d.js';
import { drawSkyState, drawMicroCityscape, drawSuspensionBridge, drawCar, drawClockChip } from '../sets/world_oxygen.js';

// s009 (22.40 -> 25.05s): "At second three, every concrete skyscraper"
registerShot('s009', {
  draw(g, lt, info) {
    const crackT = (wordTime('concrete', 22.4) ?? 23.98) - info.shot.start;
    const crackAmt = ease.power2In(prog(lt, Math.max(0.4, crackT - 0.3), info.dur));
    const cam = cameraRig(lt, info.dur, crackAmt > 0.3 ? 'handheld' : 'dollyIn', { amt: 0.75 });
    const GY = E.H * 0.78;

    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness: 1, gy: GY, sunX: 830, sunY: 360 }));
    layer(g, cam, 0.6, gg => drawMicroCityscape(gg, lt, { gy: GY, blackness: 1, crackAmt, collapseAmt: crackAmt * 0.14 }));
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = '#090d16'; gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 4, '#334155');
    });

    drawClockChip(g, lt, { sec: '00:03', label: 'SECOND THREE', color: '#f97316', y: 225 });
    if (crackAmt > 0.25) {
      text(g, 'STRUCTURAL BONDS FAILING', E.W / 2, 1550, { size: 32, font: FONTS.ui, weight: 900, color: '#fb923c', spacing: 2, alpha: clamp((crackAmt - 0.25) * 2) });
    }
  }
});

// s010 (25.05 -> 27.10s): "and bridge crumbles into dust,"
registerShot('s010', {
  draw(g, lt, info) {
    const collapse = ease.power2In(prog(lt, 0.12, info.dur - 0.05));
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.0 });
    const GY = E.H * 0.78;

    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness: 1, gy: GY, sunX: 820, sunY: 350 }));
    layer(g, cam, 0.45, gg => drawMicroCityscape(gg, lt, { gy: GY - 80, blackness: 1, collapseAmt: 0.2 + collapse * 0.8 }));
    layer(g, cam, 1.0, gg => {
      drawSuspensionBridge(gg, lt, { gy: GY, collapse });
      fog(gg, GY - 180, 260, '#cbd5e1', 0.15 + 0.45 * collapse);
    });

    hudHeader(g, lt, { title: 'CONCRETE STRUCTURE', status: 'TOTAL DISINTEGRATION', y: 245, dotColor: '#ef4444' });
  }
});

// s011 (27.10 -> 29.24s): "because oxygen glues concrete together." — REAL Tetrahedral SiO4 Silicate Chains + Larger Ca2+ Interlayer Ions + Thermal Vibration!
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    g.fillStyle = '#070b14'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

    const glueT = (wordTime('glues', 27.0) ?? 28.0) - info.shot.start;
    const snapP = ease.power3In(prog(lt, Math.max(0.5, glueT - 0.25), info.dur - 0.12));

    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 890;
      rr(gg, cx - 395, cy - 360, 790, 720, 32);
      gg.fillStyle = 'rgba(12, 18, 32, 0.92)'; gg.fill();
      gg.strokeStyle = snapP > 0.3 ? 'rgba(239,68,68,0.65)' : 'rgba(56,189,248,0.45)'; gg.lineWidth = 3.5; gg.stroke();

      const drawSphere = (x, y, rad, col, lbl, lblCol = '#090d16') => {
        circle(gg, x, y, rad, radGrad(gg, x - rad * 0.3, y - rad * 0.3, rad * 0.1, rad, ['#ffffff', col, shade(col, -0.5)]));
        text(gg, lbl, x, y + 1, { size: Math.round(rad * 0.85), font: FONTS.ui, weight: 900, color: lblCol });
      };

      // Staggered Layered Calcium-Silicate Hydrate (C-S-H): Tetrahedral SiO4 units along upper & lower silicate chains bridged by large Ca2+ ions!
      const siCenters = [
        [cx - 210, cy - 175], [cx, cy - 195], [cx + 210, cy - 175],
        [cx - 195, cy + 165], [cx + 15, cy + 185], [cx + 215, cy + 160],
      ];
      const caIons = [
        [cx - 125, cy - 12], [cx + 105, cy + 8], [cx - 245, cy + 18], [cx + 250, cy - 14],
      ];

      const rJ = rng(555);
      const recoil = snapP > 0.28 ? ease.power2In((snapP - 0.28) / 0.72) : 0;
      const vibAmp = lerp(2.5, 9.5, clamp(snapP * 2));

      // Tetrahedral Oxygen bonds & corner atoms around each Si atom (109.5-deg tetrahedral 2D projection)
      const tetOffsets = [[0, -64], [-58, 36], [58, 36], [14, 18]];
      siCenters.forEach(([sx0, sy0], idx) => {
        const dropY = recoil * (95 + (idx % 2) * 55);
        const sx = sx0 + Math.sin(lt * 24 + idx) * vibAmp + (idx % 2 ? -1 : 1) * recoil * 28;
        const sy = sy0 + Math.cos(lt * 21 + idx * 1.4) * vibAmp + dropY;

        tetOffsets.forEach(([ox, oy], oi) => {
          const ex = sx + ox + recoil * ox * 1.35;
          const ey = sy + oy + recoil * (oy + 55);
          if (snapP < 0.32) {
            // Spring-like bond stretching prior to snap
            seg(gg, [[sx, sy], [ex, ey]], lerp(5, 2, snapP * 3), snapP > 0.15 ? '#fda4af' : '#94a3b8');
          } else {
            // Snap flash at moment of rupture
            if (snapP < 0.45) ring(gg, (sx + ex) * 0.5, (sy + ey) * 0.5, 18 * (snapP - 0.3) * 6, 2, '#ef4444');
          }
          // Oxygen (smallest sphere r=16, crimson) vanishes as O2 escapes!
          if (snapP < 0.45) {
            g.save(); g.globalAlpha *= clamp(1 - (snapP - 0.22) * 4);
            drawSphere(ex, ey, 16, '#ef4444', 'O', '#ffffff');
            g.restore();
          }
        });
        // Silicon (medium sphere r=25, cyan)
        drawSphere(sx, sy, 25, '#38bdf8', 'Si', '#050810');
      });

      // Larger Calcium Ca2+ interlayer ions (largest sphere r=33, amber)
      caIons.forEach(([ax0, ay0], idx) => {
        const ax = ax0 + Math.sin(lt * 19 + idx * 2) * vibAmp * 0.8 + (idx % 2 ? 1 : -1) * recoil * 42;
        const ay = ay0 + Math.cos(lt * 17 + idx) * vibAmp * 0.8 + recoil * (135 + idx * 20);
        drawSphere(ax, ay, 33, '#f59e0b', 'Ca', '#050810');
      });
    });

    hudHeader(g, lt, { title: 'MOLECULAR BINDER', status: snapP > 0.35 ? 'TETRAHEDRA COLLAPSED' : 'SILICATE TETRAHEDRA', y: 245, dotColor: snapP > 0.35 ? '#ef4444' : '#38bdf8' });
  }
});

// s012 (29.24 -> 32.50s): "Every gas engine stalls mid-highway." — Exact Slider-Crank Kinematics, Flywheel Exponential RPM Decay & Coasting Cars
registerShot('s012', {
  draw(g, lt, info) {
    const stallT = (wordTime('stalls', 29.2) ?? 30.6) - info.shot.start;
    const stalled = lt >= stallT;
    const dt = Math.max(0, lt - stallT);
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.75 });
    const GY = E.H * 0.78;

    // Cars smoothly decelerate on inertia after stallT (`v(t) = v0 * exp(-dt/1.1)`) instead of freezing instantly!
    const coastDist = stalled ? (stallT * 190 + (1 - Math.exp(-dt / 1.1)) * 185) : lt * 190;

    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness: 1, gy: GY, sunX: 830, sunY: 360 }));
    layer(g, cam, 0.5, gg => drawMicroCityscape(gg, lt, { gy: GY - 20, blackness: 1, collapseAmt: 0.35 }));
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = '#141923'; gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 6, '#334155');
      for (let x = -120; x < E.W + 240; x += 140) {
        const shift = -(coastDist) % 140;
        rr(gg, x + shift, GY + 85, 72, 10, 4); gg.fillStyle = '#fbbf24'; gg.fill();
      }

      const blinkOff = stalled && dt < 0.28 ? Math.sin(lt * 45) > 0 : !stalled;
      drawCar(gg, 290 + (stalled ? dt * 26 : 0), GY + 58, 1.45, { color: '#dc2626', lightsOn: blinkOff, smoke: stalled ? 1 : 0, t: lt });
      drawCar(gg, 745 + (stalled ? dt * 20 : 0), GY + 135, 1.55, { color: '#2563eb', lightsOn: blinkOff, smoke: stalled ? 0.85 : 0, t: lt + 0.4 });

      // True Mechanical 4-Stroke Engine Cylinder (`x = r*cos(theta) + sqrt(l^2 - r^2*sin^2(theta))` + Exponential Flywheel Decay!)
      const px = E.W / 2, py = 740;
      rr(gg, px - 235, py - 220, 470, 445, 26);
      gg.fillStyle = 'rgba(10, 14, 24, 0.92)'; gg.fill();
      gg.strokeStyle = stalled ? '#ef4444' : '#fbbf24'; gg.lineWidth = 3; gg.stroke();
      text(g, 'ENGINE CYLINDER', px, py - 178, { size: 30, font: FONTS.ui, weight: 900, color: '#e2e8f0' });

      // Crank angle theta: high speed before stall -> exponential flywheel inertia spindown (`tau = 0.85s`) after stall!
      const w0 = 22.0, tau = 0.85;
      const theta = stalled ? (w0 * stallT + w0 * tau * (1 - Math.exp(-dt / tau))) : (w0 * lt);
      const rCrank = 28, lRod = 68;
      const crankPinX = px + Math.sin(theta) * rCrank, crankPinY = py + 115 - Math.cos(theta) * rCrank;
      const pistonOffset = rCrank * Math.cos(theta) + Math.sqrt(lRod * lRod - (rCrank * Math.sin(theta)) ** 2);
      const pistY = py + 115 - pistonOffset - 36;

      for (let fy = py - 102; fy <= py + 76; fy += 18) {
        seg(gg, [[px - 88, fy], [px - 66, fy]], 5, '#475569');
        seg(gg, [[px + 66, fy], [px + 88, fy]], 5, '#475569');
      }
      rr(gg, px - 64, py - 110, 128, 210, 10); gg.fillStyle = '#090d16'; gg.fill();
      gg.strokeStyle = '#64748b'; gg.lineWidth = 5; gg.stroke();

      // Intake & exhaust cam valves + Spark Plug
      const intakeOpen = !stalled && Math.cos(theta * 0.5) > 0.4 ? 10 : 0;
      seg(gg, [[px - 32, py - 128 + intakeOpen], [px - 32, py - 98 + intakeOpen]], 4, '#94a3b8');
      seg(gg, [[px - 44, py - 98 + intakeOpen], [px - 20, py - 98 + intakeOpen]], 5, '#cbd5e1');
      seg(gg, [[px + 32, py - 128], [px + 32, py - 98]], 4, '#94a3b8');
      seg(gg, [[px + 20, py - 98], [px + 44, py - 98]], 5, '#cbd5e1');
      rr(gg, px - 7, py - 136, 14, 28, 3); gg.fillStyle = '#f8fafc'; gg.fill();

      // Spark fires cleanly, but with 0% O2 only tiny dying blue arc + unburnt fuel mist!
      if (!stalled && Math.cos(theta) > 0.6) {
        glow(gg, px, py - 74, 56, '#fb923c', 0.92);
      } else if (stalled && dt < 1.2) {
        // Spark arc without combustion front + unburnt vapor droplets
        if (Math.cos(theta) > 0.7) {
          seg(gg, [[px, py - 106], [px + 4, py - 94], [px - 3, py - 88]], 2.5, '#7ee8ff');
          glow(gg, px, py - 90, 22, '#38bdf8', 0.55 * (1 - dt / 1.2));
        }
        for (let m = 0; m < 6; m++) circle(gg, px - 36 + m * 14, py - 58 + Math.sin(lt * 12 + m) * 6, 3, alpha('#fde047', 0.4));
      }

      // Piston head, compression rings, wrist pin, angled connecting rod & rotating flywheel crank
      rr(gg, px - 54, pistY, 108, 48, 8); gg.fillStyle = '#94a3b8'; gg.fill();
      seg(gg, [[px - 52, pistY + 10], [px + 52, pistY + 10]], 3, '#334155');
      seg(gg, [[px - 52, pistY + 19], [px + 52, pistY + 19]], 3, '#334155');
      seg(gg, [[px, pistY + 26], [crankPinX, crankPinY]], 10, '#cbd5e1');
      circle(gg, px, pistY + 26, 7, '#475569');
      circle(gg, px, py + 115, 34, 'rgba(51, 65, 85, 0.55)');
      seg(gg, [[px, py + 115], [crankPinX, crankPinY]], 7, '#94a3b8');
      circle(gg, crankPinX, crankPinY, 6, '#f59e0b');

      text(g, stalled ? 'NO COMBUSTION' : 'IGNITION ACTIVE', px, py + 180, {
        size: 32, font: FONTS.title, weight: 700, color: stalled ? '#ef4444' : '#4ade80'
      });
    });

    hudHeader(g, lt, { title: 'INTERNAL COMBUSTION', status: stalled ? 'ALL ENGINES DEAD' : 'RUNNING', y: 245, dotColor: stalled ? '#ef4444' : '#4ade80' });
  }
});

// s013 (32.50 -> 34.80s): "Planes lose lift in darkening skies." — Slender Aerodynamic 787/A350 Widebody Jetliner + Spool-Down Blur & Glide
registerShot('s013', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.7 });
    const GY = E.H * 0.92;

    layer(g, cam, 0.25, gg => drawSkyState(gg, lt, { blackness: 1, gy: GY, sunX: 850, sunY: 340 }));
    layer(g, cam, 1.0, gg => {
      const glideP = prog(lt, 0.1, info.dur);
      const jx = lerp(210, 790, glideP);
      const jy = lerp(760, 1020, ease.power2In(glideP));
      const tilt = lerp(0.03, 0.28, ease.power2In(glideP));

      // Interrupted contrail breaking up smoothly behind stalled aircraft
      for (let i = 0; i < 20; i++) {
        const cx = jx - 210 - i * 34;
        const cy = jy - 36 - i * 8 + Math.sin(i * 0.7 + lt * 3) * 5;
        circle(gg, cx, cy, 6 + i * 1.4, alpha('#94a3b8', 0.28 * (1 - i / 20)));
      }

      // Sleek Slender Boeing 787 / Airbus A350 3/4 Hero Jetliner
      gg.save();
      gg.translate(jx, jy);
      gg.rotate(tilt);
      gg.scale(1.38, 1.38);

      // Far Swept Wing + Blended Raked Wingtip + Starboard Green Light
      poly(gg, [[-18, -10], [42, -92], [72, -92], [38, -10]], '#475569');
      poly(gg, [[64, -92], [82, -104], [87, -102], [72, -90]], '#64748b');
      circle(gg, 84, -102, 3.2, '#22c55e');

      // Swept Vertical Tail Fin w/ Crisp Deep Blue + Gold Ribbon Livery + Red Strobe
      poly(gg, [[-195, -6], [-248, -96], [-208, -96], [-145, -6]], linGrad(gg, -245, -96, -155, -6, ['#1e40af', '#1e3a8a']));
      poly(gg, [[-216, -96], [-230, -96], [-174, -6], [-160, -6]], '#fbbf24');
      if (Math.sin(lt * 14) > 0.2) { glow(gg, -228, -96, 16, '#ef4444', 0.85); circle(gg, -228, -96, 3, '#ff4757'); }

      // Long Slender Aerodynamic Fuselage (`len ~450px`, crisp drooped nose radome & wing-root fairing!)
      gg.fillStyle = linGrad(gg, 0, -24, 0, 22, ['#ffffff', '#e2e8f0', '#94a3b8', '#334155']);
      gg.beginPath();
      gg.moveTo(-215, -3);
      gg.bezierCurveTo(-110, -24, 90, -24, 178, -15);
      gg.bezierCurveTo(222, -7, 234, 4, 218, 13);
      gg.bezierCurveTo(155, 22, -85, 19, -215, 5);
      gg.closePath(); gg.fill();

      poly(gg, [[-215, -3], [-230, -1], [-230, 3], [-215, 5]], '#1e293b'); // APU cone
      seg(gg, [[-198, 5], [186, 5]], 2.0, '#1e56a0'); // slender fuselage cheatline
      for (let px = -165; px <= 145; px += 48) seg(gg, [[px, -18], [px, 16]], 0.8, 'rgba(71, 85, 105, 0.35)');

      // Sleek 4-pane Curved Cockpit Windshield
      poly(gg, [[178, -14], [208, -7], [204, 0], [174, -3]], '#070b14');
      poly(gg, [[181, -13], [195, -9], [191, -2], [178, -4]], 'rgba(186,230,253,0.45)');

      // Realistic Small Tightly-Spaced Cabin Windows (28 tiny `5x6.5px` windows — zero cartoon school-bus squares! Flicker on power loss)
      const rW = rng(313);
      const powerFail = clamp((lt - 0.5) / 1.4);
      for (let wx = -155; wx <= 152; wx += 11) {
        const flicker = powerFail > 0.3 ? (Math.sin(lt * 38 + wx) > 0.1 ? 0.35 : 0.85) : 1.0;
        const lit = rW() > 0.28;
        rr(gg, wx, -10, 5.2, 6.8, 1.8);
        gg.fillStyle = lit ? alpha('#fef08a', 0.9 * flicker) : '#1e293b';
        gg.fill();
      }

      // Swept Supercritical Near Wing + Flap Track Canoes + Blended Winglet + Port Red Nav Light
      poly(gg, [[-22, 6], [-88, 96], [-42, 98], [52, 6]], linGrad(gg, -40, 8, -50, 98, ['#f1f5f9', '#94a3b8']));
      seg(gg, [[-34, 30], [-78, 92]], 2.2, '#475569');
      for (const fx of [-42, -62]) { rr(gg, fx, 46, 18, 5, 2.5); gg.fillStyle = '#334155'; gg.fill(); } // flap track fairings
      poly(gg, [[-88, 96], [-104, 82], [-97, 79], [-80, 94]], '#1e56a0');
      glow(gg, -100, 82, 16, '#ef4444', 0.85); circle(gg, -100, 82, 3.2, '#ff3b3b');

      // High-Bypass Turbofan Engine + Fading Combustor Glow + Exponential RPM Fan Spool-Down w/ Blur!
      rr(gg, -10, 20, 66, 26, 11); gg.fillStyle = linGrad(gg, -10, 20, -10, 46, ['#e2e8f0', '#475569']); gg.fill();
      poly(gg, [[-10, 24], [-24, 27], [-24, 39], [-10, 42]], '#334155');
      // Dying orange combustor glow at `lt < 0.8s`
      if (lt < 0.8) glow(gg, -22, 33, 18, '#fb923c', 0.65 * (1 - lt / 0.8));
      ring(gg, 54, 33, 13, 2.8, '#e2e8f0');
      circle(gg, 54, 33, 11, '#070b14');
      // Fan rotation angle integrates decaying exponential RPM (spools down to slow windmilling!)
      const rpmAngle = 14 * (1 - Math.exp(-lt / 0.9)) + lt * 2.5;
      for (let gGhost = 0; gGhost < 3; gGhost++) {
        gg.save(); gg.globalAlpha *= (1 - gGhost * 0.35);
        for (let b = 0; b < 10; b++) {
          const ang = (b / 10) * Math.PI * 2 + rpmAngle - gGhost * 0.14;
          seg(gg, [[54, 33], [54 + Math.cos(ang) * 10, 33 + Math.sin(ang) * 10]], 1.4, '#94a3b8');
        }
        gg.restore();
      }
      circle(gg, 54, 33, 3.5, '#f8fafc');
      gg.restore();

      speedLines(gg, lt, { cx: E.W / 2, cy: 920, count: 24, color: '#94a3b8', a: 0.16, inner: 320 });
    });

    hudHeader(g, lt, { title: 'JET PROPULSION', status: 'TURBINE FLAME-OUT', y: 245, dotColor: '#ef4444' });
  }
});
