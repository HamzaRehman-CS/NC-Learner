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
} from 'lucide-react';
import { NCLearnerLogo } from '../components/LayoutShell';
import { PresentationQuizFinale } from './PresentationQuizFinale';

const TOTAL_SLIDES = 12;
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

interface CarIterFrame {
  dist: number;
  distA?: number;
  distB?: number;
}

// Exact physics d(t) = 20t - 2t^2 (target = 35 m at t = 2.26 s)
const CAR_METHOD_FRAMES: CarIterFrame[][] = [
  // 0: Bisection (bracket [a, b] in distance space so walls align with car!)
  [
    { dist: 0, distA: 0, distB: 50 },
    { dist: 37.5, distA: 0, distB: 50 },
    { dist: 21.9, distA: 0, distB: 37.5 },
    { dist: 30.5, distA: 21.9, distB: 37.5 },
    { dist: 34.2, distA: 30.5, distB: 37.5 },
    { dist: 35.0, distA: 34.2, distB: 35.8 },
  ],
  // 1: Fixed Point
  [
    { dist: 18.0 },
    { dist: 30.1 },
    { dist: 33.1 },
    { dist: 34.4 },
    { dist: 35.0 },
  ],
  // 2: Newton-Raphson
  [
    { dist: 18.0 },
    { dist: 32.7 },
    { dist: 34.9 },
    { dist: 35.0 },
  ],
  // 3: Secant
  [
    { dist: 18.0 },
    { dist: 34.4 },
    { dist: 35.0 },
  ],
];

