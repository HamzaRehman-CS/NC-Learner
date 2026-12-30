import React, { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export const SpeedErrorView: React.FC = () => {
  const [trueVal, setTrueVal] = useState(100);
  const [shotVal, setShotVal] = useState(95);
  const [arrowProgress, setArrowProgress] = useState(0);
  const [isShooting, setIsShooting] = useState(false);
  const [hasHit, setHasHit] = useState(false);
  const [activeMetric, setActiveMetric] = useState<'ea' | 'er' | 'ep'>('ea');

  const triggerShoot = () => {
    setHasHit(false);
    setArrowProgress(0);
    setIsShooting(true);
  };

  useEffect(() => {
    if (!isShooting) return;
    setArrowProgress(0);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / 780);
      const eased = 1 - Math.pow(1 - raw, 3);
      setArrowProgress(eased);
      if (raw < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setIsShooting(false);
        setHasHit(true);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isShooting]);

  // Exact Lab 2 Formulas
  const ea = Math.abs(trueVal - shotVal);
  const er = Math.abs(trueVal) > 1e-12 ? ea / Math.abs(trueVal) : 0;
  const ep = er * 100;
  const accuracy = Math.max(0, 100 - ep);
  const isBullseye = ea < 1e-6;

  // Target board spans roughly y = 36..152 (center 94, radius 58)
  const targetCenterY = 94;
  const rawY =
    targetCenterY -
    ((shotVal - trueVal) / Math.max(1, Math.abs(trueVal))) * 200;
  const hitsGround = rawY > 154;
  const missesHigh = rawY < 34;
  const endY = hitsGround ? 162 : Math.max(18, rawY);
  const endX = hitsGround ? 255 : missesHigh ? 345 : 304;

  const errorPieData = useMemo(() => {
    if (!hasHit) {
      return [
        { name: 'Target Ready', value: 100, color: '#E5E7EB', display: '100%' },
      ];
    }
    const accuracy = Math.max(0, 100 - ep);
    const items = [
      { name: 'Absolute Error (Ea)', value: Math.max(0.5, ea), color: '#F97316', display: `${ea.toFixed(2)} m` },
      { name: 'Relative Error (Er)', value: Math.max(0.5, er * 100), color: '#0071E3', display: er.toFixed(4) },
      { name: 'Percentage Error (Ep)', value: Math.max(0.5, ep), color: '#10B981', display: `${ep.toFixed(2)}%` },
      { name: 'On-Target Accuracy', value: Math.max(0.5, accuracy), color: '#D1FAE5', display: `${accuracy.toFixed(2)}%` },
    ];
    return items;
  }, [hasHit, ea, er, ep]);

  // Proper bowstring pull-back & release
  const stringPull = !isShooting && !hasHit ? 14 : arrowProgress < 0.16 ? (0.16 - arrowProgress) * 85 : 0;
  const startX = 52 - stringPull;
  const startY = 94;
  const tipX = startX + arrowProgress * (endX - startX);
  const arcLift = Math.sin(Math.PI * arrowProgress) * 28;
  const currentY = startY + (endY - startY) * arrowProgress - arcLift;
  const tiltDeg =
    !isShooting && !hasHit
      ? ((endY - startY) / (endX - startX)) * 35
      : Math.cos(Math.PI * arrowProgress) * -12 + ((endY - startY) / (endX - startX)) * 22;

  const aimPeakY = Math.min(startY, endY) - 46;

  return (
    <div className="h-[calc(100vh-4.75rem)] flex flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          Absolute, Relative &amp; Percentage Error
        </h1>

        <button
          onClick={triggerShoot}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#0071E3] hover:bg-[#0077ED] shadow-sm transition-colors"
        >
          <Play className="w-3.5 h-3.5" />
          Shoot Arrow
        </button>
      </div>

      {/* Main 12-Col Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 6 Cols: Archery Range SVG + Aim Slider */}
        <div className="lg:col-span-6 flex flex-col gap-3 min-h-0">
          <div className="apple-card p-4 flex-1 flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="text-xs font-semibold text-[#1D1D1F]">
                Target = {trueVal}m • Aim = {shotVal}m
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                  !hasHit
                    ? 'bg-slate-100 text-[#6E6E73]'
                    : isBullseye
                    ? 'bg-emerald-100 text-emerald-800'
                    : hitsGround || missesHigh
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-sky-50 text-[#0071E3]'
                }`}
              >
                {isShooting
                  ? 'Arrow in Flight...'
                  : !hasHit
                  ? 'Ready to Shoot'
                  : isBullseye
                  ? '100% Accurate (No Error!)'
                  : hitsGround
                  ? `Hit Ground! (${accuracy.toFixed(1)}% Acc)`
                  : missesHigh
                  ? `Missed High! (${accuracy.toFixed(1)}% Acc)`
                  : `Accuracy: ${accuracy.toFixed(1)}%`}
              </span>
            </div>

            <svg
              viewBox="0 0 380 190"
              className="w-full flex-1 rounded-2xl"
              role="img"
              aria-label="Realistic archery bow with aiming pathway and target"
            >
              <defs>
                <linearGradient id="archerySky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#BAE6FD" />
                  <stop offset="70%" stopColor="#EFF6FF" />
                  <stop offset="100%" stopColor="#DCFCE7" />
                </linearGradient>
                <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#16A34A" stopOpacity="0.45" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="380" height="190" rx="16" fill="url(#archerySky)" />
              <rect x="0" y="154" width="380" height="36" fill="url(#grassGrad)" />

              {/* Recurve Archery Bow */}
              <g transform="translate(46, 94)">
                <polyline
                  points={`-2,-44 ${-2 - stringPull},0 -2,44`}
                  fill="none"
                  stroke="#1E293B"
                  strokeOpacity="0.55"
                  strokeWidth="1.8"
                />
                <path
                  d="M -2 -44 Q 16 -24 6 0 Q 16 24 -2 44"
                  fill="none"
                  stroke="#78350F"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <rect x="3" y="-8" width="6" height="16" rx="2.5" fill="#1E293B" />
              </g>

              {/* Wooden Target Stand */}
              <ellipse cx="305" cy="167" rx="34" ry="5" fill="#0F172A" fillOpacity="0.2" />
              <line x1="305" y1="94" x2="286" y2="166" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
              <line x1="305" y1="94" x2="324" y2="166" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />

              {/* 3D Target Board */}
              <ellipse cx="308" cy="94" rx="24" ry="60" fill="#94A3B8" />
              <ellipse cx="304" cy="94" rx="23" ry="58" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <ellipse cx="304" cy="94" rx="19" ry="47" fill="#1E293B" />
              <ellipse cx="304" cy="94" rx="14.5" ry="36" fill="#0284C7" />
              <ellipse cx="304" cy="94" rx="10" ry="24" fill="#EF4444" />
              <ellipse cx="304" cy="94" rx="5.5" ry="12" fill="#FACC15" />

              {/* Bullseye True Line */}
              <line x1="250" y1={targetCenterY} x2="304" y2={targetCenterY} stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Visible Dotted Aiming Pathway (Always visible so user can aim!) */}
              <path
                d={`M 52 ${startY} Q ${(52 + endX) / 2} ${aimPeakY} ${endX} ${endY}`}
                fill="none"
                stroke="#0071E3"
                strokeOpacity="0.45"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <circle cx={endX} cy={endY} r="3.5" fill="#0071E3" fillOpacity="0.55" />

              {/* Parabolic Arching Arrow */}
              <g transform={`translate(${tipX}, ${currentY}) rotate(${tiltDeg})`}>
                <line x1="-46" y1="0" x2="0" y2="0" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
                <polygon points="4,0 -8,-3.5 -6,0 -8,3.5" fill="#475569" />
                <polygon points="-40,0 -49,-5 -44,0 -49,5" fill="#EF4444" />
                <polygon points="-34,0 -41,-4 -37,0 -41,4" fill="#F59E0B" />
              </g>

              {/* Bullseye Hit Ring (Only after hit) */}
              {hasHit && isBullseye && (
                <circle cx="304" cy={targetCenterY} r="14" fill="none" stroke="#10B981" strokeWidth="2.5" />
              )}

              {/* Absolute Error Ruler (Only after hit) */}
              {hasHit && !isBullseye && (
                <g>
                  <line x1="338" y1={targetCenterY} x2="338" y2={endY} stroke="#F97316" strokeWidth="3" />
                  <circle cx="338" cy={targetCenterY} r="2.5" fill="#F97316" />
                  <circle cx="338" cy={endY} r="2.5" fill="#F97316" />
                  <text
                    x="345"
                    y={(targetCenterY + endY) / 2 + 3}
                    fontSize="10"
                    fontWeight="700"
                    fill="#EA580C"
                    fontFamily="SF Mono, monospace"
                  >
                    Ea
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Interactive Shot Slider & Inputs */}
          <div className="apple-card p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs shrink-0">
            <div className="sm:col-span-6">
              <div className="flex justify-between mb-1">
                <span className="text-[#6E6E73] font-medium">Aim Your Shot</span>
                <span className="font-mono font-semibold text-[#0071E3]">{shotVal} m</span>
              </div>
              <input
                type="range"
                min={30}
                max={150}
                step={1}
                value={shotVal}
                onChange={(e) => {
                  setShotVal(Number(e.target.value));
                  setIsShooting(false);
                  setHasHit(false);
                  setArrowProgress(0);
                }}
                className="w-full"
              />
            </div>

            <label className="sm:col-span-3 block">
              <span className="text-[#6E6E73] text-[11px]">Target</span>
              <input
                type="number"
                value={trueVal}
                onChange={(e) => {
                  setTrueVal(Number(e.target.value));
                  setIsShooting(false);
                  setHasHit(false);
                  setArrowProgress(0);
                }}
                className="mt-0.5 w-full px-2.5 py-1 rounded-xl bg-[#F5F5F7] font-mono font-semibold"
              />
            </label>

            <label className="sm:col-span-3 block">
              <span className="text-[#6E6E73] text-[11px]">Shot</span>
              <input
                type="number"
                value={shotVal}
                onChange={(e) => {
                  setShotVal(Number(e.target.value));
                  setIsShooting(false);
                  setHasHit(false);
                  setArrowProgress(0);
                }}
                className="mt-0.5 w-full px-2.5 py-1 rounded-xl bg-[#F5F5F7] font-mono font-semibold text-[#0071E3]"
              />
            </label>
          </div>
        </div>

        {/* Right 6 Cols: 3 Error Cards + Chart */}
        <div className="lg:col-span-6 flex flex-col gap-3 min-h-0">
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="apple-card p-3.5 border-t-4 border-t-[#F97316]">
              <div className="text-xs font-semibold text-orange-800">Absolute Error (Ea)</div>
              <div className="text-xl font-bold font-mono text-orange-600 mt-1 tabular-nums">
                {hasHit ? ea.toFixed(2) : '—'}
              </div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                {hasHit ? '|True − Shot|' : 'Shoot arrow first'}
              </div>
            </div>

            <div className="apple-card p-3.5 border-t-4 border-t-[#0071E3]">
              <div className="text-xs font-semibold text-sky-900">Relative Error (Er)</div>
              <div className="text-xl font-bold font-mono text-[#0071E3] mt-1 tabular-nums">
                {hasHit ? er.toFixed(4) : '—'}
              </div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                {hasHit ? 'Ea / |True|' : 'Shoot arrow first'}
              </div>
            </div>

            <div className="apple-card p-3.5 border-t-4 border-t-[#10B981]">
              <div className="text-xs font-semibold text-emerald-800">Percentage Error (Ep)</div>
              <div className="text-xl font-bold font-mono text-emerald-600 mt-1 tabular-nums">
                {hasHit ? `${ep.toFixed(2)}%` : '—'}
              </div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                {hasHit ? 'Er × 100%' : 'Shoot arrow first'}
              </div>
            </div>
          </div>

          <div className="apple-card p-4 flex-1 flex flex-col justify-between gap-3 min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-xs font-semibold text-[#1D1D1F]">
                Interactive Error &amp; Accuracy Breakdown
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'Bullseye (100m)', val: 100 },
                  { label: 'Close (97m)', val: 97 },
                  { label: 'Off (87m)', val: 87 },
                  { label: 'Miss (70m)', val: 70 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      setTrueVal(100);
                      setShotVal(preset.val);
                      setHasHit(false);
                      setArrowProgress(0);
                      setIsShooting(true);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                      shotVal === preset.val
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-[#F5F5F7] text-[#424245] hover:bg-black/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-[160px] grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Left 5 Cols: Large Responsive Donut Gauge with Center Accuracy */}
              <div className="sm:col-span-5 relative h-full min-h-[160px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={errorPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius="58%"
                      outerRadius="90%"
                      paddingAngle={hasHit ? 3 : 0}
                      isAnimationActive={false}
                    >
                      {errorPieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(_val: unknown, _name: unknown, props: { payload?: { display?: string } }) =>
                        props?.payload?.display ?? ''
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                    {hasHit ? 'Accuracy' : 'Status'}
                  </span>
                  <span className="text-xl sm:text-2xl font-extrabold font-mono text-[#1D1D1F]">
                    {hasHit ? `${Math.max(0, 100 - ep).toFixed(1)}%` : 'READY'}
                  </span>
                </div>
              </div>

              {/* Right 7 Cols: Interactive Color-Coded Error Meters */}
              <div className="sm:col-span-7 flex flex-col justify-center gap-2.5">
                {[
                  {
                    key: 'ea' as const,
                    label: 'Absolute Error (Ea)',
                    color: '#F97316',
                    bg: 'bg-orange-50 border-orange-300',
                    value: hasHit ? `${ea.toFixed(2)} m` : '—',
                    pct: hasHit ? Math.min(100, (ea / Math.max(1, Math.abs(trueVal))) * 100) : 0,
                    calc: `|${trueVal} − ${shotVal}| = ${ea.toFixed(2)} m`,
                  },
                  {
                    key: 'er' as const,
                    label: 'Relative Error (Er)',
                    color: '#0071E3',
                    bg: 'bg-blue-50 border-blue-300',
                    value: hasHit ? er.toFixed(4) : '—',
                    pct: hasHit ? Math.min(100, er * 100) : 0,
                    calc: `${ea.toFixed(2)} / |${trueVal}| = ${er.toFixed(4)}`,
                  },
                  {
                    key: 'ep' as const,
                    label: 'Percentage Error (Ep)',
                    color: '#10B981',
                    bg: 'bg-emerald-50 border-emerald-300',
                    value: hasHit ? `${ep.toFixed(2)}%` : '—',
                    pct: hasHit ? Math.min(100, ep) : 0,
                    calc: `${er.toFixed(4)} × 100% = ${ep.toFixed(2)}%`,
                  },
                ].map((m) => {
                  const selected = activeMetric === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setActiveMetric(m.key)}
                      className={`w-full text-left rounded-2xl p-2.5 border transition cursor-pointer ${
                        selected ? m.bg : 'bg-[#F5F5F7] border-transparent hover:border-black/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                          {m.label}
                        </span>
                        <span className="font-mono font-bold text-[#1D1D1F]">{m.value}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${m.pct}%`, backgroundColor: m.color }}
                        />
                      </div>
                      {selected && (
                        <div className="mt-1 font-mono text-[11px] font-semibold text-[#424245]">
                          {hasHit ? m.calc : 'Click Shoot Arrow or a preset above to calculate'}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
