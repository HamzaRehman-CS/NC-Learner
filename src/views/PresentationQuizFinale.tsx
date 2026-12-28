import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, RotateCcw, Send, Trophy, XCircle } from 'lucide-react';

type QuizKind = 'mcq' | 'blank';
type SceneKind = 'car' | 'archery' | 'rocket';

interface QuizQuestion {
  id: number;
  scene: SceneKind;
  kind: QuizKind;
  topic: string;
  question: string;
  formula: string;
  given: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  hint: string;
  explanation: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    scene: 'car',
    kind: 'mcq',
    topic: 'Bisection Method',
    question: 'If [a, b] = [1, 4] and f(1) < 0, f(2.5) > 0, what is the NEXT interval after Step 1?',
    formula: 'c = (a + b) / 2',
    given: 'a = 1 s,  b = 4 s,  c = 2.5 s',
    options: ['[2.5, 4]', '[1, 2.5]', '[1, 3]', '[2, 4]'],
    correctAnswer: '[1, 2.5]',
    hint: 'Since f(1) and f(2.5) have opposite signs, the root is in the left half.',
    explanation: 'f(1) < 0 and f(2.5) > 0, so the sign change is on [1, 2.5]. Picking the wrong half misses the brake point!',
  },
  {
    id: 2,
    scene: 'car',
    kind: 'blank',
    topic: 'Newton-Raphson Step',
    question: 'Using t₀ = 2 s, f(2) = -3, and f′(2) = 12, find the next Newton-Raphson guess t₁.',
    formula: "t₁ = t₀ - f(t₀) / f'(t₀)",
    given: 't₀ = 2,  f(2) = -3,  f′(2) = 12',
    correctAnswer: '2.25',
    acceptedAnswers: ['2.25', '2.25s', '2.25 s'],
    hint: '2 - (-3 / 12) = 2 + 0.25',
    explanation: 't₁ = 2 - (-3)/12 = 2.25 s — stopping the car safely right before the wall!',
  },
  {
    id: 3,
    scene: 'archery',
    kind: 'blank',
    topic: 'Relative Error',
    question: 'True target is 80 m and the arrow hits 76 m. Find the Relative Error Er (as a decimal).',
    formula: 'Er = |True - Shot| / |True|',
    given: 'True = 80 m,  Shot = 76 m',
    correctAnswer: '0.05',
    acceptedAnswers: ['0.05', '.05', '0.050'],
    hint: 'Ea = |80 - 76| = 4, then divide 4 by 80.',
    explanation: 'Ea = 4 m, so Er = 4 / 80 = 0.05 (5% error). Clean apple shot!',
  },
  {
    id: 4,
    scene: 'archery',
    kind: 'mcq',
    topic: 'Percentage Error',
    question: 'A student measures 48 marks instead of 50 marks. What is the Percentage Error Ep?',
    formula: 'Ep = (|True - Approx| / |True|) × 100%',
    given: 'True = 50,  Approx = 48',
    options: ['2%', '4%', '5%', '8%'],
    correctAnswer: '4%',
    hint: 'Ea = 2, Er = 2 / 50 = 0.04',
    explanation: 'Er = 2 / 50 = 0.04, so Ep = 0.04 × 100% = 4%.',
  },
  {
    id: 5,
    scene: 'rocket',
    kind: 'blank',
    topic: 'Forward Difference',
    question: 'For rocket altitude f(t) = 5t² at t = 2 s with h = 1 s, find Forward Difference speed (in m/s).',
    formula: "f'(t) ≈ (f(t + h) - f(t)) / h",
    given: 'f(2) = 20 m,  f(3) = 45 m,  h = 1 s',
    correctAnswer: '25',
    acceptedAnswers: ['25', '25m/s', '25 m/s', '25.0'],
    hint: '(45 - 20) / 1',
    explanation: '(f(3) - f(2)) / 1 = (45 - 20) / 1 = 25 m/s. Rocket reaches orbit cleanly!',
  },
];

