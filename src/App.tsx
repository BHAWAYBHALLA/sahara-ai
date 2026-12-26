import { useState } from 'react';
import {
  HeartHandshake,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Globe2,
  Ear,
  MessageSquareText,
  Accessibility,
  ArrowRight,
} from 'lucide-react';
import { type LangCode, UI_COPY } from './data/catalog';
import { AccessibilityBar } from './components/AccessibilityBar';
import { AiAssistiveSuite } from './components/AiAssistiveSuite';
import { DevicesStore } from './components/DevicesStore';

export function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [fontScale, setFontScale] = useState<number>(1);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  const copy = UI_COPY[lang];

  return (
    <div
      dir={copy.dir}
      style={{ fontSize: `${fontScale}rem` }}
      className={`min-h-dvh bg-slate-950 text-slate-100 ${
        highContrast ? 'high-contrast-mode' : ''
      } ${reduceMotion ? 'reduce-motion' : ''}`}
    >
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

      {/* Top Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/20">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">Sahara AI</span>
              <span className="block text-[11px] font-medium text-teal-400">saharaai.com</span>
            </div>
          </a>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#ai-tools" className="hover:text-teal-300 transition">
              AI Assistive Tools
            </a>
            <a href="#store" className="hover:text-teal-300 transition">
              Assistive Store
            </a>
            <a href="#mission" className="hover:text-teal-300 transition">
              Global Mission
            </a>
          </nav>

          <a
            href="#store"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 hover:bg-teal-300 transition"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Shop Devices</span>
          </a>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 pb-20">
        {/* Hero Section */}
        <section className="relative py-14 sm:py-20">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              {copy.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {copy.heroSubtitle}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#ai-tools"
                className="inline-flex items-center gap-2 rounded-2xl bg-teal-400 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-xl shadow-teal-500/20 hover:bg-teal-300 transition"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{copy.ctaTools}</span>
              </a>
              <a
                href="#store"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:border-teal-400/50 transition"
              >
                <span>{copy.ctaStore}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-4 text-xs sm:text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-400" aria-hidden="true" />
                {copy.trust1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-4 w-4 text-teal-400" aria-hidden="true" />
                {copy.trust2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="h-4 w-4 text-teal-400" aria-hidden="true" />
                {copy.trust3}
              </span>
            </div>
          </div>

          {/* 3-Pillar Overview Cards */}
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
              <MessageSquareText className="h-6 w-6 text-teal-400" aria-hidden="true" />
              <h2 className="text-base font-bold text-white">Speech &amp; Voice Aid</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                AI Text-to-Speech communicator, quick phrases, and Electrolarynx speech hardware.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
              <Ear className="h-6 w-6 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base font-bold text-white">Hearing &amp; Live Captions</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Instant large-font conversation captions plus bone-conduction hearing amplifiers.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
              <Accessibility className="h-6 w-6 text-emerald-400" aria-hidden="true" />
              <h2 className="text-base font-bold text-white">Mobility, Stairs &amp; Vision</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Daily stair/ramp safety checklists, SOS tone, smart ultrasonic canes &amp; walkers.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive AI Suite */}
        <section id="ai-tools" className="scroll-mt-20 py-10 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{copy.suiteTitle}</h2>
            <p className="text-sm sm:text-base text-slate-400">{copy.suiteSubtitle}</p>
          </div>
          <AiAssistiveSuite lang={lang} />
        </section>

        {/* Global Assistive Devices Store */}
        <section id="store" className="scroll-mt-20 py-14 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{copy.storeTitle}</h2>
            <p className="text-sm sm:text-base text-slate-400">{copy.storeSubtitle}</p>
          </div>
          <DevicesStore />
        </section>

        {/* Honest Mission & Global Compliance Note */}
        <section id="mission" className="scroll-mt-20 pt-8">
          <div className="rounded-3xl border border-teal-500/20 bg-gradient-to-br from-slate-900 to-slate-950 p-6 sm:p-10 space-y-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">{copy.missionTitle}</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              {copy.missionBody}
            </p>
            <p className="text-xs text-slate-500">
              Medical Disclaimer: Sahara AI software tools and listed assistive instruments support daily communication and mobility. They do not replace licensed medical diagnosis, surgical care, or prescription therapy.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© {new Date().getFullYear()} Sahara AI (saharaai.com) — Global Accessibility Initiative</span>
          <span>Built as an independent open-ready repository • Zero impact on existing sites</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
