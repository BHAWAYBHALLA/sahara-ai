import { useState } from 'react';
import {
  Volume2,
  Stethoscope,
  Ear,
  AlertTriangle,
  ShoppingBag,
  MessageSquareText,
  Cross,
  PhoneCall,
  HeartPulse,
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
      `Welcome to Sahara Hospital Care Portal. Choose any department: 1. Speak Desk. 2. Doctor Captions. 3. Emergency 108 & SOS. 4. Medical Pharmacy & Devices.`
    );
    utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-SA' : 'en-US';
    utter.rate = 0.94;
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
      className={`min-h-dvh bg-[#F0F7F7] text-slate-900 ${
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

      {/* Hospital Reception Top Bar */}
      <header className="sticky top-0 z-40 border-b-2 border-teal-700/15 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#" className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-cyan-700 text-white shadow-md">
              <Cross className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                  Sahara Care Hospital
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  24/7 Open
                </span>
              </div>
              <span className="text-[11px] font-bold text-teal-700">
                Digital Patient Desk • saharaai.com
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2">
            <a
              href="tel:108"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              <span>108 Ambulance</span>
            </a>

            <button
              type="button"
              onClick={() => jumpToTool('mobility')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700 transition"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SOS</span>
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

      <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 space-y-10">
        {/* Hospital Reception Desk Banner + 4 Departments */}
        <section id="ai-tools" className="scroll-mt-20 pt-6 space-y-5">
          <div className="rounded-3xl border-2 border-teal-200/80 bg-gradient-to-r from-white via-white to-teal-50/70 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-3 py-1 text-[11px] font-bold text-white">
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Patient Reception &amp; Help Desk</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Everything You Need — In One Simple Care Portal
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Tap any department below: Speak without voice, read what doctors say, call 108 SOS, or order medical devices.
                </p>
              </div>

              <button
                type="button"
                onClick={readPageAloud}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border-2 border-teal-700 bg-teal-50 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-teal-900 hover:bg-teal-100 transition"
              >
                <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>Listen to Guide</span>
              </button>
            </div>

            {/* 4 Hospital Departments */}
            <div className="mt-5 grid gap-3 grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => jumpToTool('speech')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                  activeToolTab === 'speech'
                    ? 'border-teal-700 bg-teal-700 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                }`}
              >
                <MessageSquareText
                  className={`h-6 w-6 shrink-0 ${
                    activeToolTab === 'speech' ? 'text-white' : 'text-teal-700'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">1. OPD Speak Desk</div>
                  <div
                    className={`text-[11px] ${
                      activeToolTab === 'speech' ? 'text-teal-50' : 'text-slate-600'
                    }`}
                  >
                    Mouth, Signs &amp; Mic
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToTool('captions')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                  activeToolTab === 'captions'
                    ? 'border-teal-700 bg-teal-700 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                }`}
              >
                <Ear
                  className={`h-6 w-6 shrink-0 ${
                    activeToolTab === 'captions' ? 'text-white' : 'text-teal-700'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">2. Doctor Captions</div>
                  <div
                    className={`text-[11px] ${
                      activeToolTab === 'captions' ? 'text-teal-50' : 'text-slate-600'
                    }`}
                  >
                    Read in big letters
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToTool('mobility')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                  activeToolTab === 'mobility'
                    ? 'border-rose-600 bg-rose-600 text-white shadow-md'
                    : 'border-rose-200 bg-rose-50 text-slate-900 hover:border-rose-600'
                }`}
              >
                <HeartPulse
                  className={`h-6 w-6 shrink-0 ${
                    activeToolTab === 'mobility' ? 'text-white' : 'text-rose-600'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">3. Emergency Ward</div>
                  <div
                    className={`text-[11px] ${
                      activeToolTab === 'mobility' ? 'text-rose-50' : 'text-rose-800'
                    }`}
                  >
                    108 Call &amp; SOS Alarm
                  </div>
                </div>
              </button>

              <a
                href="#store"
                className="flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-3.5 text-left hover:border-teal-600 transition"
              >
                <ShoppingBag className="h-6 w-6 text-teal-700 shrink-0" />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    4. Medical Store
                  </div>
                  <div className="text-[11px] text-slate-600">Devices &amp; Insurance</div>
                </div>
              </a>
            </div>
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
          <span className="font-semibold text-slate-800">
            © {new Date().getFullYear()} Sahara Care Hospital Portal (saharaai.com)
          </span>
          <span>
            Medical &amp; Accessibility Care • Assistive tools only, not a substitute for clinical diagnosis
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