export const PresentationView: React.FC = () => {
  const [slide, setSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const [spotlightIdx, setSpotlightIdx] = useState(0); // Slide 1
  const [rootEra, setRootEra] = useState(0); // Slide 2
  const [whyCarIdx, setWhyCarIdx] = useState(0); // Slide 3
  const [carMethodIdx, setCarMethodIdx] = useState(0); // Slide 4
  const [carIterIdx, setCarIterIdx] = useState(0); // Slide 4 Space steps car iterations
  const [errEra, setErrEra] = useState(0); // Slide 5
  const [whyErrIdx, setWhyErrIdx] = useState(0); // Slide 6
  const [errDetailIdx, setErrDetailIdx] = useState(0); // Slide 7
  const [fdEra, setFdEra] = useState(0); // Slide 8
  const [whyFdIdx, setWhyFdIdx] = useState(0); // Slide 9
  const [diffModeIdx, setDiffModeIdx] = useState(0); // Slide 10

  const advanceWithinSlide = useCallback(() => {
    if (quizStarted) return;
    if (slide === 1) setSpotlightIdx((v) => (v === 0 ? 1 : 0));
    else if (slide === 2) setRootEra((v) => (v + 1) % 4);
    else if (slide === 3) setWhyCarIdx((v) => (v + 1) % 3);
    else if (slide === 4) {
      const frames = CAR_METHOD_FRAMES[carMethodIdx];
      setCarIterIdx((v) => (v + 1) % frames.length);
    } else if (slide === 5) setErrEra((v) => (v + 1) % 3);
    else if (slide === 6) setWhyErrIdx((v) => (v + 1) % 3);
    else if (slide === 7) setErrDetailIdx((v) => (v + 1) % 3);
    else if (slide === 8) setFdEra((v) => (v + 1) % 3);
    else if (slide === 9) setWhyFdIdx((v) => (v + 1) % 3);
    else if (slide === 10) setDiffModeIdx((v) => (v + 1) % 3);
  }, [slide, quizStarted, carMethodIdx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        setQuizStarted(false);
        setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setQuizStarted(false);
        setSlide((s) => Math.max(0, s - 1));
      } else if (slide === 4 && e.key === 'ArrowDown') {
        e.preventDefault();
        setCarMethodIdx((m) => (m + 1) % 4);
        setCarIterIdx(0);
      } else if (slide === 4 && e.key === 'ArrowUp') {
        e.preventDefault();
        setCarMethodIdx((m) => (m + 3) % 4);
        setCarIterIdx(0);
      } else if (e.code === 'Space') {
        e.preventDefault();
        advanceWithinSlide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advanceWithinSlide, slide]);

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

  const rootHistory = [
    { year: '1817 · Bernard Bolzano', name: 'Bisection Method', usedIn: 'Car Braking Module' },
    { year: '1669 / 1690 · Newton & Raphson', name: 'Newton-Raphson Method', usedIn: 'Car Braking Module' },
    { year: '1700s · Early Numerical Analysts', name: 'Secant Method', usedIn: 'Car Braking Module' },
    { year: '1922 · Stefan Banach', name: 'Fixed-Point Iteration', usedIn: 'Car Braking Module' },
  ];

  const carMethods = [
    {
      name: 'Bisection Method',
      how: 'We take two values — one before the target and one after it — and use a divide-and-conquer strategy to keep cutting the range in half until we reach the exact point.',
      formula: 'c = (a + b) / 2',
      color: 'text-[#0071e3] bg-blue-50 border-blue-300',
      carColor: '#0284c7',
    },
    {
      name: 'Fixed-Point Iteration',
      how: 'We rewrite the equation into a simple update rule, start with one guess, and keep feeding each new answer back in until the value settles on the target.',
      formula: 't_new = g(t₀)',
      color: 'text-purple-700 bg-purple-50 border-purple-300',
      carColor: '#7c3aed',
    },
    {
      name: 'Newton-Raphson Method',
      how: 'We start with one guess and follow the slope (tangent line) at that point to jump straight toward the target in just a few steps.',
      formula: 't_new = t₀ - f(t₀) / df(t₀)',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-300',
      carColor: '#10b981',
    },
    {
      name: 'Secant Method',
      how: 'We start with two guesses and draw a straight line through them to step toward the target — getting fast results without needing calculus.',
      formula: 't₂ = t₁ - f(t₁)(t₁ - t₀) / (f(t₁) - f(t₀))',
      color: 'text-amber-700 bg-amber-50 border-amber-300',
      carColor: '#f59e0b',
    },
  ];

  const errHistory = [
    { name: 'Absolute Error (Ea)', who: 'Carl Friedrich Gauss & Adrien-Marie Legendre', when: 'Early 1800s' },
    { name: 'Relative Error (Er)', who: 'Carl Friedrich Gauss', when: '1809' },
    { name: 'Percentage Error (Ep)', who: 'Standardized in 19th-Century Lab Science', when: '1800s' },
  ];

  const errCards = [
    {
      title: 'Absolute Error (Ea)',
      formula: 'Ea = |True − Exp|',
      given: 'True = 100 m   ·   Shot = 87 m',
      calc: 'Ea = |100 − 87| = 13 m',
      badge: 'border-blue-500 bg-blue-50/80',
      tagColor: 'text-[#0071e3]',
    },
    {
      title: 'Relative Error (Er)',
      formula: 'Er = Ea / |True|',
      given: 'Ea = 13 m   ·   True = 100 m',
      calc: 'Er = 13 / 100 = 0.13',
      badge: 'border-amber-500 bg-amber-50/80',
      tagColor: 'text-amber-700',
    },
    {
      title: 'Percentage Error (Ep)',
      formula: 'Ep = Er × 100%',
      given: 'Er = 0.13',
      calc: 'Ep = 0.13 × 100% = 13%',
      badge: 'border-emerald-500 bg-emerald-50/80',
      tagColor: 'text-emerald-700',
    },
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
      formula: 'bwd = (f(t) - f(t - h)) / h',
      desc: 'Looks one step back (past height → now) to guess how fast the rocket just went.',
      color: '#f59e0b',
      cardActive: 'border-amber-500 bg-amber-50/80',
      textColor: 'text-amber-700',
    },
    {
      key: 'central' as const,
      label: 'Central Difference',
      formula: 'cen = (f(t + h) - f(t - h)) / (2h)',
      desc: 'Looks one step back AND one step ahead to get the exact speed in the middle!',
      color: '#10b981',
      cardActive: 'border-emerald-500 bg-emerald-50/80',
      textColor: 'text-emerald-700',
    },
    {
      key: 'forward' as const,
      label: 'Forward Difference',
      formula: 'fwd = (f(t + h) - f(t)) / h',
      desc: 'Looks one step ahead (now → next height) to guess how fast the rocket is going.',
      color: '#0071e3',
      cardActive: 'border-[#0071e3] bg-blue-50/80',
      textColor: 'text-[#0071e3]',
    },
  ];

  const wrapWidth = isFullscreen ? 'max-w-7xl w-full' : 'max-w-6xl w-full';
  const activeFrames = CAR_METHOD_FRAMES[carMethodIdx];
  const currentCarFrame = activeFrames[Math.min(carIterIdx, activeFrames.length - 1)];
  // Unified distance coordinate system: 0m -> x=40, 50m -> x=590 (Target 35m -> x=425)
  const distToX = (d: number) => 40 + (d / 50) * 550;
  const carBumperX = distToX(currentCarFrame.dist);
  const bracketX1 = currentCarFrame.distA !== undefined ? distToX(currentCarFrame.distA) : 40;
  const bracketX2 = currentCarFrame.distB !== undefined ? distToX(currentCarFrame.distB) : 590;

  // Per-module distinct color themes
  const theme =
    slide >= 2 && slide <= 4
      ? {
          label: 'Module 1 · Root Finding',
          stage: 'bg-gradient-to-br from-white via-blue-50/55 to-sky-50/70 border-blue-200',
          bar: 'bg-[#0071e3]',
          pill: 'bg-blue-100 text-[#0071e3] border-blue-200',
          nextBtn: 'bg-[#0071e3] hover:bg-[#0066cc]',
        }
      : slide >= 5 && slide <= 7
      ? {
          label: 'Module 2 · Error Analysis',
          stage: 'bg-gradient-to-br from-white via-emerald-50/55 to-teal-50/70 border-emerald-200',
          bar: 'bg-emerald-600',
          pill: 'bg-emerald-100 text-emerald-700 border-emerald-200',
          nextBtn: 'bg-emerald-600 hover:bg-emerald-700',
        }
      : slide >= 8 && slide <= 10
      ? {
          label: 'Module 3 · Finite Differences',
          stage: 'bg-gradient-to-br from-white via-amber-50/55 to-orange-50/70 border-amber-200',
          bar: 'bg-amber-500',
          pill: 'bg-amber-100 text-amber-800 border-amber-200',
          nextBtn: 'bg-amber-500 hover:bg-amber-600',
        }
      : {
          label: '',
          stage: 'bg-white border-black/10',
          bar: 'bg-[#0071e3]',
          pill: '',
          nextBtn: 'bg-[#0071e3] hover:bg-[#0066cc]',
        };

  return (
    <div
      ref={stageRef}
      className={`relative flex flex-col justify-between border shadow-sm overflow-hidden transition-colors duration-300 ${theme.stage} ${
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen rounded-none p-8 sm:p-12'
          : 'rounded-3xl p-6 sm:p-8 min-h-[580px]'
      }`}
    >
      <AmbientStageGlyphs />

      {/* Top Module Tag + Progress + Full Page Button */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-4">
        {theme.label && (
          <span className={`shrink-0 px-3.5 py-1 rounded-full border text-xs sm:text-sm font-extrabold ${theme.pill}`}>
            {theme.label}
          </span>
        )}
        <div className="flex-1 h-2 rounded-full bg-black/5 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${theme.bar}`}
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
                    Don’t just read it on paper — see how it works in real life.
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

            {/* SLIDE 3: WHY USE ROOT FINDING IN CAR BRAKING? */}
            {slide === 3 && (
              <div className={`${wrapWidth} mx-auto space-y-8`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">
                  Why Use Root Finding in Car Braking?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      title: '1. Stop Before the Obstacle',
                      text: 'We need the exact time when the car reaches the target distance so it stops safely instead of crashing.',
                      active: 'bg-blue-50/80 border-[#0071e3]',
                      accent: 'text-[#0071e3]',
                    },
                    {
                      title: '2. Test Safely Without Crashing',
                      text: 'Numerical rules let engineers simulate different speeds and brake forces on a computer before building a real car.',
                      active: 'bg-emerald-50/80 border-emerald-500',
                      accent: 'text-emerald-700',
                    },
                    {
                      title: '3. Compare Slow vs. Fast Methods',
                      text: 'Some rules (like Bisection) are slow but guaranteed, while others (like Newton-Raphson) find the stop in 4 steps.',
                      active: 'bg-amber-50/80 border-amber-500',
                      accent: 'text-amber-700',
                    },
                  ].map((card, idx) => (
                    <motion.div
                      key={card.title}
                      onClick={() => setWhyCarIdx(idx)}
                      animate={{ opacity: whyCarIdx === idx ? 1 : 0.4, scale: whyCarIdx === idx ? 1.03 : 0.97 }}
                      className={`rounded-3xl p-7 border-2 cursor-pointer space-y-3 ${
                        whyCarIdx === idx ? `${card.active} shadow-lg` : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className={`text-xl sm:text-2xl font-extrabold ${card.accent}`}>{card.title}</div>
                      <p className="text-base sm:text-lg text-[#424245]">{card.text}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 4: CAR BRAKING MODULE (UP/DOWN SWITCHES METHOD, SPACE STEPS CAR) */}
            {slide === 4 && (
              <div className={`${wrapWidth} mx-auto space-y-5`}>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">Car Braking Module</h2>

                {/* Method Selector Tabs */}
                <div className="flex flex-wrap justify-center gap-2.5">
                  {carMethods.map((m, idx) => (
                    <button
                      key={m.name}
                      onClick={() => { setCarMethodIdx(idx); setCarIterIdx(0); }}
                      className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer ${
                        carMethodIdx === idx ? 'bg-[#1d1d1f] text-white' : 'bg-[#f5f5f7] text-[#1d1d1f]'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>

                {/* Interactive Car Road (Space moves car step-by-step!) */}
                <div
                  onClick={advanceWithinSlide}
                  className="relative rounded-3xl bg-[#f5f5f7] border border-black/10 p-4 cursor-pointer"
                >
                  <svg viewBox="0 0 640 124" className="w-full h-36 sm:h-44 rounded-2xl bg-slate-900">
                    {/* Asphalt Road */}
                    <rect x="0" y="86" width="640" height="38" fill="#1e293b" />
                    <line x1="15" y1="105" x2="625" y2="105" stroke="#94a3b8" strokeWidth="2" strokeDasharray="16 12" opacity="0.5" />

                    {/* Bisection [a, b] bracket in exact SVG distance coordinates */}
                    {carMethodIdx === 0 && currentCarFrame.distA !== undefined && (
                      <motion.g>
                        <motion.rect
                          animate={{ x: bracketX1, width: Math.max(4, bracketX2 - bracketX1) }}
                          transition={{ duration: 0.45, ease: EASE }}
                          y="14"
                          height="72"
                          fill="#38bdf8"
                          fillOpacity="0.16"
                        />
                        <motion.line
                          animate={{ x1: bracketX1, x2: bracketX1 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          y1="14"
                          y2="86"
                          stroke="#38bdf8"
                          strokeWidth="2.5"
                        />
                        <motion.line
                          animate={{ x1: bracketX2, x2: bracketX2 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          y1="14"
                          y2="86"
                          stroke="#38bdf8"
                          strokeWidth="2.5"
                        />
                      </motion.g>
                    )}

                    {/* Target 35m line at x=425 */}
                    <line x1="425" y1="18" x2="425" y2="88" stroke="#ef4444" strokeWidth="2.5" />
                    <circle cx="425" cy="18" r="5" fill="#ef4444" />
                    <text x="425" y="12" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700">Target 35m</text>

                    {/* Car: front bumper (x=84 in group) aligns with carBumperX */}
                    <motion.g
                      animate={{ x: carBumperX - 84, y: 50 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      <rect x="0" y="14" width="84" height="20" rx="7" fill={carMethods[carMethodIdx].carColor} />
                      <path d="M16,14 L28,0 L60,0 L72,14 Z" fill="#e0f2fe" opacity="0.88" />
                      <rect x="78" y="17" width="6" height="5" rx="1.5" fill="#fef08a" />
                      <circle cx="18" cy="34" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
                      <circle cx="66" cy="34" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
                    </motion.g>
                  </svg>
                </div>

                {/* Simple Definition + Formula */}
                <motion.div
                  key={carMethodIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-3xl border-2 p-6 space-y-3 ${carMethods[carMethodIdx].color}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="font-extrabold text-xl sm:text-2xl">{carMethods[carMethodIdx].name}</div>
                    <div className="font-mono text-sm sm:text-base font-extrabold bg-white/90 px-4 py-2 rounded-xl">
                      {carMethods[carMethodIdx].formula}
                    </div>
                  </div>
                  <p className="text-base sm:text-lg">{carMethods[carMethodIdx].how}</p>
                </motion.div>
              </div>
            )}

            {/* SLIDE 5: HISTORY OF ERROR ANALYSIS */}
            {slide === 5 && (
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

            {/* SLIDE 6: WHY USE ERROR ANALYSIS IN ARCHERY? */}
            {slide === 6 && (
              <div className={`${wrapWidth} mx-auto space-y-8`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">
                  Why Use Error Analysis in Archery?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      title: '1. Measure Exact Distance Missed',
                      text: 'Absolute Error tells us in plain meters how far our arrow landed from the target center.',
                      active: 'bg-orange-50/80 border-orange-500',
                      accent: 'text-orange-700',
                    },
                    {
                      title: '2. Judge If a Miss Is Big or Small',
                      text: 'Missing by 5 m on a 10 m target is huge, but missing by 5 m on a 100 m target is small — Relative Error shows that.',
                      active: 'bg-blue-50/80 border-[#0071e3]',
                      accent: 'text-[#0071e3]',
                    },
                    {
                      title: '3. Give an Easy Accuracy Score',
                      text: 'Percentage Error converts the miss into a clear percentage so anyone can tell how accurate the shot was.',
                      active: 'bg-emerald-50/80 border-emerald-500',
                      accent: 'text-emerald-700',
                    },
                  ].map((card, idx) => (
                    <motion.div
                      key={card.title}
                      onClick={() => setWhyErrIdx(idx)}
                      animate={{ opacity: whyErrIdx === idx ? 1 : 0.4, scale: whyErrIdx === idx ? 1.03 : 0.97 }}
                      className={`rounded-3xl p-7 border-2 cursor-pointer space-y-3 ${
                        whyErrIdx === idx ? `${card.active} shadow-lg` : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className={`text-xl sm:text-2xl font-extrabold ${card.accent}`}>{card.title}</div>
                      <p className="text-base sm:text-lg text-[#424245]">{card.text}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 7: MERGED ERROR ANALYSIS + ARCHERY TARGET MODULE */}
            {slide === 7 && (
              <div className={`${wrapWidth} mx-auto space-y-5`}>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">
                  Error Analysis & Archery Target Module
                </h2>

                {/* Clean Archery Target Visual (Arrow stuck in outer ring of target board, off-center at 87m) */}
                <div className="rounded-3xl bg-[#f5f5f7] border border-black/10 p-3.5">
                  <svg viewBox="0 0 640 120" className="w-full h-36 sm:h-40 rounded-2xl bg-gradient-to-b from-sky-50 to-emerald-50">
                    <rect x="0" y="96" width="640" height="24" fill="#86efac" />
                    {/* Bow on left */}
                    <path d="M62,32 Q84,60 62,88" fill="none" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
                    <line x1="62" y1="32" x2="62" y2="88" stroke="#64748b" strokeWidth="1.5" />
                    {/* Dotted trajectory into outer target ring */}
                    <path d="M68,60 Q285,16 508,65" fill="none" stroke="#0071e3" strokeWidth="2" strokeDasharray="6 4" />

                    {/* Wooden Target Stand */}
                    <line x1="530" y1="78" x2="516" y2="100" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
                    <line x1="530" y1="78" x2="544" y2="100" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />

                    {/* Multi-ring Archery Target at 100m */}
                    <circle cx="530" cy="54" r="30" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
                    <circle cx="530" cy="54" r="22" fill="#0284c7" />
                    <circle cx="530" cy="54" r="14" fill="#ef4444" />
                    <circle cx="530" cy="54" r="6.5" fill="#facc15" />

                    {/* Arrow stuck in outer ring (508, 65) — visibly off the yellow bullseye */}
                    <line x1="466" y1="65" x2="504" y2="65" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
                    <polygon points="504,61 513,65 504,69" fill="#1e293b" />
                    <polygon points="462,61 470,65 462,69" fill="#ef4444" />
                    <circle cx="513" cy="65" r="3" fill="#dc2626" />

                    {/* Labels */}
                    <text x="456" y="112" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">Shot = 87 m</text>
                    <text x="546" y="112" textAnchor="middle" fill="#b91c1c" fontSize="11" fontWeight="800">Bullseye = 100 m</text>
                  </svg>
                </div>

                {/* 3 Clean Error Cards (Space highlights each) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {errCards.map((c, idx) => (
                    <motion.div
                      key={c.title}
                      onClick={() => setErrDetailIdx(idx)}
                      animate={{
                        scale: errDetailIdx === idx ? 1.03 : 0.98,
                        opacity: errDetailIdx === idx ? 1 : 0.5,
                      }}
                      className={`rounded-3xl p-5 sm:p-6 border-2 cursor-pointer space-y-3 ${
                        errDetailIdx === idx ? `${c.badge} shadow-lg` : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className={`text-lg sm:text-xl font-extrabold ${c.tagColor}`}>{c.title}</div>
                      <div className="font-mono text-sm sm:text-base font-bold bg-white px-3.5 py-2 rounded-xl border border-black/10 text-[#1d1d1f] text-center whitespace-nowrap">
                        {c.formula}
                      </div>
                      <div className="space-y-1 pt-0.5 text-center">
                        <div className="text-xs sm:text-sm font-medium text-[#6e6e73]">{c.given}</div>
                        <div className="font-mono text-sm sm:text-base font-extrabold text-[#1d1d1f]">{c.calc}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 8: HISTORY OF FINITE DIFFERENCES */}
            {slide === 8 && (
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

            {/* SLIDE 9: WHY USE FINITE DIFFERENCES IN ROCKET LAUNCH? */}
            {slide === 9 && (
              <div className={`${wrapWidth} mx-auto space-y-8`}>
                <h2 className="text-4xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">
                  Why Use Finite Differences in Rocket Launch?
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      title: '1. We Only Get Snapshots',
                      text: 'A rocket does not tell us its speed every second — it only sends quick height photos as it flies up.',
                      active: 'bg-amber-50/80 border-amber-500',
                      accent: 'text-amber-700',
                    },
                    {
                      title: '2. Two Photos Tell the Speed',
                      text: 'By checking how much higher the rocket went between two photos, we can easily find how fast it is flying.',
                      active: 'bg-blue-50/80 border-[#0071e3]',
                      accent: 'text-[#0071e3]',
                    },
                    {
                      title: '3. Both Sides Is Best',
                      text: 'Checking one photo behind and one photo ahead gives the fairest, most accurate speed in the middle!',
                      active: 'bg-emerald-50/80 border-emerald-500',
                      accent: 'text-emerald-700',
                    },
                  ].map((card, idx) => (
                    <motion.div
                      key={card.title}
                      onClick={() => setWhyFdIdx(idx)}
                      animate={{ opacity: whyFdIdx === idx ? 1 : 0.4, scale: whyFdIdx === idx ? 1.03 : 0.97 }}
                      className={`rounded-3xl p-7 border-2 cursor-pointer space-y-3 ${
                        whyFdIdx === idx ? `${card.active} shadow-lg` : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className={`text-xl sm:text-2xl font-extrabold ${card.accent}`}>{card.title}</div>
                      <p className="text-base sm:text-lg text-[#424245]">{card.text}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 10: MERGED FINITE DIFFERENCES + ROCKET SPEED MODULE */}
            {slide === 10 && (
              <div className={`${wrapWidth} mx-auto space-y-5`}>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-[#1d1d1f] text-center">
                  Finite Differences & Rocket Speed Module
                </h2>

                {/* Top Visual: Rocket Launch + Live Slope Seesaw */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-3xl bg-slate-950 border border-slate-800 p-4 flex items-center justify-center">
                    <svg viewBox="0 0 320 110" className="w-full h-32">
                      <text x="55" y="26" fill="#fbbf24" fontSize="11" fontWeight="700">Prev (t - h)</text>
                      <text x="150" y="26" fill="#34d399" fontSize="11" fontWeight="700">Exact (t)</text>
                      <text x="235" y="26" fill="#38bdf8" fontSize="11" fontWeight="700">Coming (t + h)</text>
                      <g transform="translate(145, 56)">
                        <polygon points="-16,8 0,2 0,14" fill="#f97316" />
                        <rect x="0" y="0" width="38" height="16" rx="6" fill="#f8fafc" />
                        <polygon points="38,0 52,8 38,16" fill="#ef4444" />
                      </g>
                    </svg>
                  </div>

                  <div className="rounded-3xl bg-[#f5f5f7] border border-black/10 p-3 flex items-center justify-center">
                    <svg viewBox="0 0 300 120" className="w-full h-32 rounded-2xl bg-white">
                      <path d="M 30 105 Q 150 90 265 18" fill="none" stroke="#334155" strokeWidth="2.5" />
                      <circle cx="85" cy="92" r="4.5" fill="#f59e0b" />
                      <circle cx="150" cy="70" r="5.5" fill="#10b981" />
                      <circle cx="215" cy="38" r="4.5" fill="#0071e3" />
                      <motion.line
                        animate={{
                          x1: diffModeIdx === 0 ? 85 : diffModeIdx === 1 ? 85 : 150,
                          y1: diffModeIdx === 0 ? 92 : diffModeIdx === 1 ? 96 : 70,
                          x2: diffModeIdx === 0 ? 150 : diffModeIdx === 1 ? 215 : 215,
                          y2: diffModeIdx === 0 ? 70 : diffModeIdx === 1 ? 44 : 38,
                        }}
                        transition={{ duration: 0.35 }}
                        stroke={diffModes[diffModeIdx].color}
                        strokeWidth="4"
                      />
                    </svg>
                  </div>
                </div>

                {/* Simple f, t, h Reference Legend */}
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-black/10 text-xs sm:text-sm font-semibold text-[#1d1d1f]">
                    <span className="font-mono font-extrabold text-[#0071e3]">f</span>
                    <span>= Rocket Height (how high it is)</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-black/10 text-xs sm:text-sm font-semibold text-[#1d1d1f]">
                    <span className="font-mono font-extrabold text-emerald-700">t</span>
                    <span>= Time Right Now</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-black/10 text-xs sm:text-sm font-semibold text-[#1d1d1f]">
                    <span className="font-mono font-extrabold text-amber-700">h</span>
                    <span>= Small Time Step (seconds back/ahead)</span>
                  </div>
                </div>

                {/* 3 Formula Cards (Space cycles Backward -> Central -> Forward) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {diffModes.map((m, idx) => (
                    <motion.div
                      key={m.key}
                      onClick={() => setDiffModeIdx(idx)}
                      animate={{
                        scale: diffModeIdx === idx ? 1.03 : 0.98,
                        opacity: diffModeIdx === idx ? 1 : 0.5,
                      }}
                      className={`rounded-3xl p-5 border-2 cursor-pointer space-y-2 ${
                        diffModeIdx === idx ? `${m.cardActive} shadow-lg` : 'bg-[#f5f5f7] border-transparent'
                      }`}
                    >
                      <div className={`text-lg font-extrabold ${m.textColor}`}>{m.label}</div>
                      <div className="font-mono text-xs sm:text-sm font-bold bg-white px-3 py-2 rounded-xl border border-black/10 text-[#1d1d1f]">
                        {m.formula}
                      </div>
                      <p className="text-sm text-[#424245]">{m.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* SLIDE 11: CONCLUSION + START QUIZ OR QUIZ FINALE */}
            {slide === 11 && !quizStarted && (
              <div className="max-w-4xl mx-auto text-center space-y-7 py-2">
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

            {slide === 11 && quizStarted && (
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

        <div className="hidden sm:flex items-center gap-2">
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => { setQuizStarted(false); setSlide(idx); }}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                slide === idx ? `w-7 ${theme.bar}` : 'w-2.5 bg-black/15 hover:bg-black/30'
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>

        <button
          onClick={() => { setQuizStarted(false); setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1)); }}
          disabled={slide === TOTAL_SLIDES - 1}
          className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold text-white disabled:opacity-35 cursor-pointer transition-colors ${theme.nextBtn}`}
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
