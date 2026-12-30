# NC Learner — Complete Topic, Formula & Variable Study Guide

This guide explains **every topic**, **every formula**, and **every symbol/variable** used in **NC Learner** so you can easily explain it during your viva or presentation.

---

## 1. Root Finding — Car Braking Module (Labs 04, 05 & 06)

### Core Physics Equation
$$d(t) = v_0 \cdot t - \frac{1}{2} \cdot d_{\text{brake}} \cdot t^2$$
To find when the car reaches the target distance $d_{\text{target}}$, we set:
$$f(t) = v_0 \cdot t - \frac{1}{2} \cdot d_{\text{brake}} \cdot t^2 - d_{\text{target}} = 0$$

| Variable | Meaning | Default Value |
|---|---|---|
| $t$ | Time in seconds (s) | Unknown we are solving for ($2.26\text{ s}$) |
| $v_0$ | Initial speed of the car before braking | $20\text{ m/s}$ |
| $d_{\text{brake}}$ | Braking deceleration rate | $4\text{ m/s}^2$ |
| $d_{\text{target}}$ | Target distance where the car must stop | $35\text{ m}$ |
| $f(t)$ | Distance error (how far from the target the car is at time $t$) | $0$ at the exact root |
| $df(t)$ or $f'(t)$ | Derivative of $f(t)$ — represents the car's **speed** at time $t$: $v_0 - d_{\text{brake}} \cdot t$ | $20 - 4t$ |
| $e$ | Stopping tolerance (how small the error must be before we stop looping) | $10^{-4}$ ($0.0001$) |
| $n$ | Maximum number of loop iterations allowed | $50$ |

---

### A. Bisection Method (`BisectionMethod.m`)
**Formula:**
$$c = \frac{a + b}{2}$$
- **$a$**: Left endpoint of the time bracket (before the target, e.g., $a = 0\text{ s}$).
- **$b$**: Right endpoint of the time bracket (after the target, e.g., $b = 5\text{ s}$).
- **$c$**: Midpoint time of $[a, b]$.
- **How it works:** If $f(a) \cdot f(c) < 0$, the root lies in $[a, c]$ so we set $b = c$; otherwise we set $a = c$. We repeat until $|f(c)| < e$ or $|b - a| < e$.

---

### B. Fixed-Point Iteration (`FixedPointMethod.m`)
**Formula:**
$$t_{\text{new}} = g(t_0) = \frac{d_{\text{target}} + 0.5 \cdot d_{\text{brake}} \cdot t_0^2}{v_0}$$
- **$t_0$**: Current time guess (starts at $t_0 = 1\text{ s}$).
- **$g(t)$**: Rearranged form of $f(t) = 0$ written as $t = g(t)$.
- **$t_{\text{new}}$**: Next time guess produced by plugging $t_0$ into $g(t)$.
- **How it works:** We update $t_0 = t_{\text{new}}$ each iteration until $|t_{\text{new}} - t_0| < e$.

---

### C. Newton-Raphson Method (`NewtonRaphsonMethod.m`)
**Formula:**
$$t_{\text{new}} = t_0 - \frac{f(t_0)}{df(t_0)}$$
- **$t_0$**: Current time guess (starts at $t_0 = 1\text{ s}$).
- **$f(t_0)$**: Remaining distance error at $t_0$.
- **$df(t_0)$**: Car speed (tangent slope) at $t_0$.
- **$t_{\text{new}}$**: Next improved guess where the tangent line crosses zero.
- **How it works:** Uses the slope to jump directly toward the root, usually converging in 3–4 iterations.

---

### D. Secant Method (`SecantMethod.m`)
**Formula:**
$$t_2 = t_1 - f(t_1) \cdot \frac{t_1 - t_0}{f(t_1) - f(t_0)}$$
- **$t_0$**: Older time guess (starts at $1\text{ s}$).
- **$t_1$**: Newer time guess (starts at $2\text{ s}$).
- **$t_2$**: Next time guess found by drawing a straight line through $(t_0, f(t_0))$ and $(t_1, f(t_1))$.
- **How it works:** Acts like Newton-Raphson without needing the calculus derivative $df(t)$.

---

## 2. Error Analysis — Archery Target Module (Lab 02)

Used in `ErrorAnalysis.m` and the Archery Target page.

| Variable | Meaning | Example Value |
|---|---|---|
| `reference` (True Value) | Exact target distance | $100\text{ m}$ |
| `approximation` (Experimental Value) | Actual distance where the arrow landed | $87\text{ m}$ |
| $E_a$ | **Absolute Error** — raw distance missed | $13\text{ m}$ |
| $E_r$ | **Relative Error** — miss compared to the true target size | $0.13$ |
| $E_p$ | **Percentage Error** — relative error expressed as a percentage | $13\%$ |

### Formulas
1. **Absolute Error:**
   $$E_a = |\text{True Value} - \text{Experimental Value}|$$
2. **Relative Error:**
   $$E_r = \frac{E_a}{|\text{True Value}|}$$
3. **Percentage Error:**
   $$E_p = E_r \times 100\%$$

---

## 3. Numerical Differentiation — Rocket Speed Module (Lab 10)

Used in `RocketSpeed.m` and the Rocket Speed page.

### Rocket Altitude Function
$$f(t) = 5t^2 \quad \text{(exact speed: } f'(t) = 10t\text{)}$$

| Variable | Meaning | Default Value |
|---|---|---|
| $t$ | Current time in seconds (s) | $2.5\text{ s}$ |
| $h$ | Step size in seconds (how far forward/backward we look) | $0.5\text{ s}$ |
| $f(t)$ | Rocket altitude at time $t$ (m) | $31.25\text{ m}$ at $t = 2.5\text{ s}$ |
| $f(t + h)$ | Rocket altitude one step **ahead** | $45.0\text{ m}$ at $t+h = 3.0\text{ s}$ |
| $f(t - h)$ | Rocket altitude one step **behind** | $20.0\text{ m}$ at $t-h = 2.0\text{ s}$ |
| `exact` | True instantaneous speed $10t$ | $25.0\text{ m/s}$ |

### Formulas
1. **Forward Difference (`fwd`):**
   $$\text{fwd} = \frac{f(t + h) - f(t)}{h}$$
   Looks **ahead** from $t$ to $t + h$. Slightly overestimates speed when the rocket is accelerating.
2. **Backward Difference (`bwd`):**
   $$\text{bwd} = \frac{f(t) - f(t - h)}{h}$$
   Looks **behind** from $t - h$ to $t$. Slightly underestimates speed when the rocket is accelerating.
3. **Central Difference (`cen`):**
   $$\text{cen} = \frac{f(t + h) - f(t - h)}{2h}$$
   Uses **both sides** ($t - h$ and $t + h$) across width $2h$. The errors cancel out, giving the exact speed ($25.0\text{ m/s}$) for $f(t) = 5t^2$!
