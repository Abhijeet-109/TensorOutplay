# Physics & Scientific Facts Verification (`earth-stops-5s-v2`)

1. **Equatorial Tangential Speed ($v = \omega R$):**
   - Earth equatorial radius $R \approx 6,378.1\text{ km}$, sidereal day $T = 86,164\text{ s}$.
   - $v_{\text{eq}} = \frac{2\pi \times 6,378.1\text{ km}}{23.9345\text{ h}} \approx 1,674\text{ km/h}$ ($\approx 465\text{ m/s}$, $\approx 1,040\text{ mph}$). Script rounds cleanly to **1,670 km/h** — physically accurate.
   - Latitude scaling: $v(\phi) = 1,674 \cos\phi\text{ km/h}$ (e.g., $0\text{ km/h}$ at the poles $\phi = \pm 90^\circ$).
2. **Conservation of Momentum (Atmosphere, Oceans, Surface Objects):**
   - If the solid crust halts while the atmosphere, oceans, and unanchored objects retain angular momentum, relative eastward velocity exceeds the speed of sound in air at sea level ($c_s \approx 343\text{ m/s} \approx 1,235\text{ km/h}$ -> Mach $1.35$ at the equator).
3. **Equatorial Ocean Bulge & Poleward Surge:**
   - Centrifugal acceleration creates a $\sim 21\text{ km}$ equatorial bulge in Earth's radius; without spin, equatorial ocean water loses outward support and surges poleward while retaining eastward momentum.
4. **5-Second Restart Whiplash:**
   - Resuming rotation at $t = 5.0\text{s}$ accelerates the ground eastward at $+1,674\text{ km/h}$, producing an apparent **westward** impulse of $-1,674\text{ km/h}$ on surviving objects.
5. **Safe Zones:**
   - Only the geographic North and South Poles ($\phi = \pm 90^\circ$) have $v \approx 0\text{ km/h}$.
