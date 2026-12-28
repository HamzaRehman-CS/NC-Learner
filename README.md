# NC Learner — Interactive Numerical Computations Lab

**NC Learner** is an interactive, physics-driven web application and presentation suite built for a 5th-semester BS Computer Science **Numerical Computations** project at **Pak-Austria Fachhochschule: Institute of Applied Sciences and Technology (PAF-IAST), Haripur**.

Instead of keeping numerical methods trapped in static tables and equations, **NC Learner** turns them into live, visual simulations backed by clean, lab-style MATLAB scripts.

---

## Team
- **Hamza Rehman** (`B24F1236CS181`)
- **Syed Abbas Shah** (`B24F2159CS207`)
- **Instructor:** Ms. Zawish Noor

---

## Modules Included

1. **Root Finding — Car Braking Simulator**
   - Compares **Bisection Method**, **Fixed-Point Iteration**, **Newton-Raphson Method**, and **Secant Method** on a car braking distance equation $d(t) = v_0 t - \frac{1}{2} a t^2$.
   - Step-by-step **Next Step** frame control, live **Animate** mode, and real-time **Distance vs. Time** chart.

2. **Error Analysis — Archery Target**
   - Interactive bow-and-arrow simulator with aiming trajectory, bowstring pull-back animation, and live calculation of **Absolute Error ($E_a$)**, **Relative Error ($E_r$)**, and **Percentage Error ($E_p$)** revealed on impact.

3. **Numerical Differentiation — Rocket Speed**
   - Live rocket launch visualizing **Forward Difference**, **Backward Difference**, and **Central Difference** with adjustable step size $h$ and `Prev / Exact / Coming` velocity markers.

4. **MATLAB Codes**
   - Lab-aligned `.m` scripts in [`matlab/`](./matlab):
     - `BisectionMethod.m`
     - `FixedPointMethod.m`
     - `NewtonRaphsonMethod.m`
     - `SecantMethod.m`
     - `ErrorAnalysis.m`
     - `RocketSpeed.m`

5. **Interactive Presentation & 5-Question Audience Challenge**
   - 13-slide full-page Keynote-style presentation (`←` / `→` to change slides, `Space` to step within a slide) ending with a **5-question interactive audience quiz** featuring physics reaction animations (car & brick wall, apple archery, and rocket launchpad).

---

## Tech Stack
- **Frontend:** React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons
- **Build & Test:** Vite, Vitest

---

## Getting Started

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```
