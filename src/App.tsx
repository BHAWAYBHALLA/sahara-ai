import { useState } from 'react';
import { HeartHandshake, Volume2 } from 'lucide-react';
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
      `${copy.heroTitle}. Tap Write Now, Speak Now, or Both to open the camera, or tap any quick button to speak.`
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

      {/* Minimalist Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-[#FAF9F6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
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
            <a href="#ai-tools" className="hover:text-teal-700 transition">
              Speak &amp; Camera
            </a>
            <a href="#start" className="hover:text-teal-700 transition">
              Find Help
            </a>
            <a href="#store" className="hover:text-teal-700 transition">
              Devices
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

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 space-y-14">
        {/* Compact Top Banner + Essential Tools FIRST (Above the Fold) */}
        <section id="ai-tools" className="scroll-mt-20 pt-6 sm:pt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Sahara AI — Speak, Read &amp; Communicate Easily
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Tap any situation button, or tap <strong>Write Now / Speak Now / Both</strong> to open the camera.
              </p>
            </div>
            <button
              type="button"
              onClick={readPageAloud}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-900 hover:border-teal-700 transition"
            >
              <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>Listen to Guide</span>
            </button>
          </div>

          <AiAssistiveSuite
            lang={lang}
            activeTab={activeToolTab}
            setActiveTab={setActiveToolTab}
          />
        </section>

        {/* Guided Need Matcher */}
        <section id="start" className="scroll-mt-20 pt-2">
          <GuidedSolution
            selectedNeed={selectedNeed}
            onSelectNeed={setSelectedNeed}
            onOpenTool={(tab) => setActiveToolTab(tab)}
            onRequestDevice={(device) => setExternalDevice(device)}
          />
        </section>

        {/* Helpful Devices Store */}
        <section id="store" className="scroll-mt-20 space-y-5">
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
