import React, { useEffect, useMemo, useState } from 'react';
import { Play, Square } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export const SuspensionView: React.FC = () => {
  const [t, setT] = useState(2.5);
  const [h, setH] = useState(0.5);
  const [isLaunching, setIsLaunching] = useState(false);
  const [flamePulse, setFlamePulse] = useState(0);

  // Lab 10 function: f(t) = 5 * t^2  =>  exact derivative f'(t) = 10 * t
  const f = (time: number) => 5 * time * time;

  useEffect(() => {
    if (!isLaunching) return;
    setT(0.5);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      setFlamePulse(Math.sin(elapsed * 26) * 4);
      const nextT = 0.5 + elapsed * 0.95;
      if (nextT >= 4.0) {
        setT(4.0);
        setFlamePulse(0);
        setIsLaunching(false);
      } else {
        setT(Number(nextT.toFixed(2)));
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isLaunching]);

  const prevAlt = f(Math.max(0, t - h));
  const exactAlt = f(t);
  const comingAlt = f(t + h);

  const exact = 10 * t;
  const forward = (comingAlt - exactAlt) / h;
  const backward = (exactAlt - prevAlt) / h;
  const central = (comingAlt - prevAlt) / (2 * h);

  const eaForward = Math.abs(exact - forward);
  const eaBackward = Math.abs(exact - backward);
  const eaCentral = Math.abs(exact - central);

  const chartData = useMemo(
    () => [
      { name: 'Backward Diff', speed: Number(backward.toFixed(2)), color: '#0EA5E9' },
      { name: 'Central Diff', speed: Number(central.toFixed(2)), color: '#10B981' },
      { name: 'Exact Derivative', speed: Number(exact.toFixed(2)), color: '#1D1D1F' },
      { name: 'Forward Diff', speed: Number(forward.toFixed(2)), color: '#F59E0B' },
    ],
    [backward, central, exact, forward]
  );

  const maxAlt = 125;
  const altToY = (alt: number) => 205 - Math.min(1, alt / maxAlt) * 165;
  const prevY = altToY(prevAlt);
  const rocketY = altToY(exactAlt);
  const comingY = altToY(comingAlt);

  return (
    <div className="h-[calc(100vh-4.75rem)] flex flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          Rocket Speed — Forward, Backward &amp; Central Difference
        </h1>

        <button
          onClick={() => setIsLaunching((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm transition-colors ${
            isLaunching ? 'bg-[#FF9500] hover:bg-amber-600' : 'bg-[#0071E3] hover:bg-[#0077ED]'
          }`}
        >
          {isLaunching ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isLaunching ? 'Stop' : 'Launch Rocket'}
        </button>
      </div>

      {/* Main 12-Col Grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 4 Cols: Realistic Rocket + Previous/Exact/Coming + Forward/Central/Backward */}
        <div className="lg:col-span-4 apple-card p-4 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <span className="text-xs font-semibold text-[#1D1D1F]">
              Altitude f(t) = 5t²
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0071E3] text-[11px] font-mono font-semibold">
              t = {t.toFixed(1)}s • h = {h}s
            </span>
          </div>

          <svg viewBox="0 0 280 245" className="w-full flex-1 rounded-2xl">
            <defs>
              <linearGradient id="spaceSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="55%" stopColor="#0F172A" />
                <stop offset="100%" stopColor="#1E3A8A" />
              </linearGradient>
              <linearGradient id="rocketBody" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#E2E8F0" />
                <stop offset="50%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="plumeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="50%" stopColor="#F97316" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="280" height="245" rx="16" fill="url(#spaceSky)" />

            {[
              [28, 26, 1.4],
              [245, 32, 1.8],
              [65, 68, 1.1],
              [210, 78, 1.5],
              [40, 125, 1.2],
            ].map(([sx, sy, sr], idx) => (
              <circle key={idx} cx={sx} cy={sy} r={sr} fill="#F8FAFC" opacity="0.75" />
            ))}

            {/* Launchpad & Gantry */}
            <rect x="18" y="218" width="244" height="10" rx="4" fill="#475569" />
            <rect x="44" y="130" width="4" height="88" fill="#64748B" />
            <rect x="56" y="130" width="4" height="88" fill="#64748B" />

            {/* Forward Difference Bracket (Exact -> Coming) */}
            <line x1="92" y1={comingY} x2="92" y2={rocketY} stroke="#F59E0B" strokeWidth="2.5" />
            <text x="66" y={(comingY + rocketY) / 2 + 3} fontSize="8" fontWeight="700" fill="#FCD34D" fontFamily="SF Mono, monospace">
              Fwd
            </text>

            {/* Backward Difference Bracket (Prev -> Exact) */}
            <line x1="92" y1={rocketY} x2="92" y2={prevY} stroke="#38BDF8" strokeWidth="2.5" />
            <text x="66" y={(rocketY + prevY) / 2 + 3} fontSize="8" fontWeight="700" fill="#7DD3FC" fontFamily="SF Mono, monospace">
              Bwd
            </text>

            {/* Central Difference Bracket (Prev -> Coming) */}
            <line x1="106" y1={comingY} x2="106" y2={prevY} stroke="#10B981" strokeWidth="2.5" />
            <text x="98" y={comingY - 4} fontSize="8" fontWeight="700" fill="#6EE7B7" fontFamily="SF Mono, monospace">
              Cen
            </text>

            {/* Coming Value (t + h) */}
            <line x1="92" y1={comingY} x2="270" y2={comingY} stroke="#F59E0B" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle cx="142" cy={comingY} r="3.5" fill="#F59E0B" />
            <rect x="172" y={comingY - 14} width="98" height="14" rx="4" fill="#F59E0B" fillOpacity="0.22" />
            <text x="176" y={comingY - 4} fontSize="8.5" fontWeight="700" fill="#FCD34D" fontFamily="SF Mono, monospace">
              Coming: {comingAlt.toFixed(1)}m
            </text>

            {/* Exact Value (t) */}
            <line x1="70" y1={rocketY} x2="270" y2={rocketY} stroke="#10B981" strokeWidth="1.6" />
            <rect x="172" y={rocketY - 7} width="98" height="15" rx="4" fill="#10B981" fillOpacity="0.28" />
            <text x="176" y={rocketY + 3.5} fontSize="8.5" fontWeight="700" fill="#6EE7B7" fontFamily="SF Mono, monospace">
              Exact: {exactAlt.toFixed(1)}m
            </text>

            {/* Previous Value (t - h) */}
            <line x1="70" y1={prevY} x2="270" y2={prevY} stroke="#38BDF8" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle cx="142" cy={prevY} r="3.5" fill="#38BDF8" />
            <rect x="172" y={prevY + 2} width="98" height="14" rx="4" fill="#0EA5E9" fillOpacity="0.22" />
            <text x="176" y={prevY + 12} fontSize="8.5" fontWeight="700" fill="#7DD3FC" fontFamily="SF Mono, monospace">
              Prev: {prevAlt.toFixed(1)}m
            </text>

            {/* Exhaust Trail */}
            <line
              x1="142"
              y1="218"
              x2="142"
              y2={rocketY + 18}
              stroke="#F59E0B"
              strokeOpacity="0.25"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* Realistic Rocket */}
            <g transform={`translate(142, ${rocketY})`}>
              <polygon points={`-8,16 8,16 0,${40 + flamePulse}`} fill="url(#plumeGrad)" />
              <polygon points={`-4,16 4,16 0,${28 + flamePulse * 0.6}`} fill="#FEF9C3" />
              <polygon points="-6,14 6,14 8,18 -8,18" fill="#334155" />
              <polygon points="-10,6 -18,18 -10,16" fill="#DC2626" />
              <polygon points="10,6 18,18 10,16" fill="#DC2626" />
              <path d="M 0 -26 C 10 -12 10 4 10 15 L -10 15 C -10 4 -10 -12 0 -26 Z" fill="url(#rocketBody)" />
              <path d="M 0 -26 C 6 -17 8 -10 8 -8 L -8 -8 C -8 -10 -6 -17 0 -26 Z" fill="#EF4444" />
              <circle cx="0" cy="1" r="4.5" fill="#0EA5E9" stroke="#1E293B" strokeWidth="1.5" />
              <circle cx="-1.2" cy="-0.2" r="1.3" fill="#FFFFFF" fillOpacity="0.8" />
            </g>

            {/* Bottom Summary Strip on SVG */}
            <text x="140" y="238" textAnchor="middle" fontSize="8" fill="#CBD5E1" fontFamily="SF Mono, monospace">
              Bwd: {backward.toFixed(1)} | Cen: {central.toFixed(1)} | Fwd: {forward.toFixed(1)} m/s
            </text>
          </svg>
        </div>

        {/* Right 8 Cols: Controls + Exact Lab 10 Cards + Bar Chart */}
        <div className="lg:col-span-8 flex flex-col gap-3 min-h-0">
          <div className="apple-card p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center text-xs shrink-0">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[#6E6E73] font-medium">Time (t)</span>
                <span className="font-mono font-semibold">{t.toFixed(1)} s</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={t}
                onChange={(e) => {
                  setIsLaunching(false);
                  setT(Number(e.target.value));
                }}
                className="w-full"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[#6E6E73] font-medium">Step Size (h):</span>
              <div className="flex gap-1.5">
                {[1.0, 0.5, 0.1].map((val) => (
                  <button
                    key={val}
                    onClick={() => setH(val)}
                    className={`px-3 py-1 rounded-full text-[11px] font-mono ${
                      h === val ? 'bg-[#0071E3] text-white' : 'bg-[#F5F5F7] text-[#6E6E73]'
                    }`}
                  >
                    {val} s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
            <div className="apple-card p-3.5 border-t-4 border-t-[#0EA5E9]">
              <div className="text-xs font-semibold text-sky-800">Backward Difference</div>
              <div className="text-lg font-bold font-mono text-sky-600 mt-0.5">
                {backward.toFixed(2)} m/s
              </div>
              <div className="text-[10px] font-mono text-[#6E6E73] mt-0.5">
                (f(t) − f(t−h)) / h • Ea = {eaBackward.toFixed(2)}
              </div>
            </div>

            <div className="apple-card p-3.5 border-t-4 border-t-[#10B981]">
              <div className="text-xs font-semibold text-emerald-800">Central Difference</div>
              <div className="text-lg font-bold font-mono text-emerald-600 mt-0.5">
                {central.toFixed(2)} m/s
              </div>
              <div className="text-[10px] font-mono text-[#6E6E73] mt-0.5">
                (f(t+h) − f(t−h)) / 2h • Ea = {eaCentral.toFixed(2)}
              </div>
            </div>

            <div className="apple-card p-3.5 border-t-4 border-t-[#F59E0B]">
              <div className="text-xs font-semibold text-amber-800">Forward Difference</div>
              <div className="text-lg font-bold font-mono text-amber-600 mt-0.5">
                {forward.toFixed(2)} m/s
              </div>
              <div className="text-[10px] font-mono text-[#6E6E73] mt-0.5">
                (f(t+h) − f(t)) / h • Ea = {eaForward.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="apple-card p-4 flex-1 flex flex-col min-h-0">
            <div className="text-xs font-semibold text-[#1D1D1F] mb-2 shrink-0">
              Estimated Speed vs. Exact Derivative ({exact.toFixed(1)} m/s)
            </div>
            <div className="flex-1 min-h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFF2" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: unknown) => `${Number(v).toFixed(2)} m/s`} />
                  <Bar dataKey="speed" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
