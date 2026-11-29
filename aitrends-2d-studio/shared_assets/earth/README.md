# CANONICAL EARTH ASSET — Single Source of Truth

**File:** `earth_detailed_CANONICAL.js`  
**Status:** 🏆 FINEST ASSET — DO NOT MODIFY, DO NOT DUPLICATE  
**Logged:** 2026-11-29

## What This Is
The finest Earth globe asset in the studio. Uses:
- `d3-geo` + `topojson` with real `countries-110m.json` world atlas
- Biome color classification by geographic centroid (deserts, forests, tundra, tropical)
- Night-side city lights (golden dots)
- Cloud shell layer with animated rotation
- Day/night terminator shadow
- Equatorial bulge (21km wider at equator)
- `tsunamiSurge` parameter for disaster scenarios
- `stopped` / `spinSpeed` parameters for rotation control

## Parameters
```js
drawDetailedEarth(g, {
  cx, cy,          // center x, y
  r,               // radius
  t,               // time (seconds)
  startLon,        // starting longitude (default 0)
  spinSpeed,       // rotation speed (default 0.3, set 0 for stopped)
  stopped,         // boolean: freeze rotation
  showVector,      // boolean: show velocity arrow
  vectorT,         // animation progress for vector (0–1)
  tsunamiSurge,    // 0–1: show tsunami pulse rings
})
```

## Import (all projects)
```js
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';
```

## Asset Agent Rule
There is **ONE and ONLY ONE** Earth asset. When any scene requires an Earth globe, always use this file.  
**NEVER** select `drawOrbitalEarth` (simple circle) for topics requiring geographic realism.  
**NEVER** create a second Earth file — copy this to a project-local path ONLY if network import is unavailable, and always clearly mark it as `// imported from shared_assets/earth/earth_detailed_CANONICAL.js`.
