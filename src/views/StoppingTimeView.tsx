import React, { useEffect, useState } from 'react';
import { Award, ChevronRight, Play, Square } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CarRoadSVG } from '../components/CarRoadSVG';
import { useBrakeSafe } from '../context/NumLabContext';
import type { MethodRunResult } from '../engine/rootFinding';

export const StoppingTimeView: React.FC = () => {
  const { carParams, updateCarParams, sim } = useBrakeSafe();
  const [selectedMethod, setSelectedMethod] = useState<MethodRunResult['method']>('bisection');
  const [stepIdx, setStepIdx] = useState(0);
  const [isAnimatingMethod, setIsAnimatingMethod] = useState(false);
  const [liveT, setLiveT] = useState(0);

  const converged = sim.methods.filter((m) => m.converged && m.iterations > 0);
  const minIter = converged.length > 0 ? Math.min(...converged.map((m) => m.iterations)) : Infinity;
  const activeRun = sim.methods.find((m) => m.method === selectedMethod) ?? sim.methods[0];

  useEffect(() => {
    setStepIdx((prev) => {
      if (activeRun.steps.length === 0) return 0;
      const clamped = Math.min(prev, activeRun.steps.length - 1);
      setLiveT(activeRun.steps[clamped]?.x ?? 0);
      return clamped;
    });
  }, [activeRun.steps.length, activeRun.steps]);

  // Real-time driving animation: each iteration takes its actual step.x seconds to drive from 0 to step.x
  useEffect(() => {
    if (!isAnimatingMethod || activeRun.steps.length === 0) return;
    const step = activeRun.steps[stepIdx];
    if (!step) {
      setIsAnimatingMethod(false);
      return;
    }

    const durationMs = Math.max(350, step.x * 1000);
    const startWall = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startWall;
      const progress = Math.min(1, elapsed / durationMs);
      setLiveT(step.x * progress);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        if (stepIdx < activeRun.steps.length - 1) {
          setStepIdx((s) => s + 1);
        } else {
          setIsAnimatingMethod(false);
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimatingMethod, stepIdx, activeRun.steps]);

  const activeStep = activeRun.steps[stepIdx];
  const clampedT = Math.min(Math.max(0, liveT), sim.tStop);
  const currentDist = Math.max(
    0,
    carParams.v0 * clampedT - 0.5 * carParams.brake * clampedT * clampedT
  );

  return (
    <div className="h-[calc(100vh-4.75rem)] flex flex-col gap-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          Stopping Time — Watch Each Method Drive
        </h1>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (activeRun.steps.length === 0) return;
              setIsAnimatingMethod(false);
              const nextIdx = stepIdx < activeRun.steps.length - 1 ? stepIdx + 1 : 0;
              setStepIdx(nextIdx);
              setLiveT(activeRun.steps[nextIdx]?.x ?? 0);
            }}
            disabled={activeRun.steps.length === 0}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-black/10 text-[#1D1D1F] hover:bg-slate-50 shadow-sm disabled:opacity-40"
          >
            Next Step
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              if (isAnimatingMethod) {
                setIsAnimatingMethod(false);
              } else {
                setStepIdx(0);
                setLiveT(0);
                setIsAnimatingMethod(true);
              }
            }}
            disabled={activeRun.steps.length === 0}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-40 ${
              isAnimatingMethod ? 'bg-[#FF9500] hover:bg-amber-600' : 'bg-[#0071E3] hover:bg-[#0077ED]'
            }`}
          >
            {isAnimatingMethod ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isAnimatingMethod ? 'Stop' : `Animate ${activeRun.label}`}
          </button>
        </div>
      </div>

      {/* Full-Height 12-Col Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 7 Cols */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-h-0">
          <CarRoadSVG
            currentT={clampedT}
            v0={carParams.v0}
            brake={carParams.brake}
            target={carParams.target}
            dStop={sim.dStop}
            tStop={sim.tStop}
            hitsTarget={sim.hitsTarget}
            activeMethod={selectedMethod}
            activeStep={activeStep}
            stepCount={activeRun.steps.length}
          />

          <div className="apple-card p-4 flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="text-xs font-semibold text-[#1D1D1F]">
                Distance vs. Time
              </span>
              {activeRun.steps.length > 0 && (
                <div className="flex items-center gap-2 w-48">
                  <span className="text-[10px] text-[#6E6E73]">Step</span>
                  <input
                    type="range"
                    min={0}
                    max={activeRun.steps.length - 1}
                    value={stepIdx}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      setIsAnimatingMethod(false);
                      setStepIdx(idx);
                      setLiveT(activeRun.steps[idx]?.x ?? 0);
                    }}
                    className="flex-1"
                  />
                </div>
              )}
            </div>
            <div className="flex-1 min-h-[160px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sim.curve}>
                  <defs>
                    <linearGradient id="carDistFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0071E3" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#0071E3" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFF2" />
                  <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: unknown) => `${Number(v).toFixed(1)} m`} />
                  <ReferenceLine y={carParams.target} stroke="#FF3B30" strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="distance"
                    stroke="#0071E3"
                    strokeWidth={2.5}
                    fill="url(#carDistFill)"
                    isAnimationActive={false}
                  />
                  <ReferenceDot
                    x={Number(clampedT.toFixed(2))}
                    y={Number(currentDist.toFixed(2))}
                    r={6}
                    fill="#10B981"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 5 Cols */}
        <div className="lg:col-span-5 flex flex-col gap-3 min-h-0">
          {/* 3 Compact Sliders */}
          <div className="apple-card p-4 grid grid-cols-3 gap-3 text-[11px] shrink-0">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[#6E6E73]">Speed</span>
                <span className="font-mono font-semibold text-[#0071E3]">{carParams.v0}m/s</span>
              </div>
              <input
                type="range"
                min={10}
                max={35}
                step={1}
                value={carParams.v0}
                onChange={(e) => {
                  setIsAnimatingMethod(false);
                  updateCarParams({ v0: Number(e.target.value) });
                }}
                className="w-full"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[#6E6E73]">Brake</span>
                <span className="font-mono font-semibold">{carParams.brake}m/s²</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={0.5}
                value={carParams.brake}
                onChange={(e) => {
                  setIsAnimatingMethod(false);
                  updateCarParams({ brake: Number(e.target.value) });
                }}
                className="w-full"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[#6E6E73]">Target</span>
                <span className="font-mono font-semibold text-[#FF3B30]">{carParams.target}m</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={5}
                value={carParams.target}
                onChange={(e) => {
                  setIsAnimatingMethod(false);
                  updateCarParams({ target: Number(e.target.value) });
                }}
                className="w-full"
              />
            </div>
          </div>

          {/* 4 Method Cards */}
          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            {sim.methods.map((m) => {
              const isWinner = m.converged && m.iterations === minIter;
              const isSelected = m.method === selectedMethod;
              return (
                <button
                  key={m.method}
                  onClick={() => {
                    setIsAnimatingMethod(false);
                    setSelectedMethod(m.method);
                    setStepIdx(0);
                    setLiveT(0);
                  }}
                  className={`apple-card p-3.5 text-left transition-all ${
                    isSelected ? 'ring-2 ring-[#0071E3]' : 'hover:scale-[1.01]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#1D1D1F]">{m.label}</span>
                    {isWinner && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[9px] font-semibold">
                        <Award className="w-2.5 h-2.5" /> Fastest
                      </span>
                    )}
                  </div>
                  {m.converged && m.root !== null ? (
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-base font-bold font-mono text-[#0071E3] tabular-nums">
                        {m.root.toFixed(2)}s
                      </span>
                      <span className="text-[11px] text-[#6E6E73]">{m.iterations} steps</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-[#6E6E73] mt-1">Stops before target</div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Flex-Fill Iteration Table */}
          <div className="apple-card overflow-hidden flex-1 flex flex-col min-h-0">
            <div className="px-4 py-2.5 border-b border-black/5 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-[#1D1D1F]">{activeRun.label} Steps</span>
              <span className="text-[11px] text-[#6E6E73]">{activeRun.steps.length} total</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-[#F5F5F7] sticky top-0 text-[#6E6E73]">
                  <tr>
                    <th className="py-1.5 px-3">Step</th>
                    <th className="py-1.5 px-3">Time</th>
                    <th className="py-1.5 px-3">Error (m)</th>
                  </tr>
                </thead>
                <tbody className="font-mono divide-y divide-black/5">
                  {activeRun.steps.map((s, idx) => (
                    <tr
                      key={s.iteration}
                      onClick={() => {
                        setIsAnimatingMethod(false);
                        setStepIdx(idx);
                        setLiveT(s.x);
                      }}
                      className={`cursor-pointer ${
                        idx === stepIdx ? 'bg-sky-50 font-semibold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-1.5 px-3">{s.iteration}</td>
                      <td className="py-1.5 px-3 text-[#0071E3]">{s.x.toFixed(3)}s</td>
                      <td className="py-1.5 px-3">{Math.abs(s.fx).toFixed(3)}</td>
                    </tr>
                  ))}
                  {activeRun.steps.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-[#6E6E73] font-sans">
                        {sim.hitsTarget ? activeRun.reason : 'Car stops safely before target.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