/* Realistic Car + Brick Wall + Explosion Scene */
const CarWallScene: React.FC<{ outcome: 'idle' | 'correct' | 'wrong' }> = ({ outcome }) => {
  const carX = outcome === 'idle' ? 45 : outcome === 'correct' ? 372 : 445;

  return (
    <svg viewBox="0 0 640 155" className="w-full h-44 sm:h-48 rounded-2xl bg-gradient-to-b from-slate-900 via-slate-800 to-slate-700 border border-slate-700/60 overflow-hidden shadow-inner">
      <defs>
        <linearGradient id="quizCarBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <radialGradient id="quizBlast" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f97316" />
          <stop offset="85%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="80" cy="24" r="1.2" fill="#cbd5e1" opacity="0.6" />
      <circle cx="210" cy="18" r="1.5" fill="#cbd5e1" opacity="0.5" />
      <circle cx="340" cy="30" r="1.1" fill="#cbd5e1" opacity="0.7" />
      <circle cx="510" cy="22" r="1.4" fill="#cbd5e1" opacity="0.5" />

      <rect x="0" y="112" width="640" height="43" fill="#1e293b" />
      <line x1="0" y1="114" x2="640" y2="114" stroke="#475569" strokeWidth="2" />
      <line x1="15" y1="134" x2="625" y2="134" stroke="#94a3b8" strokeWidth="2" strokeDasharray="18 14" opacity="0.6" />

      {outcome === 'correct' && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ duration: 0.4 }}>
          <line x1="180" y1="121" x2="380" y2="121" stroke="#0f172a" strokeWidth="3.5" />
          <line x1="180" y1="127" x2="380" y2="127" stroke="#0f172a" strokeWidth="3.5" />
        </motion.g>
      )}

      <motion.g
        animate={outcome === 'wrong' ? { x: [0, 8, -4, 5], rotate: [0, 6, -3, 8] } : { x: 0, rotate: 0 }}
        transition={{ duration: 0.4, delay: outcome === 'wrong' ? 0.55 : 0 }}
        style={{ transformOrigin: '520px 112px' }}
      >
        <rect x="505" y="36" width="34" height="78" rx="3" fill="#991b1b" stroke="#450a0a" strokeWidth="1.5" />
        <line x1="505" y1="54" x2="539" y2="54" stroke="#fca5a5" strokeWidth="1" opacity="0.45" />
        <line x1="505" y1="72" x2="539" y2="72" stroke="#fca5a5" strokeWidth="1" opacity="0.45" />
        <line x1="505" y1="90" x2="539" y2="90" stroke="#fca5a5" strokeWidth="1" opacity="0.45" />
        <text x="522" y="28" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">WALL</text>
      </motion.g>

      <motion.g
        initial={{ x: 45 }}
        animate={{
          x: carX,
          rotate: outcome === 'wrong' ? [0, 0, -6, 4] : outcome === 'correct' ? [0, 2, 0] : 0,
        }}
        transition={{ duration: outcome === 'wrong' ? 0.6 : 0.85, ease: outcome === 'wrong' ? 'easeIn' : [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: '60px 104px' }}
      >
        <polygon points="118,89 190,76 190,109 118,99" fill="#fef08a" opacity="0.16" />
        <ellipse cx="62" cy="115" rx="54" ry="5" fill="#020617" opacity="0.7" />
        <path d="M8,98 L12,80 L34,64 L82,64 L106,80 L120,88 L120,104 L8,104 Z" fill="url(#quizCarBody)" stroke="#bae6fd" strokeWidth="0.8" />
        <path d="M36,67 L78,67 L96,80 L24,80 Z" fill="#0f172a" opacity="0.85" />
        <rect x="7" y="86" width="6" height="8" rx="2" fill={outcome === 'correct' ? '#ff2d55' : '#ef4444'} />
        {outcome === 'correct' && <circle cx="8" cy="90" r="10" fill="#ff2d55" opacity="0.35" />}
        <rect x="114" y="88" width="6" height="6" rx="2" fill="#fef08a" />
        <circle cx="30" cy="105" r="12" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.5" />
        <circle cx="30" cy="105" r="5" fill="#cbd5e1" />
        <circle cx="96" cy="105" r="12" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.5" />
        <circle cx="96" cy="105" r="5" fill="#cbd5e1" />
      </motion.g>

      <AnimatePresence>
        {outcome === 'wrong' && (
          <motion.g
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: [0, 1, 1, 0.85], scale: [0.2, 1.35, 1.15, 1.25] }}
            transition={{ duration: 0.7, delay: 0.52 }}
            style={{ transformOrigin: '515px 80px' }}
          >
            <circle cx="515" cy="80" r="52" fill="url(#quizBlast)" />
            <circle cx="515" cy="80" r="64" fill="none" stroke="#fb923c" strokeWidth="3" opacity="0.6" />
            <polygon points="515,18 527,56 566,46 538,78 568,106 524,98 510,132 498,94 460,102 488,74 466,40 502,56" fill="#facc15" opacity="0.88" />
            <text x="515" y="84" textAnchor="middle" fill="#7f1d1d" fontSize="13" fontWeight="900">BOOM!</text>
          </motion.g>
        )}
      </AnimatePresence>

      {outcome === 'correct' && (
        <motion.g initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <rect x="240" y="16" width="150" height="28" rx="14" fill="#10b981" />
          <text x="315" y="34" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">SAFE STOP!</text>
        </motion.g>
      )}
    </svg>
  );
};

