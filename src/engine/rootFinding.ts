export interface RootPreset {
  id: string;
  label: string;
  equation: string;
  labSource: string;
  gFormula: string;
  a: number;
  b: number;
  x0: number;
  x1: number;
  plotRange: [number, number];
  f: (x: number) => number;
  df: (x: number) => number;
  g: (x: number) => number;
  dg: (x: number) => number;
}

export const ROOT_PRESETS: RootPreset[] = [
  {
    id: 'lab4-cubic',
    label: 'x³ − x − 2 = 0',
    equation: 'f(x) = x³ − x − 2',
    labSource: 'Lab 4 (Task 1 & 5)',
    gFormula: 'g(x) = (x + 2)^(1/3)',
    a: 1,
    b: 2,
    x0: 1,
    x1: 2,
    plotRange: [0.5, 2.5],
    f: (x) => x ** 3 - x - 2,
    df: (x) => 3 * x ** 2 - 1,
    g: (x) => Math.cbrt(x + 2),
    dg: (x) => 1 / (3 * Math.cbrt((x + 2) ** 2)),
  },
  {
    id: 'lab4-task2',
    label: 'x³ − 2x − 5 = 0',
    equation: 'f(x) = x³ − 2x − 5',
    labSource: 'Lab 4 (Task 2)',
    gFormula: 'g(x) = (2x + 5)^(1/3)',
    a: 2,
    b: 3,
    x0: 2,
    x1: 3,
    plotRange: [1.5, 3.2],
    f: (x) => x ** 3 - 2 * x - 5,
    df: (x) => 3 * x ** 2 - 2,
    g: (x) => Math.cbrt(2 * x + 5),
    dg: (x) => 2 / (3 * Math.cbrt((2 * x + 5) ** 2)),
  },
  {
    id: 'lab4-cos',
    label: 'cos(x) − x = 0',
    equation: 'f(x) = cos(x) − x',
    labSource: 'Lab 4 (Task 3) & OEL',
    gFormula: 'g(x) = cos(x)',
    a: 0,
    b: 1.5,
    x0: 1,
    x1: 0.5,
    plotRange: [-0.2, 1.6],
    f: (x) => Math.cos(x) - x,
    df: (x) => -Math.sin(x) - 1,
    g: (x) => Math.cos(x),
    dg: (x) => -Math.sin(x),
  },
  {
    id: 'lab5-sqrt3',
    label: 'x² − 3 = 0',
    equation: 'f(x) = x² − 3',
    labSource: 'Lab 5 (Task 1)',
    gFormula: 'g(x) = 0.5·(x + 3/x)',
    a: 1,
    b: 2,
    x0: 2,
    x1: 1.5,
    plotRange: [0.5, 2.5],
    f: (x) => x ** 2 - 3,
    df: (x) => 2 * x,
    g: (x) => 0.5 * (x + 3 / (x === 0 ? 1e-9 : x)),
    dg: (x) => 0.5 * (1 - 3 / (x === 0 ? 1e-9 : x * x)),
  },
  {
    id: 'lab6-secant',
    label: 'x³ + x − 3 = 0',
    equation: 'f(x) = x³ + x − 3',
    labSource: 'Lab 6 (Task 1)',
    gFormula: 'g(x) = (3 − x)^(1/3)',
    a: 1,
    b: 2,
    x0: 1,
    x1: 2,
    plotRange: [0.5, 2.2],
    f: (x) => x ** 3 + x - 3,
    df: (x) => 3 * x ** 2 + 1,
    g: (x) => Math.cbrt(3 - x),
    dg: (x) => -1 / (3 * Math.cbrt((3 - x) ** 2)),
  },
];

export interface RootStep {
  iteration: number;
  x: number;
  fx: number;
  error: number;
  bracket?: [number, number];
  prevX?: number;
  extra?: string;
}

export interface MethodRunResult {
  method: 'bisection' | 'fixed_point' | 'newton' | 'secant';
  label: string;
  converged: boolean;
  reason?: string;
  root: number | null;
  iterations: number;
  steps: RootStep[];
}

export function runBisection(
  f: (x: number) => number,
  a0: number,
  b0: number,
  tol: number,
  maxIter = 60
): MethodRunResult {
  let a = a0;
  let b = b0;
  const fa0 = f(a);
  const fb0 = f(b);

  if (fa0 * fb0 >= 0) {
    return {
      method: 'bisection',
      label: 'Bisection',
      converged: false,
      reason: `No sign change on [${a}, ${b}] (f(a)·f(b) ≥ 0)`,
      root: null,
      iterations: 0,
      steps: [],
    };
  }

  const steps: RootStep[] = [];
  let c = (a + b) / 2;
  for (let i = 1; i <= maxIter; i++) {
    c = (a + b) / 2;
    const fc = f(c);
    const err = Math.abs(b - a) / 2;
    steps.push({
      iteration: i,
      x: c,
      fx: fc,
      error: err,
      bracket: [a, b],
      extra: `[${a.toFixed(4)}, ${b.toFixed(4)}]`,
    });
    if (Math.abs(fc) < tol || Math.abs(b - a) < tol) {
      return {
        method: 'bisection',
        label: 'Bisection',
        converged: true,
        root: c,
        iterations: i,
        steps,
      };
    }
    if (f(a) * fc < 0) {
      b = c;
    } else {
      a = c;
    }
  }

  return {
    method: 'bisection',
    label: 'Bisection',
    converged: true,
    root: c,
    iterations: steps.length,
    steps,
  };
}

