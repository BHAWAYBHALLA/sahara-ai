import { useState } from 'react';
import {
  HeartHandshake,
  Volume2,
  Stethoscope,
  Ear,
  AlertTriangle,
  ShoppingBag,
  MessageSquareText,
} from 'lucide-react';
import { type AssistiveDevice, type LangCode, UI_COPY } from './data/catalog';
import { AccessibilityBar } from './components/AccessibilityBar';
import { MedicalPreloader } from './components/MedicalPreloader';
import { GuidedSolution, type NeedCategory } from './components/GuidedSolution';
import { AiAssistiveSuite } from './components/AiAssistiveSuite';
import { DevicesStore } from './components/DevicesStore';
import { MedicalCareHub } from './components/MedicalCareHub';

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
      `Welcome to Sahara AI Medical and Assistive Care Portal. Here you get: 1. Silent Mouth and Hand-Sign Speech. 2. Live Hearing Captions. 3. Hospital Auto-Scan and Emergency SOS. 4. Medical Assistive Devices.`
    );
    utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-SA' : 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  const jumpToTool = (tab: 'speech' | 'captions' | 'mobility') => {
    setActiveToolTab(tab);
    window.setTimeout(() => {
      document.getElementById('tool-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div
      dir={copy.dir}
      style={{ fontSize: `${fontScale}rem` }}
      className={`min-h-dvh bg-[#F8FAFC] text-slate-900 ${
        highContrast ? 'high-contrast-mode' : ''
      } ${reduceMotion ? 'reduce-motion' : ''}`}
    >
      {!reduceMotion && <MedicalPreloader />}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-teal-700 focus:px-5 focus:py-3 focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Clinical Hospital-Style Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 block leading-none">
                Sahara AI
              </span>
              <span className="text-[11px] font-bold text-teal-700">
                Medical &amp; Patient Care Portal
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-700"
          >
            <a href="#ai-tools" className="hover:text-teal-700 transition">
              Patient Communicator
            </a>
            <a href="#start" className="hover:text-teal-700 transition">
              Care Finder
            </a>
            <a href="#store" className="hover:text-teal-700 transition">
              Medical Devices
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToTool('mobility')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700 transition"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Emergency SOS / 108</span>
              <span className="sm:hidden">SOS</span>
            </button>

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
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 space-y-12">
        {/* Clinical Overview Strip: Clearly shows what is available */}
        <section id="ai-tools" className="scroll-mt-20 pt-6 sm:pt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-[11px] font-bold text-teal-800 mb-2">
                <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                Hospital &amp; Home Assistive Care
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Patient Communication, Live Captions &amp; Emergency Support
              </h1>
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

          {/* 4-Card Clinical Feature Map (Active highlight + smooth scroll) */}
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => jumpToTool('speech')}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition shadow-sm ${
                activeToolTab === 'speech'
                  ? 'border-teal-700 bg-teal-50/70 ring-2 ring-teal-700/15'
                  : 'border-slate-200 bg-white hover:border-teal-700'
              }`}
            >
              <MessageSquareText className="h-5 w-5 text-teal-700 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">Speech &amp; Mouth AI</div>
                <div className="text-[11px] text-slate-600">Move mouth or show signs</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => jumpToTool('captions')}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition shadow-sm ${
                activeToolTab === 'captions'
                  ? 'border-teal-700 bg-teal-50/70 ring-2 ring-teal-700/15'
                  : 'border-slate-200 bg-white hover:border-teal-700'
              }`}
            >
              <Ear className="h-5 w-5 text-teal-700 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">Doctor Captions</div>
                <div className="text-[11px] text-slate-600">Read speech in big text</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => jumpToTool('mobility')}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition shadow-sm ${
                activeToolTab === 'mobility'
                  ? 'border-rose-600 bg-rose-50 ring-2 ring-rose-600/20'
                  : 'border-rose-200 bg-rose-50/60 hover:border-rose-600'
              }`}
            >
              <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">SOS &amp; Ambulance</div>
                <div className="text-[11px] text-rose-800">Call 108 / 112 &amp; Alarm</div>
              </div>
            </button>
            <a
              href="#store"
              className="flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-left hover:border-teal-700 transition shadow-sm"
            >
              <ShoppingBag className="h-5 w-5 text-teal-700 shrink-0" />
              <div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900">Medical Devices</div>
                <div className="text-[11px] text-slate-600">Electrolarynx &amp; walkers</div>
              </div>
            </a>
          </div>

          <div id="tool-workspace" className="scroll-mt-24">
            <AiAssistiveSuite
              lang={lang}
              activeTab={activeToolTab}
              setActiveTab={setActiveToolTab}
            />
          </div>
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

        {/* Empathetic Care Companion, Helplines, Insurance & Cross-Marketing Ecosystem */}
        <MedicalCareHub />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs sm:text-sm text-slate-600">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">© {new Date().getFullYear()} Sahara AI (saharaai.com)</span>
          <span>
            Medical &amp; Accessibility Care Portal • Assistive tools only, not a substitute for clinical diagnosis
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