/* Person + Apple Archery Scene */
const ArcheryAppleScene: React.FC<{ outcome: 'idle' | 'correct' | 'wrong' }> = ({ outcome }) => {
  return (
    <svg viewBox="0 0 640 155" className="w-full h-44 sm:h-48 rounded-2xl bg-gradient-to-b from-sky-50 via-emerald-50 to-emerald-100 border border-emerald-200 overflow-hidden shadow-inner">
      <rect x="0" y="128" width="640" height="27" fill="#86efac" />
      <line x1="0" y1="128" x2="640" y2="128" stroke="#22c55e" strokeWidth="2" />

      <g transform="translate(56, 74)">
        <path d="M0,-36 Q24,0 0,36" fill="none" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="0" y1="-36" x2={outcome === 'idle' ? -8 : 0} y2="0" stroke="#475569" strokeWidth="1.5" />
        <line x1="0" y1="36" x2={outcome === 'idle' ? -8 : 0} y2="0" stroke="#475569" strokeWidth="1.5" />
      </g>

      <g transform="translate(510, 42)">
        <line x1="-6" y1="54" x2="-10" y2="86" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        <line x1="6" y1="54" x2="10" y2="86" stroke="#1e293b" strokeWidth="6" strokeLinecap="round" />
        <rect x="-13" y="20" width="26" height="38" rx="8" fill="#2563eb" />
        <line x1="-13" y1="26" x2="-22" y2="50" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
        <line x1="13" y1="26" x2="22" y2="50" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
        <circle cx="0" cy="6" r="14" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
        {outcome === 'wrong' ? (
          <>
            <text x="-7" y="7" fontSize="8" fontWeight="bold" fill="#7f1d1d">X</text>
            <text x="3" y="7" fontSize="8" fontWeight="bold" fill="#7f1d1d">X</text>
          </>
        ) : (
          <>
            <circle cx="-5" cy="4" r="1.8" fill="#1e293b" />
            <circle cx="5" cy="4" r="1.8" fill="#1e293b" />
          </>
        )}
      </g>

      <motion.g
        initial={{ x: 510, y: 25, rotate: 0 }}
        animate={
          outcome === 'correct'
            ? { x: [510, 545, 575], y: [25, 14, 120], rotate: [0, 90, 220] }
            : { x: 510, y: 25, rotate: 0 }
        }
        transition={{ duration: 0.65, delay: outcome === 'correct' ? 0.42 : 0 }}
      >
        <circle cx="0" cy="0" r="9.5" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
        <path d="M0,-9 L2,-14" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="4" cy="-12" rx="4" ry="2" fill="#16a34a" />
      </motion.g>

      <motion.g
        initial={{ x: 56, y: 74 }}
        animate={
          outcome === 'idle'
            ? { x: 56, y: 74 }
            : outcome === 'correct'
              ? { x: [56, 280, 504], y: [74, 18, 25] }
              : { x: [56, 280, 496], y: [74, 38, 72] }
        }
        transition={{ duration: 0.48, ease: 'easeOut' }}
      >
        <line x1="-22" y1="0" x2="18" y2="0" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        <polygon points="18,-4.5 28,0 18,4.5" fill="#475569" />
        <polygon points="-22,-4 -14,0 -22,4" fill="#ef4444" />
      </motion.g>

      <AnimatePresence>
        {outcome === 'wrong' && (
          <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.45, duration: 0.25 }}
            style={{ transformOrigin: '502px 72px' }}
          >
            <circle cx="502" cy="72" r="10" fill="#dc2626" opacity="0.85" />
            <circle cx="490" cy="82" r="4" fill="#b91c1c" />
            <circle cx="514" cy="86" r="3.5" fill="#dc2626" />
            <circle cx="486" cy="64" r="3" fill="#ef4444" />
            <rect x="340" y="16" width="145" height="26" rx="13" fill="#dc2626" />
            <text x="412" y="33" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">OUCH! MISSED APPLE</text>
          </motion.g>
        )}
      </AnimatePresence>

      {outcome === 'correct' && (
        <motion.g initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <rect x="235" y="16" width="165" height="26" rx="13" fill="#16a34a" />
          <text x="317" y="33" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">PERFECT APPLE SHOT!</text>
        </motion.g>
      )}
    </svg>
  );
};

