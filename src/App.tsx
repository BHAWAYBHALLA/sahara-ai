import { useState } from 'react';
import { HeartHandshake, ArrowRight, Volume2 } from 'lucide-react';
import { type AssistiveDevice, type LangCode, UI_COPY } from './data/catalog';
import { AccessibilityBar } from './components/AccessibilityBar';
import { GuidedSolution, type NeedCategory } from './components/GuidedSolution';
import { AiAssistiveSuite } from './components/AiAssistiveSuite';
import { DevicesStore } from './components/DevicesStore';

export function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [fontScale, setFontScale] = useState<number>(1.05);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  const [selectedNeed, setSelectedNeed] = useState<NeedCategory>('speech');
  const [activeToolTab, setActiveToolTab] = useState<'speech' | 'captions' | 'mobility'>('speech');
  const [externalDevice, setExternalDevice] = useState<AssistiveDevice | null>(null);

  const copy = UI_COPY[lang];

  const readPageAloud = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${copy.heroTitle}. ${copy.heroSubtitle}. Step 1: Tap what feels hard today. Step 2: See your free tool and helpful device. Step 3: Try the free tool right here.`
    );
    utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-SA' : 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div
      dir={copy.dir}
      style={{ fontSize: `${fontScale}rem` }}
      className={`min-h-dvh bg-[#FAF9F6] text-slate-900 ${
        highContrast ? 'high-contrast-mode' : ''
      } ${reduceMotion ? 'reduce-motion' : ''}`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-teal-700 focus:px-5 focus:py-3 focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Clean Senior-Friendly Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Sahara AI
            </span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-bold text-slate-700"
          >
            <a href="#start" className="hover:text-teal-700 transition">
              1. Pick Your Need
            </a>
            <a href="#ai-tools" className="hover:text-teal-700 transition">
              2. Free Help Tools
            </a>
            <a href="#store" className="hover:text-teal-700 transition">
              3. Helpful Devices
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

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-24 space-y-16 sm:space-y-20">
        {/* Warm, Clear Hero */}
        <section className="pt-10 sm:pt-16 text-center max-w-3xl mx-auto space-y-6">
          <p className="inline-block rounded-full bg-teal-50 border border-teal-200 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-800">
            {copy.heroBadge}
          </p>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.18]">
            {copy.heroTitle}
          </h1>

          <p className="text-base sm:text-xl text-slate-700 leading-relaxed">
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#start"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-teal-700 px-7 py-3.5 text-base font-bold text-white shadow-md hover:bg-teal-800 transition"
            >
              <span>Start Here (Step 1)</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={readPageAloud}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-6 py-3.5 text-base font-bold text-slate-900 hover:border-teal-700 transition"
            >
              <Volume2 className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <span>Listen to Guide</span>
            </button>
          </div>
        </section>

        {/* Step 1 & Step 2 */}
        <section id="start" className="scroll-mt-24">
          <GuidedSolution
            selectedNeed={selectedNeed}
            onSelectNeed={setSelectedNeed}
            onOpenTool={(tab) => setActiveToolTab(tab)}
            onRequestDevice={(device) => setExternalDevice(device)}
          />
        </section>

        {/* Step 3: Free Help Tools */}
        <section id="ai-tools" className="scroll-mt-24 space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white">
              3
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Try Your Free Help Tool Here
              </h2>
              <p className="text-sm text-slate-600">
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

        {/* Helpful Devices Store */}
        <section id="store" className="scroll-mt-24 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{copy.storeTitle}</h2>
            <p className="text-sm text-slate-600">{copy.storeSubtitle}</p>
          </div>

          <DevicesStore
            externalDevice={externalDevice}
            onClearExternalDevice={() => setExternalDevice(null)}
          />
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs sm:text-sm text-slate-600">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">© {new Date().getFullYear()} Sahara AI (saharaai.com)</span>
          <span>
            Built for seniors &amp; accessibility • Supportive tools only, not medical diagnosis
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
