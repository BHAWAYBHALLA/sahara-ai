import { useState } from 'react';
import {
  Volume2,
  Stethoscope,
  AlertTriangle,
  ShoppingBag,
  MessageSquareText,
  Cross,
  Ambulance,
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
      className={`min-h-dvh bg-[#F8FAFB] text-slate-900 ${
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

      {/* Minimalist Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
              <Cross className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-slate-900 leading-none">
                Sahara AI
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                {copy.headerTagline}
              </span>
            </div>
          </a>

          <div className="flex items-center gap-2">
            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
              title="Call 108 Ambulance"
            >
              <Ambulance className="h-4 w-4" aria-hidden="true" />
              <span>108</span>
            </a>

            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition"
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

      <main id="main-content" className="mx-auto max-w-5xl px-4 pb-24 pt-8 space-y-8">
        {/* Clean Minimalist 4-Step Navigator */}
        <section id="ai-tools" className="scroll-mt-20 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {copy.receptionTitle}
              </h1>
              <p className="text-sm text-slate-500">
                {copy.receptionSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={readPageAloud}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:border-teal-700 hover:text-teal-800 transition"
            >
              <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>{copy.listenGuide}</span>
            </button>
          </div>

          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => jumpToStep('speak', 'speech')}
              className={`flex items-start gap-3.5 rounded-2xl p-4 text-left transition ${
                activeStep === 'speak'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 hover:border-teal-600'
              }`}
            >
              <MessageSquareText
                className={`h-6 w-6 shrink-0 mt-0.5 ${
                  activeStep === 'speak' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <div>
                <div className="text-sm font-extrabold">{copy.dept1Title}</div>
                <div
                  className={`text-xs mt-0.5 ${
                    activeStep === 'speak' ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  Speak by camera, signs or read captions
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => jumpToStep('doctors')}
              className={`flex items-start gap-3.5 rounded-2xl p-4 text-left transition ${
                activeStep === 'doctors'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 hover:border-teal-600'
              }`}
            >
              <Stethoscope
                className={`h-6 w-6 shrink-0 mt-0.5 ${
                  activeStep === 'doctors' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <div>
                <div className="text-sm font-extrabold">2. Find Care Now</div>
                <div
                  className={`text-xs mt-0.5 ${
                    activeStep === 'doctors' ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  Any Doctor, Dental, Lab, X-Ray or Medicine
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => jumpToStep('tools')}
              className={`flex items-start gap-3.5 rounded-2xl p-4 text-left transition ${
                activeStep === 'tools'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 hover:border-teal-600'
              }`}
            >
              <ClipboardList
                className={`h-6 w-6 shrink-0 mt-0.5 ${
                  activeStep === 'tools' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <div>
                <div className="text-sm font-extrabold">3. My Health Tools</div>
                <div
                  className={`text-xs mt-0.5 ${
                    activeStep === 'tools' ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  Medicine Reminder, Rx Upload &amp; 108 GPS
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => jumpToStep('store')}
              className={`flex items-start gap-3.5 rounded-2xl p-4 text-left transition ${
                activeStep === 'store'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 hover:border-teal-600'
              }`}
            >
              <ShoppingBag
                className={`h-6 w-6 shrink-0 mt-0.5 ${
                  activeStep === 'store' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <div>
                <div className="text-sm font-extrabold">{copy.dept4Title}</div>
                <div
                  className={`text-xs mt-0.5 ${
                    activeStep === 'store' ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  BP/Sugar machines, Wheelchairs &amp; Aids
                </div>
              </div>
            </button>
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