/* Rocket Launchpad & Mid-Air Blast Scene */
const RocketLaunchScene: React.FC<{ outcome: 'idle' | 'correct' | 'wrong' }> = ({ outcome }) => {
  return (
    <svg viewBox="0 0 640 155" className="w-full h-44 sm:h-48 rounded-2xl bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 border border-indigo-900/60 overflow-hidden shadow-inner">
      <defs>
        <radialGradient id="rocketBlast" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="95" cy="24" r="1.4" fill="#fff" opacity="0.7" />
      <circle cx="210" cy="36" r="1.1" fill="#fff" opacity="0.5" />
      <circle cx="430" cy="20" r="1.5" fill="#fff" opacity="0.8" />
      <circle cx="560" cy="40" r="1.2" fill="#fff" opacity="0.6" />

      <rect x="120" y="130" width="90" height="10" rx="3" fill="#475569" />
      <rect x="112" y="80" width="8" height="52" fill="#64748b" />

      <circle cx="530" cy="34" r="16" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
      <text x="530" y="60" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontWeight="700">ORBIT TARGET</text>

      <motion.g
        initial={{ x: 165, y: 112, rotate: 45 }}
        animate={
          outcome === 'idle'
            ? { x: 165, y: 112, rotate: 45 }
            : outcome === 'correct'
              ? { x: [165, 340, 526], y: [112, 70, 36], rotate: [45, 58, 66] }
              : { x: [165, 290, 355, 390], y: [112, 58, 70, 140], rotate: [45, 55, 130, 175], opacity: [1, 1, 1, 0.35] }
        }
        transition={{ duration: outcome === 'wrong' ? 1.15 : 0.9, ease: 'easeInOut' }}
      >
        {outcome !== 'idle' && <polygon points="-8,14 0,34 8,14" fill="#f97316" />}
        <polygon points="-10,6 -16,16 -6,14" fill="#ef4444" />
        <polygon points="10,6 16,16 6,14" fill="#ef4444" />
        <rect x="-8" y="-14" width="16" height="28" rx="6" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
        <polygon points="-8,-14 0,-28 8,-14" fill="#ef4444" />
        <circle cx="0" cy="-2" r="4" fill="#38bdf8" />
      </motion.g>

      <AnimatePresence>
        {outcome === 'wrong' && (
          <motion.g
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: [0, 1, 0.9, 0], scale: [0.2, 1.4, 1.8, 2.0] }}
            transition={{ duration: 0.75, delay: 0.45 }}
            style={{ transformOrigin: '320px 60px' }}
          >
            <circle cx="320" cy="60" r="42" fill="url(#rocketBlast)" />
            <text x="320" y="64" textAnchor="middle" fill="#fef08a" fontSize="12" fontWeight="900">MID-AIR BLAST!</text>
          </motion.g>
        )}
      </AnimatePresence>

      {outcome === 'correct' && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }}>
          <rect x="230" y="16" width="160" height="26" rx="13" fill="#10b981" />
          <text x="310" y="33" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">ORBIT REACHED!</text>
        </motion.g>
      )}
    </svg>
  );
};

