import { useState } from 'react';
import {
  Volume2,
  Stethoscope,
  AlertTriangle,
  ShoppingBag,
  MessageSquareText,
  Cross,
  PhoneCall,
  ClipboardList,
} from 'lucide-react';
import { type AssistiveDevice, type LangCode, UI_COPY } from './data/catalog';
import { AccessibilityBar } from './components/AccessibilityBar';
import { MedicalPreloader } from './components/MedicalPreloader';
import { AiAssistiveSuite } from './components/AiAssistiveSuite';
import { DevicesStore } from './components/DevicesStore';
import { MedicalCareHub } from './components/MedicalCareHub';

export function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [fontScale, setFontScale] = useState<number>(1.05);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  const [activeStep, setActiveStep] = useState<'speak' | 'doctors' | 'tools' | 'store'>('speak');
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

  const jumpToStep = (step: 'speak' | 'doctors' | 'tools' | 'store', toolTab?: 'speech' | 'captions' | 'mobility') => {
    setActiveStep(step);
    if (toolTab) setActiveToolTab(toolTab);
    window.setTimeout(() => {
      document.getElementById('workspace-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
                  Sahara AI
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  24/7 Open
                </span>
              </div>
              <span className="text-[11px] font-bold text-teal-700">
                {copy.headerTagline}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2">
            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 transition"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.ambulanceBtn}</span>
            </a>

            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700 transition"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SOS</span>
            </a>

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
                  <span>{copy.receptionBadge}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  {copy.receptionTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  {copy.receptionSubtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={readPageAloud}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl border-2 border-teal-700 bg-teal-50 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-teal-900 hover:bg-teal-100 transition"
              >
                <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{copy.listenGuide}</span>
              </button>
            </div>

            {/* Simple 4-Step Visual Roadmap (Click any 1 card to open below) */}
            <div className="mt-5 grid gap-3 grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => jumpToStep('speak', 'speech')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  activeStep === 'speak'
                    ? 'border-teal-700 bg-teal-700 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                }`}
              >
                <MessageSquareText
                  className={`h-6 w-6 shrink-0 ${
                    activeStep === 'speak' ? 'text-white' : 'text-teal-700'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">{copy.dept1Title}</div>
                  <div
                    className={`text-[11px] ${
                      activeStep === 'speak' ? 'text-teal-50' : 'text-slate-600'
                    }`}
                  >
                    {copy.dept1Sub}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToStep('doctors')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  activeStep === 'doctors'
                    ? 'border-teal-700 bg-teal-700 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                }`}
              >
                <Stethoscope
                  className={`h-6 w-6 shrink-0 ${
                    activeStep === 'doctors' ? 'text-white' : 'text-teal-700'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">2. Doctors, Labs &amp; Medicines</div>
                  <div
                    className={`text-[11px] ${
                      activeStep === 'doctors' ? 'text-teal-50' : 'text-slate-600'
                    }`}
                  >
                    All Specialists, Dental, X-Ray &amp; 1mg
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToStep('tools')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  activeStep === 'tools'
                    ? 'border-teal-700 bg-teal-700 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                }`}
              >
                <ClipboardList
                  className={`h-6 w-6 shrink-0 ${
                    activeStep === 'tools' ? 'text-white' : 'text-teal-700'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">3. Reminder, Rx &amp; GPS</div>
                  <div
                    className={`text-[11px] ${
                      activeStep === 'tools' ? 'text-teal-50' : 'text-slate-600'
                    }`}
                  >
                    Dose Tracker, Upload Rx &amp; Ambulance
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => jumpToStep('store')}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  activeStep === 'store'
                    ? 'border-teal-700 bg-teal-700 text-white shadow-md'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                }`}
              >
                <ShoppingBag
                  className={`h-6 w-6 shrink-0 ${
                    activeStep === 'store' ? 'text-white' : 'text-teal-700'
                  }`}
                />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">{copy.dept4Title}</div>
                  <div
                    className={`text-[11px] ${
                      activeStep === 'store' ? 'text-teal-50' : 'text-slate-600'
                    }`}
                  >
                    {copy.dept4Sub}
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div id="workspace-area" className="scroll-mt-24 pt-2">
            {activeStep === 'speak' && (
              <div id="tool-workspace">
                <AiAssistiveSuite
                  lang={lang}
                  activeTab={activeToolTab}
                  setActiveTab={setActiveToolTab}
                />
              </div>
            )}

            {activeStep === 'doctors' && <MedicalCareHub mode="doctors" />}

            {activeStep === 'tools' && <MedicalCareHub mode="tools" />}

            {activeStep === 'store' && (
              <section id="store" className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    {copy.storeTitle}
                  </h2>
                  <p className="text-sm text-slate-600">{copy.storeSubtitle}</p>
                </div>

                <DevicesStore
                  externalDevice={externalDevice}
                  onClearExternalDevice={() => setExternalDevice(null)}
                />
              </section>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs sm:text-sm text-slate-600">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">
            © {new Date().getFullYear()} Sahara AI Portal (saharaai.com)
          </span>
          <span>
            {copy.footerDisclaimer}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
