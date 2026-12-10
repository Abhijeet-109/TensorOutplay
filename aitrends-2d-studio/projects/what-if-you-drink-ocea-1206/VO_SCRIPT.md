# VO_SCRIPT.md — Drinking Ocean Water (~27.7s Seamless Loop, 60fps, User Voiceover)

```text
[ironic, punchy] Drinking ocean water.

Sounds like a terrible idea? [beat] Your kidneys agree.

All that salt makes your body use more water just to get rid of it. [ironic] Congratulations. You drank water, and somehow got even thirstier.

[shift to dark, slow dread] Now imagine day three on a lifeboat. No rain, no rescue, just endless ocean and one cup of seawater.

[tight, intense] Your throat is begging. [0.2s] Your brain is losing the argument.

[0.2s -> urgent] And that's how desperate you'd have to be to consider...
```
*(Loops seamlessly straight into: `"Drinking ocean water."`)*

---

## Paired Scene Blueprint (`27.7s` @ `60fps`, `9:16` Vertical, `midnight`, `seamlessLoop: true`)

| Beat | Spoken VO | Visuals & Engine Modules (`scenes/_loop.js`, `anatomy.js`, `sets/_ocean_assets.js`) |
| :--- | :--- | :--- |
| **0.0–2.0s (Hook / `LOOP_STATE`)** | *"Drinking ocean water."* | Lifeboat adrift on midnight ocean swell (`L0..L5` phase-locked `T/k`); `HERO` holding glistening seawater cup (`WOULD YOU / DRINK OCEAN WATER?` visible at f0). |
| **2.0–5.0s (Kidneys Agree)** | *"Sounds like a terrible idea? Your kidneys agree."* | Smooth push-in on `HERO` grimacing → X-ray anatomical kidneys cutaway (`engine/anatomy.js` Vitruvian organs layer + renal salt load readout `35 g/L · 1,200 mOsm/L`). |
| **5.0–9.0s (Osmotic Drain)** | *"All that salt makes your body use more water just to get rid of it."* | Macro cellular osmosis: **`1 L IN → 1.5 L OUT`** animated water arrows pulling fluid out of shriveling cells (`Na+` spikes past `160 mmol/L`). |
| **9.0–13.3s (Dark Irony)** | *"Congratulations. You drank water, and somehow got even thirstier."* | Sarcastic/deadpan `HERO` holding empty glass while hydration gauge drops **−500 mL net deficit** (`FACTS.md` Claim 4). |
| **13.3–21.4s (Day 3 Lifeboat)** | *"Now imagine day three on a lifeboat. No rain, no rescue, just endless ocean and one cup of seawater."* | Pullback to vast endless midnight ocean horizon; `HERO` & parched `JAKE` stranded on small raft (`DAY 3 · NO RAIN`), slow orbit to brimmed seawater cup. |
| **21.4–25.1s (Argument)** | *"Your throat is begging. Your brain is losing the argument."* | Extreme `bigFace` (`HERO` dry/cracked lips, dilated pupils, slanted brows) + crackling neural misfire (`engine/anatomy.js` nervous system / brain pulse). |
| **25.1–27.7s (Loop Seam)** | *"...And that's how desperate you'd have to be to consider..."* | Hand trembling near lips, easing smoothly back to exact `LOOP_STATE` cup framing (`WOULD YOU / DRINK OCEAN WATER?`) into `0.00s`! |