export const PresentationQuizFinale: React.FC<{ onExitQuiz?: () => void }> = ({ onExitQuiz }) => {
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [blankInput, setBlankInput] = useState('');
  const [outcome, setOutcome] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = QUESTIONS[qIndex];

  const checkAnswer = (raw: string) => {
    if (outcome !== 'idle') return;
    const clean = raw.trim().toLowerCase();
    const isCorrect = q.acceptedAnswers
      ? q.acceptedAnswers.some((a) => a.toLowerCase() === clean)
      : clean === q.correctAnswer.toLowerCase();

    setOutcome(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (qIndex < QUESTIONS.length - 1) {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
      setBlankInput('');
      setOutcome('idle');
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setQIndex(0);
    setSelectedOption(null);
    setBlankInput('');
    setOutcome('idle');
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-3xl mx-auto text-center space-y-5 py-4"
      >
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-sm">
          <Trophy className="w-8 h-8" />
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1d1d1f]">Audience Challenge Complete!</h2>
        <p className="text-5xl font-extrabold text-[#0071e3] font-mono">
          {score} / {QUESTIONS.length}
        </p>
        <p className="text-base text-[#424245] max-w-xl mx-auto">
          {score >= 4
            ? 'Outstanding! The car stopped safely, the apple was hit cleanly, and the rocket reached orbit.'
            : 'Great effort! Notice how even a small numerical error changes the physical outcome.'}
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0071e3] text-white text-sm font-bold hover:bg-[#0077ed] transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>
          {onExitQuiz && (
            <button
              onClick={onExitQuiz}
              className="px-6 py-3 rounded-full bg-[#f5f5f7] text-[#1d1d1f] text-sm font-bold hover:bg-black/10 transition cursor-pointer"
            >
              Back to Conclusion
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#6e6e73]">
        <span>Question {qIndex + 1} of {QUESTIONS.length} · {q.topic} ({q.kind === 'mcq' ? 'Multiple Choice' : 'Fill in the Blank'})</span>
        <span className="px-3 py-1 rounded-full bg-slate-100 text-[#1d1d1f] font-mono">Score: {score}</span>
      </div>

      {/* Live Physics Reaction Scene */}
      {q.scene === 'car' && <CarWallScene outcome={outcome} />}
      {q.scene === 'archery' && <ArcheryAppleScene outcome={outcome} />}
      {q.scene === 'rocket' && <RocketLaunchScene outcome={outcome} />}

      {/* Question + Formula + Clear Projector-Size Controls */}
      <div className="rounded-2xl bg-[#f5f5f7] border border-black/10 p-5 space-y-3.5">
        <div className="space-y-2">
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#1d1d1f] leading-snug">{q.question}</h3>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-mono">
            <span className="px-3 py-1 rounded-lg bg-white border border-black/10 text-[#0071e3] font-bold">{q.formula}</span>
            <span className="px-3 py-1 rounded-lg bg-white border border-black/10 text-[#1d1d1f] font-semibold">{q.given}</span>
          </div>
        </div>

        {q.kind === 'mcq' && q.options ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {q.options.map((opt) => {
              const isChosen = selectedOption === opt;
              const isCorrectOpt = opt === q.correctAnswer;
              let btnClass = 'bg-white border-2 border-black/15 text-[#1d1d1f] hover:border-[#0071e3] hover:bg-blue-50/40';
              if (outcome !== 'idle') {
                if (isCorrectOpt) btnClass = 'bg-emerald-100 border-2 border-emerald-600 text-emerald-900';
                else if (isChosen) btnClass = 'bg-rose-100 border-2 border-rose-600 text-rose-900';
              }
              return (
                <button
                  key={opt}
                  disabled={outcome !== 'idle'}
                  onClick={() => {
                    setSelectedOption(opt);
                    checkAnswer(opt);
                  }}
                  className={`px-4 py-3 rounded-xl text-base sm:text-lg font-extrabold font-mono transition cursor-pointer ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (blankInput.trim()) checkAnswer(blankInput);
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              value={blankInput}
              disabled={outcome !== 'idle'}
              onChange={(e) => setBlankInput(e.target.value)}
              placeholder={`Enter answer (${q.hint})`}
              className="flex-1 px-4 py-3 rounded-xl bg-white border-2 border-black/15 text-base sm:text-lg font-bold font-mono text-[#1d1d1f] focus:outline-none focus:border-[#0071e3]"
            />
            <button
              type="submit"
              disabled={outcome !== 'idle' || !blankInput.trim()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0071e3] text-white text-base font-bold disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" /> Submit
            </button>
          </form>
        )}

        {outcome !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${
              outcome === 'correct' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {outcome === 'correct' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
              <span>
                <strong>{outcome === 'correct' ? 'Correct! ' : `Wrong (Answer: ${q.correctAnswer}). `}</strong>
                {q.explanation}
              </span>
            </div>
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-[#1d1d1f] text-white font-bold shrink-0 cursor-pointer"
            >
              {qIndex < QUESTIONS.length - 1 ? 'Next Question' : 'Finish'}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
