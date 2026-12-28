import { describe, expect, it } from 'vitest';
import { computeCarSpeedDiff, simulateCarBraking } from '../carPhysics';
import { analyze2x2Matrix } from '../matrixEigen';

describe('BrakeSafe Numerical Engine', () => {
  it('finds exact target crossing time with Bisection, Newton Raphson, and Secant', () => {
    const sim = simulateCarBraking({ v0: 20, brake: 4, target: 35 });
    expect(sim.hitsTarget).toBe(true);
    // 20t - 2t^2 = 35 => 2t^2 - 20t + 35 = 0 => t = (20 - sqrt(120))/4 = 2.261387
    const bis = sim.methods.find((m) => m.method === 'bisection')!;
    const nr = sim.methods.find((m) => m.method === 'newton')!;
    const sec = sim.methods.find((m) => m.method === 'secant')!;
    expect(bis.converged).toBe(true);
    expect(nr.converged).toBe(true);
    expect(sec.converged).toBe(true);
    expect(bis.root!).toBeCloseTo(2.2614, 3);
    expect(nr.root!).toBeCloseTo(2.2614, 3);
    expect(sec.root!).toBeCloseTo(2.2614, 3);
  });

  it('detects safe stop when braking distance is less than target', () => {
    const sim = simulateCarBraking({ v0: 15, brake: 5, target: 40 });
    // dStop = 225 / 10 = 22.5m < 40m
    expect(sim.hitsTarget).toBe(false);
    expect(sim.dStop).toBeCloseTo(22.5, 4);
  });

  it('computes car speed finite differences accurately', () => {
    const res = computeCarSpeedDiff({ v0: 20, brake: 4, target: 35 }, 2, 0.1);
    expect(res.exact).toBeCloseTo(12, 6);
    expect(res.central).toBeCloseTo(12, 6);
    expect(res.eaCentral).toBeLessThan(res.eaForward);
  });

  it('computes 2x2 suspension matrix solution and eigenvalues', () => {
    const res = analyze2x2Matrix(
      [
        [5, 2],
        [2, 2],
      ],
      [9, 6]
    );
    expect(res.eigenvaluesNumeric![0]).toBeCloseTo(6, 6);
    expect(res.eigenvaluesNumeric![1]).toBeCloseTo(1, 6);
  });
});
