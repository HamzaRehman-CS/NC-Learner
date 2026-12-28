import React from 'react';
import { Car, Code2, Presentation, Rocket, Target } from 'lucide-react';
import { useBrakeSafe, type BrakeTab } from '../context/NumLabContext';

export type { BrakeTab };

const TABS: { id: BrakeTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'stopping', label: 'Root Finding', icon: Car },
  { id: 'speed', label: 'Error Target', icon: Target },
  { id: 'suspension', label: 'Rocket Speed', icon: Rocket },
  { id: 'matlab', label: 'MATLAB Codes', icon: Code2 },
  { id: 'presentation', label: 'Presentation', icon: Presentation },
];

export const NCLearnerLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" className={`${className} shrink-0 drop-shadow-sm`} aria-label="NC Learner Logo">
    <defs>
      <linearGradient id="ncBgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
      <linearGradient id="ncCurveGrad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#34D399" />
      </linearGradient>
    </defs>
    {/* Designer squircle frame */}
    <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#ncBgGrad)" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1.2" />
    {/* Subtle coordinate axes */}
    <line x1="9" y1="26" x2="39" y2="26" stroke="#94A3B8" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
    <line x1="23" y1="9" x2="23" y2="39" stroke="#94A3B8" strokeOpacity="0.25" strokeWidth="1.2" />
    {/* Numerical curve crossing zero (N-like wave) */}
    <path
      d="M 10 35 C 14 14, 20 14, 24 26 C 28 38, 34 36, 38 13"
      fill="none"
      stroke="url(#ncCurveGrad)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Glowing root intersection dot */}
    <circle cx="24" cy="26" r="5" fill="#10B981" fillOpacity="0.28" />
    <circle cx="24" cy="26" r="2.8" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.2" />
    {/* Tangent / C-arc accent */}
    <circle cx="38" cy="13" r="2.2" fill="#38BDF8" />
  </svg>
);

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeTab, setActiveTab } = useBrakeSafe();

  return (
    <div className="min-h-screen text-[#1D1D1F] flex flex-col">
      {/* Clean Apple Frosted Top Bar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/85 border-b border-black/5">
        <div className="max-w-7xl mx-auto px-4 h-13 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <NCLearnerLogo />
            <div className="text-sm font-semibold tracking-tight text-[#1D1D1F]">NC Learner</div>
          </div>

          <nav className="hidden md:flex items-center bg-[#EFEFF2] p-0.5 rounded-full">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                    active
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#0071E3]' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="w-8 hidden sm:block" />
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden px-4 pb-2 flex gap-1.5 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                  active ? 'bg-[#0071E3] text-white' : 'bg-[#EFEFF2] text-[#6E6E73]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-3">{children}</main>
    </div>
  );
};
