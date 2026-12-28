import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Car,
  Maximize2,
  Minimize2,
  Play,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { NCLearnerLogo } from '../components/LayoutShell';
import { PresentationQuizFinale } from './PresentationQuizFinale';

const TOTAL_SLIDES = 13;
const EASE = [0.22, 1, 0.36, 1] as const;

const FLOATING_GLYPHS = [
  { text: 'f(x) = 0', top: '12%', left: '4%', delay: 0 },
  { text: 'Ea = |T - A|', top: '18%', right: '5%', delay: 1.2 },
  { text: 'c = (a+b)/2', bottom: '16%', left: '5%', delay: 0.7 },
  { text: 'Δs / Δt', bottom: '14%', right: '6%', delay: 1.8 },
];

const AmbientStageGlyphs: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    {FLOATING_GLYPHS.map((g, i) => (
      <motion.span
        key={i}
        initial={{ opacity: 0.06, y: 0 }}
        animate={{ opacity: [0.06, 0.16, 0.06], y: [-10, 10, -10] }}
        transition={{ repeat: Infinity, duration: 7 + i, delay: g.delay, ease: 'easeInOut' }}
        style={{ top: g.top, left: g.left, right: g.right, bottom: g.bottom }}
        className="absolute font-mono text-base sm:text-lg font-semibold text-[#1d1d1f] select-none"
      >
        {g.text}
      </motion.span>
    ))}
  </div>
);