export function runFixedPoint(
  f: (x: number) => number,
  g: (x: number) => number,
  dg: (x: number) => number,
  x0Init: number,
  tol: number,
  maxIter = 60
): MethodRunResult {
  let x0 = x0Init;
  const steps: RootStep[] = [];
  for (let i = 1; i <= maxIter; i++) {
    const xNew = g(x0);
    if (!Number.isFinite(xNew) || Math.abs(xNew) > 1e8) {
      return {
        method: 'fixed_point',
        label: 'Fixed Point',
        converged: false,
        reason: "Diverged (|g'(x)| ≥ 1)",
        root: null,
        iterations: i,
        steps,
      };
    }
    const err = Math.abs(xNew - x0);
    steps.push({
      iteration: i,
      x: xNew,
      fx: f(xNew),
      error: err,
      prevX: x0,
      extra: `|g'(x)| = ${Math.abs(dg(xNew)).toFixed(3)}`,
    });
    if (err < tol) {
      return {
        method: 'fixed_point',
        label: 'Fixed Point',
        converged: true,
        root: xNew,
        iterations: i,
        steps,
      };
    }
    x0 = xNew;
  }

  return {
    method: 'fixed_point',
    label: 'Fixed-Point',
    converged: false,
    reason: 'Max iterations reached',
    root: steps[steps.length - 1]?.x ?? null,
    iterations: steps.length,
    steps,
  };
}

export function runNewtonRaphson(
  f: (x: number) => number,
  df: (x: number) => number,
  x0Init: number,
  tol: number,
  maxIter = 60
): MethodRunResult {
  let x0 = x0Init;
  const steps: RootStep[] = [];
  for (let i = 1; i <= maxIter; i++) {
    const dfx = df(x0);
    if (Math.abs(dfx) < 1e-12) {
      return {
        method: 'newton',
        label: 'Newton Raphson',
        converged: false,
        reason: "Derivative f'(x) ≈ 0",
        root: null,
        iterations: i,
        steps,
      };
    }
    const xNew = x0 - f(x0) / dfx;
    const err = Math.abs(xNew - x0);
    steps.push({
      iteration: i,
      x: xNew,
      fx: f(xNew),
      error: err,
      prevX: x0,
      extra: `f'(x₀) = ${dfx.toFixed(3)}`,
    });
    if (err < tol) {
      return {
        method: 'newton',
        label: 'Newton Raphson',
        converged: true,
        root: xNew,
        iterations: i,
        steps,
      };
    }
    x0 = xNew;
  }

  return {
    method: 'newton',
    label: 'Newton-Raphson',
    converged: false,
    reason: 'Max iterations reached',
    root: steps[steps.length - 1]?.x ?? null,
    iterations: steps.length,
    steps,
  };
}

export function runSecant(
  f: (x: number) => number,
  x0Init: number,
  x1Init: number,
  tol: number,
  maxIter = 60
): MethodRunResult {
  let x0 = x0Init;
  let x1 = x1Init;
  const steps: RootStep[] = [];
  for (let i = 1; i <= maxIter; i++) {
    const f0 = f(x0);
    const f1 = f(x1);
    const denom = f1 - f0;
    if (Math.abs(denom) < 1e-12) {
      return {
        method: 'secant',
        label: 'Secant',
        converged: false,
        reason: 'f(x₁) − f(x₀) ≈ 0',
        root: null,
        iterations: i,
        steps,
      };
    }
    const x2 = x1 - (f1 * (x1 - x0)) / denom;
    const err = Math.abs(x2 - x1);
    steps.push({
      iteration: i,
      x: x2,
      fx: f(x2),
      error: err,
      prevX: x1,
      extra: `x₀=${x0.toFixed(3)}, x₁=${x1.toFixed(3)}`,
    });
    if (err < tol) {
      return {
        method: 'secant',
        label: 'Secant',
        converged: true,
        root: x2,
        iterations: i,
        steps,
      };
    }
    x0 = x1;
    x1 = x2;
  }

  return {
    method: 'secant',
    label: 'Secant',
    converged: false,
    reason: 'Max iterations reached',
    root: steps[steps.length - 1]?.x ?? null,
    iterations: steps.length,
    steps,
  };
}
