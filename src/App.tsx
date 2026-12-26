import { useState } from 'react';
import { HeartHandshake, ArrowRight } from 'lucide-react';
import { type AssistiveDevice, type LangCode, UI_COPY } from './data/catalog';
import { AccessibilityBar } from './components/AccessibilityBar';
import { GuidedSolution, type NeedCategory } from './components/GuidedSolution';
import { AiAssistiveSuite } from './components/AiAssistiveSuite';
import { DevicesStore } from './components/DevicesStore';

export function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [fontScale, setFontScale] = useState<number>(1);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  const [selectedNeed, setSelectedNeed] = useState<NeedCategory>('speech');
  const [activeToolTab, setActiveToolTab] = useState<'speech' | 'captions' | 'mobility'>('speech');
  const [externalDevice, setExternalDevice] = useState<AssistiveDevice | null>(null);

  const copy = UI_COPY[lang];

  return (
    <div
      dir={copy.dir}
      style={{ fontSize: `${fontScale}rem` }}
      className={`min-h-dvh bg-slate-950 text-slate-100 ${
        highContrast ? 'high-contrast-mode' : ''
      } ${reduceMotion ? 'reduce-motion' : ''}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-teal-400 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950"
      >
        Skip to main content
      </a>

      {/* Minimalist Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-900/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400 text-slate-950">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              Sahara AI
            </span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a href="#start" className="hover:text-teal-300 transition">
              1. Find Solution
            </a>
            <a href="#ai-tools" className="hover:text-teal-300 transition">
              2. Free AI Tools
            </a>
            <a href="#store" className="hover:text-teal-300 transition">
              3. Devices
            </a>
          </nav>

          <AccessibilityBar
            lang={lang}
            setLang={setLang}
            fontScale={fontScale}
            setFontScale={setFontScale}
            highContrast={highContrast}
            setHighContrast={setHighContrast}
            reduceMotion={reduceMotion}
            setReduceMotion={setReduceMotion}
          />
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-24 space-y-20">
        {/* Clean Minimalist Hero */}
        <section className="pt-14 sm:pt-20 text-center max-w-3xl mx-auto space-y-6">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {copy.heroBadge}
          </p>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
            {copy.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#start"
              className="inline-flex items-center gap-2 rounded-2xl bg-teal-400 px-7 py-3.5 text-sm sm:text-base font-bold text-slate-950 hover:bg-teal-300 transition"
            >
              <span>Find My Solution</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#ai-tools"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 px-6 py-3.5 text-sm sm:text-base font-semibold text-slate-200 hover:border-slate-700 transition"
            >
              <span>{copy.ctaTools}</span>
            </a>
          </div>
        </section>

        {/* Step 1 & Step 2: Systematic Guided Flow */}
        <section id="start" className="scroll-mt-24">
          <GuidedSolution
            selectedNeed={selectedNeed}
            onSelectNeed={setSelectedNeed}
            onOpenTool={(tab) => setActiveToolTab(tab)}
            onRequestDevice={(device) => setExternalDevice(device)}
          />
        </section>

        {/* Step 3: Free AI Tool Workspace */}
        <section id="ai-tools" className="scroll-mt-24 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-400 text-xs font-extrabold text-slate-950">
              3
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">Try Your Free Help Tool Here</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                No login needed. Tap any big button to speak, read live words, or play an SOS alarm.
              </p>
            </div>
          </div>

          <AiAssistiveSuite
            lang={lang}
            activeTab={activeToolTab}
            setActiveTab={setActiveToolTab}
          />
        </section>

        {/* Clean Devices Store */}
        <section id="store" className="scroll-mt-24 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white">{copy.storeTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-400">{copy.storeSubtitle}</p>
          </div>

          <DevicesStore
            externalDevice={externalDevice}
            onClearExternalDevice={() => setExternalDevice(null)}
          />
        </section>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© {new Date().getFullYear()} Sahara AI (saharaai.com)</span>
          <span>
            Assistive tools &amp; hardware for daily independence • Not a substitute for medical diagnosis
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
