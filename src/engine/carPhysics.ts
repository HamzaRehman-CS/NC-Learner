import {
  runBisection,
  runFixedPoint,
  runNewtonRaphson,
  runSecant,
  type MethodRunResult,
} from './rootFinding';

export interface CarParams {
  v0: number;       // Initial speed (m/s)
  brake: number;    // Braking deceleration (m/s^2)
  target: number;   // Obstacle / Stop sign distance (m)
}

export interface CarSimulation {
  tStop: number;
  dStop: number;
  hitsTarget: boolean;
  methods: MethodRunResult[];
  curve: { t: number; distance: number; speed: number }[];
}

export function simulateCarBraking(params: CarParams, tol = 1e-4): CarSimulation {
  const { v0, brake, target } = params;
  const safeBrake = Math.max(0.5, brake);
  const tStop = v0 / safeBrake;
  const dStop = (v0 * v0) / (2 * safeBrake);
  const hitsTarget = dStop >= target;

  const f = (t: number) => v0 * t - 0.5 * safeBrake * t * t - target;
  const df = (t: number) => v0 - safeBrake * t;
  const g = (t: number) => (target + 0.5 * safeBrake * t * t) / Math.max(1, v0);
  const dg = (t: number) => (safeBrake * t) / Math.max(1, v0);

  const bis = runBisection(f, 0, tStop, tol, 40);
  const fp = runFixedPoint(f, g, dg, 1, tol, 40);
  const nr = runNewtonRaphson(f, df, Math.min(1, tStop * 0.3), tol, 40);
  const sec = runSecant(f, 0.5, Math.min(2, tStop * 0.6), tol, 40);

  const curve: { t: number; distance: number; speed: number }[] = [];
  const maxT = Math.max(1, tStop);
  for (let i = 0; i <= 40; i++) {
    const t = (maxT * i) / 40;
    const distance = v0 * t - 0.5 * safeBrake * t * t;
    const speed = Math.max(0, v0 - safeBrake * t);
    curve.push({
      t: Number(t.toFixed(2)),
      distance: Number(distance.toFixed(2)),
      speed: Number(speed.toFixed(2)),
    });
  }

  return {
    tStop,
    dStop,
    hitsTarget,
    methods: [bis, fp, nr, sec],
    curve,
  };
}

export interface CarSpeedDiffResult {
  exact: number;
  forward: number;
  backward: number;
  central: number;
  eaForward: number;
  eaBackward: number;
  eaCentral: number;
  epCentral: number;
}

export function computeCarSpeedDiff(
  params: CarParams,
  t: number,
  h: number
): CarSpeedDiffResult {
  const { v0, brake } = params;
  const safeH = Math.max(1e-6, h);
  const s = (time: number) => v0 * time - 0.5 * brake * time * time;

  const exact = v0 - brake * t;
  const forward = (s(t + safeH) - s(t)) / safeH;
  const backward = (s(t) - s(t - safeH)) / safeH;
  const central = (s(t + safeH) - s(t - safeH)) / (2 * safeH);

  const eaForward = Math.abs(exact - forward);
  const eaBackward = Math.abs(exact - backward);
  const eaCentral = Math.abs(exact - central);
  const epCentral = Math.abs(exact) > 1e-9 ? (eaCentral / Math.abs(exact)) * 100 : 0;

  return {
    exact,
    forward,
    backward,
    central,
    eaForward,
    eaBackward,
    eaCentral,
    epCentral,
  };
}
