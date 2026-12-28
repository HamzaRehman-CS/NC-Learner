import React from 'react';
import type { MethodRunResult, RootStep } from '../engine/rootFinding';

interface CarRoadSVGProps {
  currentT: number;
  v0: number;
  brake: number;
  target: number;
  dStop: number;
  tStop: number;
  hitsTarget: boolean;
  activeMethod: MethodRunResult['method'];
  activeStep?: RootStep;
  stepCount: number;
}

export const CarRoadSVG: React.FC<CarRoadSVGProps> = ({
  currentT,
  v0,
  brake,
  target,
  dStop,
  tStop,
  hitsTarget,
  activeMethod,
  activeStep,
  stepCount,
}) => {
  const maxTrack = Math.max(60, target + 12, dStop + 8);
  const clampedT = Math.min(Math.max(0, currentT), tStop);
  const distAt = (t: number) => {
    const ct = Math.min(Math.max(0, t), tStop);
    return Math.max(0, v0 * ct - 0.5 * brake * ct * ct);
  };

  const currentDist = distAt(clampedT);
  const currentSpeed = Math.max(0, v0 - brake * clampedT);
  const wheelAngle = (currentDist * 32) % 360;
  const isBraking = currentSpeed > 0.2 && clampedT > 0.02;
  const noseDive = isBraking ? 1.8 : 0;

  const trackLeft = 44;
  const trackWidth = 556;
  const distToX = (d: number) => trackLeft + (Math.min(d, maxTrack) / maxTrack) * trackWidth;

  const carX = distToX(currentDist);
  const targetX = distToX(target);

  const bracketLeftX =
    activeMethod === 'bisection' && activeStep?.bracket
      ? distToX(distAt(activeStep.bracket[0]))
      : null;
  const bracketRightX =
    activeMethod === 'bisection' && activeStep?.bracket
      ? distToX(distAt(activeStep.bracket[1]))
      : null;

  const prevHopX =
    activeStep?.prevX !== undefined ? distToX(distAt(activeStep.prevX)) : null;

  const methodBadge: Record<MethodRunResult['method'], { label: string; color: string }> = {
    bisection: { label: 'Bisection: Shrinking [a, b]', color: 'bg-amber-100/80 text-amber-800' },
    fixed_point: { label: 'Fixed Point: t = g(t) Hops', color: 'bg-purple-100/80 text-purple-800' },
    newton: { label: 'Newton Raphson: Tangent Jump', color: 'bg-sky-100/80 text-sky-800' },
    secant: { label: 'Secant: 2-Point Chord', color: 'bg-emerald-100/80 text-emerald-800' },
  };

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxTrack * f));

  return (
    <div className="apple-card p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${methodBadge[activeMethod].color}`}
          >
            {methodBadge[activeMethod].label}
          </span>
          {activeStep && (
            <span className="text-[11px] font-mono text-[#6E6E73] tabular-nums">
              Step {activeStep.iteration}/{stepCount} ({activeStep.x.toFixed(3)}s)
            </span>
          )}
        </div>
        <div className="text-xs font-mono text-[#1D1D1F] tabular-nums">
          t = <strong>{clampedT.toFixed(2)}s</strong> • dist ={' '}
          <strong>{currentDist.toFixed(1)}m</strong> • speed ={' '}
          <strong>{currentSpeed.toFixed(1)}m/s</strong>
          {!hitsTarget && <span className="ml-2 text-emerald-600 font-semibold">(Stops Safe)</span>}
        </div>
      </div>

      <svg
        viewBox="0 0 640 172"
        className="w-full h-auto rounded-2xl"
        role="img"
        aria-label="Animated realistic sports car braking simulation"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BFDBFE" />
            <stop offset="60%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
          <linearGradient id="asphaltGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="carBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="45%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="cabinGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient id="headBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="brakeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky & Soft Clouds */}
        <rect x="0" y="0" width="640" height="172" rx="16" fill="url(#skyGrad)" />
        <ellipse cx="120" cy="28" rx="42" ry="12" fill="#FFFFFF" fillOpacity="0.75" />
        <ellipse cx="145" cy="24" rx="28" ry="10" fill="#FFFFFF" fillOpacity="0.8" />
        <ellipse cx="480" cy="32" rx="50" ry="13" fill="#FFFFFF" fillOpacity="0.65" />

        {/* Distant Hills */}
        <path
          d="M 0 96 Q 120 62 240 88 T 480 80 T 640 90 L 640 100 L 0 100 Z"
          fill="#94A3B8"
          fillOpacity="0.25"
        />

        {/* Bisection Shrinking Bracket */}
        {activeMethod === 'bisection' && bracketLeftX !== null && bracketRightX !== null && (
          <g>
            <rect
              x={Math.min(bracketLeftX, bracketRightX)}
              y="18"
              width={Math.max(4, Math.abs(bracketRightX - bracketLeftX))}
              height="122"
              fill="#F59E0B"
              fillOpacity="0.16"
              rx="4"
            />
            <line x1={bracketLeftX} y1="18" x2={bracketLeftX} y2="140" stroke="#D97706" strokeWidth="2.5" />
            <line x1={bracketRightX} y1="18" x2={bracketRightX} y2="140" stroke="#D97706" strokeWidth="2.5" />
            <text x={bracketLeftX} y="13" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">
              a
            </text>
            <text x={bracketRightX} y="13" textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">
              b
            </text>
          </g>
        )}

        {/* Guardrail */}
        <line x1="18" y1="88" x2="622" y2="88" stroke="#CBD5E1" strokeWidth="3" />
        {[40, 140, 240, 340, 440, 540].map((px) => (
          <rect key={px} x={px} y="88" width="3" height="8" fill="#94A3B8" />
        ))}

        {/* Asphalt Road */}
        <rect x="16" y="95" width="608" height="46" rx="12" fill="url(#asphaltGrad)" />
        <rect x="16" y="95" width="608" height="3" fill="#64748B" />
        <line
          x1="36"
          y1="118"
          x2="604"
          y2="118"
          stroke="#E2E8F0"
          strokeOpacity="0.65"
          strokeWidth="2.5"
          strokeDasharray="16 12"
        />

        {/* Distance Ticks */}
        {ticks.map((m) => {
          const tx = distToX(m);
          return (
            <g key={m}>
              <line x1={tx} y1="141" x2={tx} y2="147" stroke="#64748B" strokeWidth="1.5" />
              <text
                x={tx}
                y="160"
                textAnchor="middle"
                fontSize="9.5"
                fill="#475569"
                fontFamily="SF Mono, monospace"
              >
                {m}m
              </text>
            </g>
          );
        })}

        {/* Fixed Point Hopping Arc */}
        {activeMethod === 'fixed_point' && prevHopX !== null && (
          <path
            d={`M ${prevHopX} 74 Q ${(prevHopX + carX) / 2} 14 ${carX} 74`}
            fill="none"
            stroke="#9333EA"
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />
        )}

        {/* Newton Raphson Fast Tangent Beam */}
        {activeMethod === 'newton' && prevHopX !== null && (
          <line
            x1={prevHopX}
            y1="26"
            x2={carX}
            y2="88"
            stroke="#0071E3"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* Secant 2-Point Chord */}
        {activeMethod === 'secant' && prevHopX !== null && (
          <g>
            <line x1={prevHopX} y1="42" x2={carX} y2="88" stroke="#10B981" strokeWidth="2.5" />
            <circle cx={prevHopX} cy="42" r="4.5" fill="#10B981" />
          </g>
        )}

        {/* Realistic Target Barrier Cone */}
        <g transform={`translate(${targetX}, 95)`}>
          <rect x="-8" y="-3" width="16" height="4" rx="1.5" fill="#B91C1C" />
          <polygon points="-6,-3 6,-3 2.5,-24 -2.5,-24" fill="#EF4444" />
          <rect x="-3.8" y="-15" width="7.6" height="4" fill="#FFFFFF" />
          <text
            x="0"
            y="-32"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="#DC2626"
            fontFamily="SF Mono, monospace"
          >
            Target {target}m
          </text>
        </g>

        {/* Realistic Sports Car */}
        <g transform={`translate(${carX - 42}, 54) rotate(${noseDive}, 42, 30)`}>
          {/* Ground Shadow */}
          <ellipse cx="42" cy="41" rx="40" ry="4.5" fill="#020617" fillOpacity="0.45" />

          {/* Headlight Beam */}
          {currentSpeed > 0.2 && (
            <polygon points="80,22 126,12 126,34 80,28" fill="url(#headBeam)" />
          )}

          {/* Brake Light Glow */}
          {isBraking && (
            <circle cx="3" cy="22" r="12" fill="url(#brakeGlow)" />
          )}

          {/* Sleek Coupe Body */}
          <path
            d="M 4 29 L 4 20 Q 6 14 18 13 L 62 13 Q 77 14 82 22 L 82 30 Q 82 33 75 33 L 9 33 Q 4 33 4 29 Z"
            fill="url(#carBodyGrad)"
          />
          {/* Side Accent Line */}
          <path d="M 14 23 L 68 23" stroke="#7DD3FC" strokeOpacity="0.6" strokeWidth="1.2" />

          {/* Glass Cabin & Specular Highlight */}
          <path d="M 18 13 L 28 3 L 54 3 L 64 13 Z" fill="url(#cabinGrad)" />
          <line x1="41" y1="3.5" x2="41" y2="13" stroke="#0284C7" strokeWidth="1.5" />
          <line x1="31" y1="5" x2="38" y2="5" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />

          {/* LED Headlight & Brake Taillight */}
          <rect x="75" y="19" width="7" height="4.5" rx="2" fill="#FEF08A" />
          <rect x="3" y="19" width="5" height="5.5" rx="1.5" fill={isBraking ? '#FF3B30' : '#991B1B'} />

          {/* Multi-Spoke Alloy Wheels with Brake Calipers */}
          {[20, 64].map((wx) => (
            <g key={wx} transform={`translate(${wx}, 33)`}>
              <circle cx="0" cy="0" r="8.5" fill="#0F172A" />
              <circle cx="0" cy="0" r="5" fill="#E2E8F0" />
              {/* Red Brake Caliper */}
              <path d="M -3 -3 A 4.5 4.5 0 0 1 0 -4.5" stroke="#EF4444" strokeWidth="2" fill="none" />
              <g transform={`rotate(${wheelAngle})`}>
                <line x1="-4.8" y1="0" x2="4.8" y2="0" stroke="#475569" strokeWidth="1.2" />
                <line x1="0" y1="-4.8" x2="0" y2="4.8" stroke="#475569" strokeWidth="1.2" />
                <line x1="-3.4" y1="-3.4" x2="3.4" y2="3.4" stroke="#475569" strokeWidth="1" />
              </g>
              <circle cx="0" cy="0" r="1.5" fill="#0F172A" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};