export const PresentationView: React.FC = () => {
  const [slide, setSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [rootEra, setRootEra] = useState(0);
  const [bisStep, setBisStep] = useState(0);
  const [fpStep, setFpStep] = useState(0);
  const [nsStep, setNsStep] = useState(1);
  const [carMethodIdx, setCarMethodIdx] = useState(0);
  const [errEra, setErrEra] = useState(0);
  const [errDetailIdx, setErrDetailIdx] = useState(0);
  const [archeryFormulaIdx, setArcheryFormulaIdx] = useState(0);
  const [fdEra, setFdEra] = useState(0);
  const [diffModeIdx, setDiffModeIdx] = useState(0);
  const [rocketFormulaIdx, setRocketFormulaIdx] = useState(0);

  const advanceWithinSlide = useCallback(() => {
    if (quizStarted) return;
    if (slide === 1) setSpotlightIdx((v) => (v === 0 ? 1 : 0));
    else if (slide === 2) setRootEra((v) => (v + 1) % 4);
    else if (slide === 3) {
      setBisStep((v) => (v + 1) % 5);
      setFpStep((v) => (v + 1) % 5);
    } else if (slide === 4) setNsStep((v) => (v % 3) + 1);
    else if (slide === 5) setCarMethodIdx((v) => (v + 1) % 4);
    else if (slide === 6) setErrEra((v) => (v + 1) % 3);
    else if (slide === 7) setErrDetailIdx((v) => (v + 1) % 3);
    else if (slide === 8) setArcheryFormulaIdx((v) => (v + 1) % 3);
    else if (slide === 9) setFdEra((v) => (v + 1) % 3);
    else if (slide === 10) setDiffModeIdx((v) => (v + 1) % 3);
    else if (slide === 11) setRocketFormulaIdx((v) => (v + 1) % 3);
  }, [slide, quizStarted]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        setQuizStarted(false);
        setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setQuizStarted(false);
        setSlide((s) => Math.max(0, s - 1));
      } else if (e.code === 'Space') {
        e.preventDefault();
        advanceWithinSlide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advanceWithinSlide]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && stageRef.current) {
      stageRef.current.requestFullscreen().catch(() => setIsFullscreen((v) => !v));
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => setIsFullscreen(false));
    } else {
      setIsFullscreen((v) => !v);
    }
  };

  const bisBrackets = [
    { a: 0, b: 5, c: 2.5 },
    { a: 0, b: 2.5, c: 1.25 },
    { a: 1.25, b: 2.5, c: 1.875 },
    { a: 1.875, b: 2.5, c: 2.188 },
    { a: 2.188, b: 2.5, c: 2.344 },
  ];
  const curBis = bisBrackets[bisStep];
  const fpGuesses = [1.0, 1.85, 2.09, 2.20, 2.26];
  const curFp = fpGuesses[fpStep];

  const rootHistory = [
    { year: '1817 · Bernard Bolzano', name: 'Bisection Method', usedIn: 'Car Braking Module' },
    { year: '1669 / 1690 · Newton & Raphson', name: 'Newton-Raphson Method', usedIn: 'Car Braking Module' },
    { year: '1700s · Early Numerical Analysts', name: 'Secant Method', usedIn: 'Car Braking Module' },
    { year: '1922 · Stefan Banach', name: 'Fixed-Point Iteration', usedIn: 'Car Braking Module' },
  ];

  const carMethods = [
    {
      name: 'Bisection Method',
      how: 'Starts with [0, 5] s and cuts the road interval in half each step until the car stops at 35 m.',
      formula: 'c = (a + b) / 2',
      color: 'text-[#0071e3] bg-blue-50 border-blue-300',
    },
    {
      name: 'Fixed-Point Iteration',
      how: 'Rewrites the braking equation as t = g(t) and feeds each time guess back in until it settles.',
      formula: 't_new = (d_target + 0.5·a·t₀²) / v₀',
      color: 'text-purple-700 bg-purple-50 border-purple-300',
    },
    {
      name: 'Newton-Raphson Method',
      how: 'Uses the car’s current speed df(t) as a tangent slope to jump straight to the 35 m stopping time in 4 steps.',
      formula: 't_new = t₀ - f(t₀) / f′(t₀)',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-300',
    },
    {
      name: 'Secant Method',
      how: 'Connects two recent time guesses with a straight line — finding the 35 m stop in 4 steps without needing derivatives.',
      formula: 't₂ = t₁ - f(t₁)(t₁ - t₀) / (f(t₁) - f(t₀))',
      color: 'text-amber-700 bg-amber-50 border-amber-300',
    },
  ];

  const errHistory = [
    { name: 'Absolute Error (Ea)', who: 'Carl Friedrich Gauss & Adrien-Marie Legendre', when: 'Early 1800s' },
    { name: 'Relative Error (Er)', who: 'Carl Friedrich Gauss', when: '1809' },
    { name: 'Percentage Error (Ep)', who: 'Standardized in 19th-Century Lab Science', when: '1800s' },
  ];

  const errDetails = [
    {
      title: 'Absolute Error (Ea)',
      formula: 'Ea = |True - Approx|',
      example: 'Paper Marks Example: Total = 50 marks, you scored 47 → Ea = |50 - 47| = 3 marks.',
      targetNote: 'Target Example: Target = 100 m, Shot = 99 m → Ea = 1 m.',
      barPct: 25,
      color: 'bg-blue-500',
    },
    {
      title: 'Relative Error (Er)',
      formula: 'Er = Ea / |True|',
      example: 'Paper Marks Example: 3 marks out of 50 → Er = 3 / 50 = 0.06.',
      targetNote: '1 m off on 10 m target = 0.10 (big), vs 1 m off on 100 m = 0.01 (tiny).',
      barPct: 45,
      color: 'bg-amber-500',
    },
    {
      title: 'Percentage Error (Ep)',
      formula: 'Ep = Er × 100%',
      example: 'Paper Marks Example: 0.06 × 100% = 6% error.',
      targetNote: 'Turns Relative Error into a clear percentage anyone can judge instantly.',
      barPct: 60,
      color: 'bg-emerald-500',
    },
  ];

  const archeryFormulas = [
    { name: 'Absolute Error', formula: 'Ea = |True - Shot|' },
    { name: 'Relative Error', formula: 'Er = Ea / |True|' },
    { name: 'Percentage Error', formula: 'Ep = Er × 100%' },
  ];

  const fdHistory = [
    { name: 'Forward Difference', who: 'Isaac Newton & James Gregory', when: '1670s' },
    { name: 'Backward Difference', who: 'Leonhard Euler', when: '1755' },
    { name: 'Central Difference', who: 'Leonhard Euler & Joseph-Louis Lagrange', when: 'Mid–Late 1700s' },
  ];

  const diffModes = [
    {
      key: 'backward' as const,
      label: 'Backward Difference',
      formula: '(f(t) - f(t - h)) / h',
      desc: 'Looks one step behind (t - h). Underestimates speed when the rocket accelerates.',
      color: '#f59e0b',
      badge: 'bg-amber-500 text-white',
    },
    {
      key: 'central' as const,
      label: 'Central Difference',
      formula: '(f(t + h) - f(t - h)) / (2h)',
      desc: 'Balances both sides (t - h and t + h). Matches the exact rocket speed!',
      color: '#10b981',
      badge: 'bg-emerald-600 text-white',
    },
    {
      key: 'forward' as const,
      label: 'Forward Difference',
      formula: '(f(t + h) - f(t)) / h',
      desc: 'Looks one step ahead (t + h). Overestimates speed when the rocket accelerates.',
      color: '#0071e3',
      badge: 'bg-[#0071e3] text-white',
    },
  ];

  const rocketFormulas = [
    {
      name: 'Forward Difference',
      formula: 'fwd = (f(t + h) - f(t)) / h',
      explain: 'Uses current altitude f(t) and future altitude f(t + h) to estimate upward speed.',
    },
    {
      name: 'Backward Difference',
      formula: 'bwd = (f(t) - f(t - h)) / h',
      explain: 'Uses previous altitude f(t - h) and current altitude f(t) to estimate upward speed.',
    },
    {
      name: 'Central Difference',
      formula: 'cen = (f(t + h) - f(t - h)) / (2h)',
      explain: 'Averages across both sides around t, cancelling curvature error for exact velocity.',
    },
  ];

  const hasSpaceSteps = slide >= 1 && slide <= 11;
  const wrapWidth = isFullscreen ? 'max-w-7xl w-full' : 'max-w-6xl w-full';

  return (
    <div
      ref={stageRef}
      className={`relative flex flex-col justify-between bg-white border border-black/10 shadow-sm overflow-hidden transition-all ${
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen rounded-none p-8 sm:p-12'
          : 'rounded-3xl p-6 sm:p-8 min-h-[580px]'
      }`}
    >
      <AmbientStageGlyphs />

      {/* Top Progress + Full Page Button */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-4">
        <div className="flex-1 h-2 rounded-full bg-[#f5f5f7] overflow-hidden">
          <motion.div
            className="h-full bg-[#0071e3] rounded-full"
            animate={{ width: `${((slide + 1) / TOTAL_SLIDES) * 100}%` }}
            transition={{ duration: 0.35, ease: EASE }}
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-mono font-bold text-[#6e6e73]">
            {slide + 1} / {TOTAL_SLIDES}
          </span>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Full Page' : 'Full Page Presentation'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f5f5f7] hover:bg-black/10 text-xs sm:text-sm font-bold text-[#1d1d1f] transition cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullscreen ? 'Exit' : 'Full Page'}</span>
          </button>
        </div>
      </div>

      {/* Main Slide Stage */}
      <div className="relative z-10 flex-1 flex items-center justify-center py-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${slide}-${quizStarted}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="w-full"
          >
            {/* SLIDE 0: INTRO */}
            {slide === 0 && (
              <div className={`${wrapWidth} mx-auto text-center space-y-8`}>
                <div className="relative inline-flex items-center justify-center">
                  <motion.span
                    animate={{ scale: [1, 1.38, 1], opacity: [0.35, 0, 0.35] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="absolute h-28 w-28 sm:h-32 sm:w-32 rounded-3xl border-2 border-[#0071e3]"
                  />
                  <NCLearnerLogo className="w-24 h-24 sm:w-28 sm:h-28" />
                </div>

                <div className="space-y-3">
                  <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-[#1d1d1f]">
                    NC Learner
                  </h1>
                  <p className="text-xl sm:text-2xl font-medium text-[#424245]">
                    Watch Numerical Computations Move — Not Just Sit on Paper
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 pt-2">
                  <motion.div animate={{ x: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.6 }} className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-blue-50 border border-blue-200 text-[#0071e3] text-base sm:text-lg font-bold">
                    <Car className="w-5 h-5" /> Car Braking
                  </motion.div>
                  <motion.div animate={{ scale: [1, 1.07, 1] }} transition={{ repeat: Infinity, duration: 2.4 }} className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-base sm:text-lg font-bold">
                    <Crosshair className="w-5 h-5" /> Target Error
                  </motion.div>
                  <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.2 }} className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-base sm:text-lg font-bold">
                    <Rocket className="w-5 h-5" /> Rocket Speed
                  </motion.div>
                </div>

                <div className="pt-6 border-t border-black/10 flex flex-wrap justify-center gap-6 sm:gap-10 text-base sm:text-lg text-[#424245]">
                  <span><strong className="text-[#1d1d1f] font-extrabold">Hamza Rehman</strong> <span className="font-mono text-[#0071e3] font-semibold">(B24F1236CS181)</span></span>
                  <span><strong className="text-[#1d1d1f] font-extrabold">Syed Abbas Shah</strong> <span className="font-mono text-[#0071e3] font-semibold">(B24F2159CS207)</span></span>
                  <span>Instructor: <strong className="text-[#1d1d1f] font-extrabold">Ms. Zawish Noor</strong></span>
                </div>
              </div>
            )}

            {/* SLIDE 1: WHY NC LEARNER — SPOTLIGHT WITH SPACE */}
            {slide === 1 && (
              <div className={`${wrapWidth} mx-auto space-y-7 text-center`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f]">Why Build NC Learner?</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                  <motion.div
                    animate={{ opacity: spotlightIdx === 0 ? 1 : 0.28, scale: spotlightIdx === 0 ? 1.03 : 0.97 }}
                    transition={{ duration: 0.35 }}
                    onClick={() => setSpotlightIdx(0)}
                    className={`rounded-3xl p-7 sm:p-8 border-2 cursor-pointer transition-shadow ${
                      spotlightIdx === 0 ? 'bg-white border-[#1d1d1f] shadow-xl' : 'bg-[#f5f5f7] border-transparent'
                    }`}
                  >
                    <div className="text-sm font-extrabold uppercase tracking-wider text-[#6e6e73] mb-3">Traditional Way</div>
                    <p className="font-mono text-base sm:text-lg text-[#1d1d1f] leading-relaxed bg-[#f5f5f7] p-4 rounded-2xl">
                      Iter 1: c = 2.500, f(c) = 2.500<br />
                      Iter 2: c = 1.250, f(c) = -13.125<br />
                      Iter 3: c = 1.875, f(c) = -4.531
                    </p>
                    <p className="text-base sm:text-lg text-[#424245] mt-4">Students memorize numbers on paper without seeing why a method converges or fails.</p>
                  </motion.div>

                  <motion.div
                    animate={{ opacity: spotlightIdx === 1 ? 1 : 0.28, scale: spotlightIdx === 1 ? 1.03 : 0.97 }}
                    transition={{ duration: 0.35 }}
                    onClick={() => setSpotlightIdx(1)}
                    className={`rounded-3xl p-7 sm:p-8 border-2 cursor-pointer transition-shadow ${
                      spotlightIdx === 1 ? 'bg-blue-50/70 border-[#0071e3] shadow-xl' : 'bg-[#f5f5f7] border-transparent'
                    }`}
                  >
                    <div className="text-sm font-extrabold uppercase tracking-wider text-[#0071e3] mb-3">NC Learner Way</div>
                    <svg viewBox="0 0 300 72" className="w-full h-24 rounded-2xl bg-slate-900">
                      <line x1="15" y1="54" x2="285" y2="54" stroke="#475569" strokeWidth="2" strokeDasharray="8 6" />
                      <line x1="235" y1="18" x2="235" y2="56" stroke="#ef4444" strokeWidth="2" />
                      <motion.g
                        animate={spotlightIdx === 1 ? { x: [18, 200, 18] } : { x: 18 }}
                        transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
                      >
                        <rect x="0" y="34" width="38" height="14" rx="5" fill="#38bdf8" />
                        <circle cx="9" cy="50" r="4.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
                        <circle cx="29" cy="50" r="4.5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
                      </motion.g>
                    </svg>
                    <p className="text-base sm:text-lg text-[#1d1d1f] mt-4 font-semibold">Real-time car braking, archery shots, and rocket launches powered by your exact lab MATLAB equations.</p>
                  </motion.div>
                </div>
              </div>
            )}

            {/* SLIDE 2: HISTORY OF ROOT FINDING */}
            {slide === 2 && (
              <div className={`${wrapWidth} mx-auto space-y-8`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Root-Finding Methods: Discovery & Use</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {rootHistory.map((item, idx) => (
                    <motion.div
                      key={item.name}
                      onClick={() => setRootEra(idx)}
                      animate={{ opacity: rootEra === idx ? 1 : 0.4, scale: rootEra === idx ? 1.02 : 0.98 }}
                      className={`rounded-3xl p-6 sm:p-8 border-2 cursor-pointer transition-shadow ${
                        rootEra === idx ? 'bg-blue-50/70 border-[#0071e3] shadow-lg' : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className="text-sm font-mono font-bold text-[#0071e3]">{item.year}</div>
                      <div className="text-2xl sm:text-3xl font-extrabold text-[#1d1d1f] mt-1.5">{item.name}</div>
                      <div className="text-base sm:text-lg text-[#424245] mt-3">
                        Used in: <strong className="text-[#1d1d1f]">{item.usedIn}</strong>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 3: BISECTION & FIXED POINT + BOOK DEFINITIONS */}
            {slide === 3 && (
              <div className={`${wrapWidth} mx-auto space-y-7`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Bisection & Fixed-Point Iteration</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div className="rounded-3xl bg-[#f5f5f7] border border-black/5 p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xl sm:text-2xl font-extrabold text-[#1d1d1f]">Bisection: Squeeze [a, b]</span>
                      <span className="font-mono text-sm sm:text-base text-[#0071e3] font-bold">c = {curBis.c.toFixed(3)}s</span>
                    </div>
                    <div className="relative h-16 rounded-2xl bg-white border border-black/10 overflow-hidden">
                      <motion.div
                        animate={{ left: `${(curBis.a / 5) * 100}%`, width: `${((curBis.b - curBis.a) / 5) * 100}%` }}
                        transition={{ duration: 0.35 }}
                        className="absolute top-0 bottom-0 bg-blue-500/15 border-x-2 border-[#0071e3]"
                      />
                      <div style={{ left: `${(2.26 / 5) * 100}%` }} className="absolute top-0 bottom-0 w-1 bg-red-500" />
                      <motion.div
                        animate={{ left: `${(curBis.c / 5) * 100}%` }}
                        transition={{ duration: 0.35 }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#0071e3] shadow"
                      />
                    </div>
                    <div className="rounded-2xl bg-white p-4 border border-black/5 text-base text-[#424245]">
                      <strong className="text-[#1d1d1f]">Definition:</strong> Follows <em>divide and conquer</em> — we keep dividing the interval [a, b] in half until we trap the root.
                    </div>
                  </div>

                  <div className="rounded-3xl bg-[#f5f5f7] border border-black/5 p-6 sm:p-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xl sm:text-2xl font-extrabold text-[#1d1d1f]">Fixed Point: t = g(t)</span>
                      <span className="font-mono text-sm sm:text-base text-purple-700 font-bold">t = {curFp.toFixed(2)}s</span>
                    </div>
                    <div className="relative h-16 rounded-2xl bg-white border border-black/10 overflow-hidden">
                      <div style={{ left: `${(2.26 / 3) * 100}%` }} className="absolute top-0 bottom-0 w-1 bg-emerald-500" />
                      <motion.div
                        animate={{ left: `${(curFp / 3) * 100}%`, y: [0, -10, 0] }}
                        transition={{ duration: 0.35 }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-purple-600 shadow"
                      />
                    </div>
                    <div className="rounded-2xl bg-white p-4 border border-black/5 text-base text-[#424245]">
                      <strong className="text-[#1d1d1f]">Definition:</strong> Rewrites f(x) = 0 into x = g(x) and feeds each output back in until the guess settles on the root.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 4: NEWTON-RAPHSON & SECANT + DEFINITIONS & GENERAL FORMULAS */}
            {slide === 4 && (
              <div className={`${wrapWidth} mx-auto space-y-7`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Newton-Raphson & Secant Method</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div className="rounded-3xl bg-[#f5f5f7] border border-black/5 p-6 sm:p-8 space-y-4">
                    <div className="text-xl sm:text-2xl font-extrabold text-emerald-700">Newton-Raphson (Tangent Step)</div>
                    <div className="relative h-16 rounded-2xl bg-white border border-black/10 overflow-hidden">
                      <div style={{ left: '75%' }} className="absolute top-0 bottom-0 w-1 bg-red-500" />
                      <motion.div
                        animate={{ left: nsStep === 1 ? '25%' : nsStep === 2 ? '58%' : '75%' }}
                        transition={{ duration: 0.35 }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-emerald-600"
                      />
                    </div>
                    <p className="text-base text-[#424245] bg-white p-4 rounded-2xl border border-black/5">
                      <strong className="text-[#1d1d1f]">Definition:</strong> Starts from one guess and slides down the tangent slope f′(x) to reach the root rapidly.
                    </p>
                    <div className="font-mono text-sm sm:text-base font-extrabold text-center py-3 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200">
                      x₁ = x₀ - f(x₀) / f′(x₀)
                    </div>
                  </div>

                  <div className="rounded-3xl bg-[#f5f5f7] border border-black/5 p-6 sm:p-8 space-y-4">
                    <div className="text-xl sm:text-2xl font-extrabold text-amber-700">Secant Method (Two-Point Step)</div>
                    <div className="relative h-16 rounded-2xl bg-white border border-black/10 overflow-hidden">
                      <div style={{ left: '75%' }} className="absolute top-0 bottom-0 w-1 bg-red-500" />
                      <motion.div
                        animate={{ left: nsStep === 1 ? '20%' : nsStep === 2 ? '52%' : '75%' }}
                        transition={{ duration: 0.35 }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-amber-600"
                      />
                    </div>
                    <p className="text-base text-[#424245] bg-white p-4 rounded-2xl border border-black/5">
                      <strong className="text-[#1d1d1f]">Definition:</strong> Connects two guesses with a secant line to estimate the slope without needing a derivative.
                    </p>
                    <div className="font-mono text-sm sm:text-base font-extrabold text-center py-3 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200">
                      x₂ = x₁ - f(x₁)(x₁ - x₀) / (f(x₁) - f(x₀))
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 5: CAR BRAKING MODULE — REAL VISUAL + 4 METHODS & FORMULAS */}
            {slide === 5 && (
              <div className={`${wrapWidth} mx-auto space-y-5`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Car Braking Module</h2>

                <div className="rounded-3xl bg-[#f5f5f7] border border-black/10 p-4">
                  <svg viewBox="0 0 640 120" className="w-full h-36 sm:h-44 rounded-2xl bg-slate-900">
                    <rect x="0" y="84" width="640" height="36" fill="#1e293b" />
                    <line x1="15" y1="102" x2="625" y2="102" stroke="#94a3b8" strokeWidth="2" strokeDasharray="16 12" opacity="0.5" />
                    <rect x="110" y="18" width="290" height="66" fill="#0071e3" opacity="0.14" stroke="#38bdf8" strokeWidth="1.5" />
                    <line x1="395" y1="16" x2="395" y2="86" stroke="#ef4444" strokeWidth="2.5" />
                    <circle cx="395" cy="18" r="5" fill="#ef4444" />
                    <text x="395" y="12" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700">Target 35m</text>
                    <g transform="translate(295, 48)">
                      <rect x="0" y="14" width="84" height="20" rx="7" fill="#0284c7" />
                      <path d="M16,14 L28,0 L60,0 L72,14 Z" fill="#38bdf8" />
                      <circle cx="18" cy="34" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
                      <circle cx="66" cy="34" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
                    </g>
                  </svg>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  {carMethods.map((m, idx) => (
                    <button
                      key={m.name}
                      onClick={() => setCarMethodIdx(idx)}
                      className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer ${
                        carMethodIdx === idx ? 'bg-[#1d1d1f] text-white' : 'bg-[#f5f5f7] text-[#1d1d1f]'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>

                <motion.div
                  key={carMethodIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-3xl border-2 p-6 space-y-2.5 ${carMethods[carMethodIdx].color}`}
                >
                  <div className="font-extrabold text-xl sm:text-2xl">{carMethods[carMethodIdx].name}</div>
                  <p className="text-base sm:text-lg">{carMethods[carMethodIdx].how}</p>
                  <div className="font-mono text-sm sm:text-base font-extrabold bg-white/90 px-4 py-2.5 rounded-xl inline-block">
                    General Formula: {carMethods[carMethodIdx].formula}
                  </div>
                </motion.div>
              </div>
            )}

            {/* SLIDE 6: HISTORY OF ERROR ANALYSIS (WHO, WHAT, WHEN ONLY) */}
            {slide === 6 && (
              <div className={`${wrapWidth} mx-auto space-y-8`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Error Analysis: Discovery & Dates</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {errHistory.map((item, idx) => (
                    <motion.div
                      key={item.name}
                      onClick={() => setErrEra(idx)}
                      animate={{ opacity: errEra === idx ? 1 : 0.4, scale: errEra === idx ? 1.03 : 0.97 }}
                      className={`rounded-3xl p-7 sm:p-8 border-2 cursor-pointer ${
                        errEra === idx ? 'bg-blue-50/70 border-[#0071e3] shadow-lg' : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className="text-sm font-mono font-bold text-[#0071e3]">{item.when}</div>
                      <div className="text-2xl font-extrabold text-[#1d1d1f] mt-2">{item.name}</div>
                      <div className="text-base sm:text-lg text-[#424245] mt-3">Introduced by <strong className="text-[#1d1d1f]">{item.who}</strong></div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 7: ABSOLUTE, RELATIVE & PERCENTAGE ERROR */}
            {slide === 7 && (
              <div className={`${wrapWidth} mx-auto space-y-6 text-center`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f]">Absolute, Relative & Percentage Error</h2>
                <div className="flex justify-center gap-3">
                  {errDetails.map((e, idx) => (
                    <button
                      key={e.title}
                      onClick={() => setErrDetailIdx(idx)}
                      className={`px-5 py-2.5 rounded-full text-sm sm:text-base font-bold cursor-pointer ${
                        errDetailIdx === idx ? 'bg-[#0071e3] text-white' : 'bg-[#f5f5f7] text-[#1d1d1f]'
                      }`}
                    >
                      {e.title.split(' ')[0]} Error
                    </button>
                  ))}
                </div>

                <motion.div
                  key={errDetailIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-4xl mx-auto rounded-3xl bg-[#f5f5f7] border border-black/5 p-7 sm:p-9 space-y-4 text-left"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1d1d1f]">{errDetails[errDetailIdx].title}</h3>
                    <span className="font-mono text-base sm:text-lg font-extrabold px-4 py-2 rounded-2xl bg-white border border-black/10 text-[#0071e3]">
                      {errDetails[errDetailIdx].formula}
                    </span>
                  </div>
                  <p className="text-lg sm:text-xl text-[#1d1d1f] font-semibold">{errDetails[errDetailIdx].example}</p>
                  <p className="text-base text-[#6e6e73]">{errDetails[errDetailIdx].targetNote}</p>
                  <div className="w-72 h-3 rounded-full bg-white overflow-hidden border border-black/10">
                    <motion.div
                      animate={{ width: `${errDetails[errDetailIdx].barPct}%` }}
                      className={`h-full ${errDetails[errDetailIdx].color}`}
                    />
                  </div>
                </motion.div>
              </div>
            )}

            {/* SLIDE 8: ARCHERY TARGET MODULE */}
            {slide === 8 && (
              <div className={`${wrapWidth} mx-auto space-y-6`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Archery Target Module</h2>
                <div className="rounded-3xl bg-[#f5f5f7] border border-black/10 p-4">
                  <svg viewBox="0 0 640 120" className="w-full h-36 sm:h-44 rounded-2xl bg-gradient-to-b from-sky-50 to-emerald-50">
                    <rect x="0" y="96" width="640" height="24" fill="#86efac" />
                    <path d="M70,34 Q90,60 70,86" fill="none" stroke="#78350f" strokeWidth="4" />
                    <path d="M76,60 Q280,25 490,60" fill="none" stroke="#0071e3" strokeWidth="2" strokeDasharray="6 4" />
                    <circle cx="515" cy="60" r="24" fill="#ef4444" stroke="#fff" strokeWidth="3" />
                    <circle cx="515" cy="60" r="10" fill="#fef08a" />
                    <line x1="470" y1="60" x2="508" y2="60" stroke="#78350f" strokeWidth="3" />
                    <text x="515" y="108" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="700">Target = 100 m</text>
                  </svg>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {archeryFormulas.map((f, idx) => (
                    <motion.div
                      key={f.name}
                      onClick={() => setArcheryFormulaIdx(idx)}
                      animate={{ scale: archeryFormulaIdx === idx ? 1.03 : 0.98, opacity: archeryFormulaIdx === idx ? 1 : 0.5 }}
                      className={`rounded-3xl p-6 border-2 text-center cursor-pointer ${
                        archeryFormulaIdx === idx ? 'bg-emerald-50 border-emerald-500 shadow-lg' : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className="text-sm font-bold text-[#6e6e73]">{f.name}</div>
                      <div className="font-mono text-lg sm:text-xl font-extrabold text-[#1d1d1f] mt-2">{f.formula}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 9: HISTORY OF FINITE DIFFERENCES (WHO, WHAT, WHEN ONLY) */}
            {slide === 9 && (
              <div className={`${wrapWidth} mx-auto space-y-8`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Finite Differences: Discovery & Dates</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {fdHistory.map((item, idx) => (
                    <motion.div
                      key={item.name}
                      onClick={() => setFdEra(idx)}
                      animate={{ opacity: fdEra === idx ? 1 : 0.4, scale: fdEra === idx ? 1.03 : 0.97 }}
                      className={`rounded-3xl p-7 sm:p-8 border-2 cursor-pointer ${
                        fdEra === idx ? 'bg-amber-50 border-amber-500 shadow-lg' : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className="text-sm font-mono font-bold text-amber-700">{item.when}</div>
                      <div className="text-2xl font-extrabold text-[#1d1d1f] mt-2">{item.name}</div>
                      <div className="text-base sm:text-lg text-[#424245] mt-3">Introduced by <strong className="text-[#1d1d1f]">{item.who}</strong></div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 10: FORWARD, BACKWARD & CENTRAL DIFFERENCE */}
            {slide === 10 && (
              <div className={`${wrapWidth} mx-auto space-y-6`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-3xl sm:text-5xl font-extrabold text-[#1d1d1f]">Forward, Backward & Central Difference</h2>
                  <div className="flex gap-2">
                    {diffModes.map((m, idx) => (
                      <button
                        key={m.key}
                        onClick={() => setDiffModeIdx(idx)}
                        className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer ${
                          diffModeIdx === idx ? m.badge : 'bg-[#f5f5f7] text-[#1d1d1f]'
                        }`}
                      >
                        {m.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl bg-[#f5f5f7] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-7 items-center">
                  <svg viewBox="0 0 300 140" className="w-full h-48 rounded-2xl bg-white border border-black/10">
                    <path d="M 30 120 Q 150 105 265 20" fill="none" stroke="#334155" strokeWidth="2.5" />
                    <circle cx="85" cy="105" r="4.5" fill="#f59e0b" />
                    <circle cx="150" cy="82" r="5.5" fill="#10b981" />
                    <circle cx="215" cy="46" r="4.5" fill="#0071e3" />
                    <motion.line
                      animate={{
                        x1: diffModeIdx === 0 ? 85 : diffModeIdx === 1 ? 85 : 150,
                        y1: diffModeIdx === 0 ? 105 : diffModeIdx === 1 ? 110 : 82,
                        x2: diffModeIdx === 0 ? 150 : diffModeIdx === 1 ? 215 : 215,
                        y2: diffModeIdx === 0 ? 82 : diffModeIdx === 1 ? 54 : 46,
                      }}
                      transition={{ duration: 0.35 }}
                      stroke={diffModes[diffModeIdx].color}
                      strokeWidth="4"
                    />
                  </svg>
                  <div className="space-y-4">
                    <div className="font-mono text-base sm:text-lg font-extrabold px-4 py-3 rounded-2xl bg-white border border-black/10 text-[#1d1d1f]">
                      {diffModes[diffModeIdx].formula}
                    </div>
                    <p className="text-base sm:text-lg text-[#424245]">{diffModes[diffModeIdx].desc}</p>
                  </div>
                </div>
              </div>
            )}

            {/* SLIDE 11: ROCKET SPEED MODULE */}
            {slide === 11 && (
              <div className={`${wrapWidth} mx-auto space-y-6`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Rocket Speed Module</h2>
                <div className="rounded-3xl bg-[#f5f5f7] border border-black/10 p-4">
                  <svg viewBox="0 0 640 115" className="w-full h-32 sm:h-40 rounded-2xl bg-slate-950">
                    <text x="120" y="34" fill="#fbbf24" fontSize="12" fontWeight="700">Prev (t - h)</text>
                    <text x="295" y="34" fill="#34d399" fontSize="12" fontWeight="700">Exact (t)</text>
                    <text x="470" y="34" fill="#38bdf8" fontSize="12" fontWeight="700">Coming (t + h)</text>
                    <g transform="translate(300, 62)">
                      <polygon points="-16,8 0,2 0,14" fill="#f97316" />
                      <rect x="0" y="0" width="38" height="16" rx="6" fill="#f8fafc" />
                      <polygon points="38,0 52,8 38,16" fill="#ef4444" />
                    </g>
                  </svg>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {rocketFormulas.map((rf, idx) => (
                    <motion.div
                      key={rf.name}
                      onClick={() => setRocketFormulaIdx(idx)}
                      animate={{ scale: rocketFormulaIdx === idx ? 1.03 : 0.97, opacity: rocketFormulaIdx === idx ? 1 : 0.45 }}
                      className={`rounded-3xl p-6 border-2 cursor-pointer ${
                        rocketFormulaIdx === idx ? 'bg-blue-50/70 border-[#0071e3] shadow-lg' : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className="text-sm font-extrabold text-[#0071e3]">{rf.name}</div>
                      <div className="font-mono text-sm sm:text-base font-extrabold text-[#1d1d1f] mt-1.5">{rf.formula}</div>
                      <p className="text-sm sm:text-base text-[#424245] mt-2.5">{rf.explain}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 12: CONCLUSION + START QUIZ OR QUIZ FINALE */}
            {slide === 12 && !quizStarted && (
              <div className="max-w-4xl mx-auto text-center space-y-7 py-2">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0071e3]">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f]">Conclusion</h2>
                <p className="text-lg sm:text-2xl text-[#424245] leading-relaxed">
                  We built <strong>NC Learner</strong> because Numerical Computations should not stay trapped in static tables and equations.
                  Our goal was to turn root finding, error analysis, and finite differences into live physical stories — a braking car, an archer’s target, and a climbing rocket — so both students and instructors can <em>see</em> how every formula behaves.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setQuizStarted(true)}
                    className="inline-flex items-center gap-3 px-10 py-4 rounded-full bg-[#0071e3] text-white text-lg font-extrabold shadow-lg hover:bg-[#0077ed] hover:scale-[1.02] transition cursor-pointer"
                  >
                    <Play className="w-5 h-5" /> Start Quiz
                  </button>
                </div>
              </div>
            )}

            {slide === 12 && quizStarted && (
              <PresentationQuizFinale onExitQuiz={() => setQuizStarted(false)} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-10 flex items-center justify-between pt-4 border-t border-black/5">
        <button
          onClick={() => { setQuizStarted(false); setSlide((s) => Math.max(0, s - 1)); }}
          disabled={slide === 0}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#f5f5f7] text-sm font-bold text-[#1d1d1f] disabled:opacity-35 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        <div className="flex items-center gap-4">
          {hasSpaceSteps && (
            <button
              onClick={advanceWithinSlide}
              className="px-4 py-1.5 rounded-full bg-[#f5f5f7] hover:bg-black/10 text-xs sm:text-sm font-mono font-bold text-[#1d1d1f] cursor-pointer"
            >
              Space: Next Step
            </button>
          )}
          <div className="hidden sm:flex items-center gap-2">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => { setQuizStarted(false); setSlide(idx); }}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  slide === idx ? 'w-7 bg-[#0071e3]' : 'w-2.5 bg-black/15 hover:bg-black/30'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <button
          onClick={() => { setQuizStarted(false); setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1)); }}
          disabled={slide === TOTAL_SLIDES - 1}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0071e3] text-sm font-bold text-white disabled:opacity-35 cursor-pointer"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
