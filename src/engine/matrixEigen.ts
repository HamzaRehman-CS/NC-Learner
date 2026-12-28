export interface MatrixPreset {
  id: string;
  label: string;
  labSource: string;
  A: [[number, number], [number, number]];
  b: [number, number];
}

export const MATRIX_PRESETS: MatrixPreset[] = [
  {
    id: 'oel-matrix',
    label: 'A = [6 2; 2 3]',
    labSource: 'OEL (Q2)',
    A: [
      [6, 2],
      [2, 3],
    ],
    b: [10, 7],
  },
  {
    id: 'lab7-a',
    label: 'A = [5 2; 2 2]',
    labSource: 'Lab 7 (Home Task 1)',
    A: [
      [5, 2],
      [2, 2],
    ],
    b: [9, 6],
  },
  {
    id: 'lab7-b',
    label: 'B = [1 2; 2 1]',
    labSource: 'Lab 7 (Home Task 1)',
    A: [
      [1, 2],
      [2, 1],
    ],
    b: [5, 4],
  },
  {
    id: 'lab3-sys',
    label: '2x + y = 3, x + 3y = 5',
    labSource: 'Lab 3 (Task 3)',
    A: [
      [2, 1],
      [1, 3],
    ],
    b: [3, 5],
  },
];

export interface MatrixAnalysis {
  det: number;
  trace: number;
  linearSolution: [number, number] | null;
  isComplexEigen: boolean;
  eigenvalues: [string, string];
  eigenvaluesNumeric: [number, number] | null;
  eigenvectors: [[number, number], [number, number]] | null;
}

export function analyze2x2Matrix(
  A: [[number, number], [number, number]],
  b: [number, number]
): MatrixAnalysis {
  const [[a11, a12], [a21, a22]] = A;
  const det = a11 * a22 - a12 * a21;
  const trace = a11 + a22;

  let linearSolution: [number, number] | null = null;
  if (Math.abs(det) > 1e-12) {
    const x = (b[0] * a22 - a12 * b[1]) / det;
    const y = (a11 * b[1] - b[0] * a21) / det;
    linearSolution = [x, y];
  }

  // Characteristic polynomial: lambda^2 - trace*lambda + det = 0
  const disc = trace * trace - 4 * det;
  if (disc < 0) {
    const real = trace / 2;
    const imag = Math.sqrt(-disc) / 2;
    return {
      det,
      trace,
      linearSolution,
      isComplexEigen: true,
      eigenvalues: [
        `${real.toFixed(3)} + ${imag.toFixed(3)}i`,
        `${real.toFixed(3)} − ${imag.toFixed(3)}i`,
      ],
      eigenvaluesNumeric: null,
      eigenvectors: null,
    };
  }

  const sqrtDisc = Math.sqrt(disc);
  const l1 = (trace + sqrtDisc) / 2;
  const l2 = (trace - sqrtDisc) / 2;

  const computeVec = (lambda: number): [number, number] => {
    // (A - lambda*I)v = 0 => (a11 - lambda)v1 + a12*v2 = 0
    const m11 = a11 - lambda;
    const m22 = a22 - lambda;
    let vx = 1;
    let vy = 0;
    if (Math.abs(a12) > 1e-10) {
      vx = -a12;
      vy = m11;
    } else if (Math.abs(a21) > 1e-10) {
      vx = m22;
      vy = -a21;
    } else if (Math.abs(m11) < 1e-10) {
      vx = 1;
      vy = 0;
    } else {
      vx = 0;
      vy = 1;
    }
    const norm = Math.hypot(vx, vy) || 1;
    return [vx / norm, vy / norm];
  };

  return {
    det,
    trace,
    linearSolution,
    isComplexEigen: false,
    eigenvalues: [l1.toFixed(4), l2.toFixed(4)],
    eigenvaluesNumeric: [l1, l2],
    eigenvectors: [computeVec(l1), computeVec(l2)],
  };
}
