import { useState } from 'react';
import {
  Volume2,
  Stethoscope,
  ShoppingBag,
  MessageSquareText,
  Cross,
  ClipboardList,
  Search,
  X,
  ArrowLeft,
  MessageCircleHeart,
  Send,
  ShieldPlus,
  FlaskConical,
  Pill,
  Droplets,
  HeartHandshake,
  Activity,
  FolderHeart,
  UserCheck,
} from 'lucide-react';
import { type AssistiveDevice, type LangCode, UI_COPY } from './data/catalog';
import { AccessibilityBar } from './components/AccessibilityBar';
import { MedicalPreloader } from './components/MedicalPreloader';
import { AiAssistiveSuite } from './components/AiAssistiveSuite';
import { DevicesStore } from './components/DevicesStore';
import { MedicalCareHub } from './components/MedicalCareHub';

const SITE_SEARCH_ITEMS: {
  title: string;
  tag: string;
  step?: 'speak' | 'doctors' | 'tools' | 'store';
  toolTab?: 'speech' | 'captions' | 'mobility';
  url?: string;
}[] = [
  { title: 'OPD Speak Desk (Mouth, Signs & Mic)', tag: 'AI Tool', step: 'speak', toolTab: 'speech' },
  { title: 'Doctor Captions (Live Hearing Text)', tag: 'AI Tool', step: 'speak', toolTab: 'captions' },
  { title: 'Emergency 108 & SOS Alarm', tag: 'Urgent', url: 'tel:108' },
  { title: 'General OPD / Family Physician', tag: 'Doctor', url: 'https://www.google.com/maps/search/general+physician+OPD+doctor+near+me' },
  { title: 'Dental (Tooth Implant, Bridging & Root Canal)', tag: 'Doctor', url: 'https://www.google.com/maps/search/dental+implant+bridging+dentist+clinic+near+me' },
  { title: 'Neurology (Brain & Nerves)', tag: 'Doctor', url: 'https://www.google.com/maps/search/neurologist+nerve+specialist+near+me' },
  { title: 'Cardiology (Heart & BP)', tag: 'Doctor', url: 'https://www.google.com/maps/search/cardiologist+heart+specialist+near+me' },
  { title: 'Orthopedics (Bones & Joints)', tag: 'Doctor', url: 'https://www.google.com/maps/search/orthopedic+bone+doctor+near+me' },
  { title: 'Eye / Vision & Opticians (Glasses)', tag: 'Doctor', url: 'https://www.google.com/maps/search/eye+specialist+and+optician+near+me' },
  { title: 'ENT & Speech Therapy', tag: 'Doctor', url: 'https://www.google.com/maps/search/ENT+and+speech+specialist+near+me' },
  { title: 'Free Govt Doctor (eSanjeevani)', tag: 'Doctor', url: 'https://esanjeevani.mohfw.gov.in/' },
  { title: 'X-Ray, MRI, CT Scan & Blood Labs', tag: 'Labs', url: 'https://www.google.com/maps/search/xray+MRI+CT+scan+blood+test+lab+near+me' },
  { title: '24/7 Chemists & Medicines (1mg / Apollo)', tag: 'Medicines', url: 'https://www.1mg.com/' },
  { title: 'Jan Aushadhi Affordable Medicines', tag: 'Medicines', url: 'https://www.google.com/maps/search/Jan+Aushadhi+Kendra+near+me' },
  { title: 'Medicine & Dose Reminder', tag: 'Tool', step: 'tools' },
  { title: 'Prescription & Lab Report Upload', tag: 'Tool', step: 'tools' },
  { title: 'Ambulance Live GPS Dispatch', tag: 'Tool', step: 'tools' },
  { title: 'Health Records Vault & ABHA ID', tag: 'Tool', step: 'tools' },
  { title: 'Blood Bank (e-RaktKosh) & ICU Beds', tag: 'Urgent', url: 'https://eraktkosh.mohfw.gov.in/' },
  { title: 'Senior Citizens Elder Line (14567)', tag: 'Seniors', url: 'tel:14567' },
  { title: 'Medical Insurance (Niramaya / Ayushman)', tag: 'Insurance', step: 'doctors' },
  { title: 'Electrolarynx, Hearing Aid, Smart Cane & Walker', tag: 'Store', step: 'store' },
  { title: 'BP Monitor, Glucometer, Oximeter & Machines', tag: 'Store', url: 'https://www.1mg.com/categories/medical-devices-16' },
];

export function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [fontScale, setFontScale] = useState<number>(1.05);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  const [activeStep, setActiveStep] = useState<'home' | 'speak' | 'doctors' | 'tools' | 'store'>('home');
  const [activeToolTab, setActiveToolTab] = useState<'speech' | 'captions' | 'mobility'>('speech');
  const [externalDevice, setExternalDevice] = useState<AssistiveDevice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpInput, setHelpInput] = useState('');
  const [helpTyping, setHelpTyping] = useState(false);
  const [helpMsgs, setHelpMsgs] = useState<
    { sender: 'user' | 'ai'; text: string; actionLabel?: string; step?: 'speak' | 'doctors' | 'tools' | 'store'; url?: string }[]
  >([
    {
      sender: 'ai',
      text: 'Namaste! May I help you? Tell me in simple words what you need (doctor, dental, medicine, lab, machine, or speech help).',
    },
  ]);

  const handleHelpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = helpInput.trim();
    if (!q || helpTyping) return;
    const lower = q.toLowerCase();
    let reply = {
      sender: 'ai' as const,
      text: 'Here is the easiest place to find any doctor, lab, or medicine — tap below:',
      actionLabel: 'Open Doctors, Labs & Medicines',
      step: 'doctors' as 'speak' | 'doctors' | 'tools' | 'store',
      url: undefined as string | undefined,
    };

    if (lower.includes('speak') || lower.includes('bol') || lower.includes('voice') || lower.includes('caption') || lower.includes('camera') || lower.includes('बोल')) {
      reply = {
        sender: 'ai',
        text: 'You can speak using camera/text or read what others say in big letters here:',
        actionLabel: 'Open Speak & Read AI',
        step: 'speak',
        url: undefined,
      };
    } else if (lower.includes('108') || lower.includes('sos') || lower.includes('ambulance') || lower.includes('emergency') || lower.includes('pain') || lower.includes('दर्द')) {
      reply = {
        sender: 'ai',
        text: 'For urgent medical help or ambulance right now, tap below to dial 108 directly:',
        actionLabel: 'Call 108 Ambulance Now',
        step: 'tools',
        url: 'tel:108',
      };
    } else if (lower.includes('dental') || lower.includes('tooth') || lower.includes('implant') || lower.includes('दांत')) {
      reply = {
        sender: 'ai',
        text: 'For Dental care, Tooth Implant, Bridging, or Root Canal near you, tap below:',
        actionLabel: 'Find Dental & Implant Clinics',
        step: 'doctors',
        url: 'https://www.google.com/maps/search/dental+implant+bridging+dentist+clinic+near+me',
      };
    } else if (lower.includes('medicine') || lower.includes('chemist') || lower.includes('dawai') || lower.includes('दवा')) {
      reply = {
        sender: 'ai',
        text: 'Order medicines online on 1mg or find 24/7 chemist shops near you:',
        actionLabel: 'Open 1mg Medicines',
        step: 'doctors',
        url: 'https://www.1mg.com/',
      };
    } else if (lower.includes('reminder') || lower.includes('dose') || lower.includes('prescription') || lower.includes('rx') || lower.includes('gps') || lower.includes('पर्ची')) {
      reply = {
        sender: 'ai',
        text: 'Manage your daily medicine checklist, upload a prescription, or lock GPS for 108:',
        actionLabel: 'Open Reminder & GPS Tools',
        step: 'tools',
        url: undefined,
      };
    } else if (lower.includes('ortho') || lower.includes('bone') || lower.includes('joint') || lower.includes('knee') || lower.includes('हड्डी')) {
      reply = {
        sender: 'ai',
        text: 'For Orthopedic (bone, joint, knee, or spine) specialists near you, tap below:',
        actionLabel: 'Find Orthopedic Doctors',
        step: 'doctors',
        url: 'https://www.google.com/maps/search/orthopedic+bone+doctor+near+me',
      };
    } else if (lower.includes('eye') || lower.includes('vision') || lower.includes('glass') || lower.includes('optician') || lower.includes('आंख') || lower.includes('चश्मा')) {
      reply = {
        sender: 'ai',
        text: 'Find nearby Eye Specialists and Opticians for vision checkups & glasses:',
        actionLabel: 'Find Eye & Optician Clinics',
        step: 'doctors',
        url: 'https://www.google.com/maps/search/eye+specialist+and+optician+near+me',
      };
    } else if (lower.includes('neuro') || lower.includes('brain') || lower.includes('nerve') || lower.includes('paralysis')) {
      reply = {
        sender: 'ai',
        text: 'For Neurology (brain, nerve, or stroke recovery) specialists near you, tap below:',
        actionLabel: 'Find Neurologists Nearby',
        step: 'doctors',
        url: 'https://www.google.com/maps/search/neurologist+nerve+specialist+near+me',
      };
    } else if (lower.includes('lab') || lower.includes('xray') || lower.includes('x-ray') || lower.includes('mri') || lower.includes('blood') || lower.includes('test')) {
      reply = {
        sender: 'ai',
        text: 'Locate nearby X-Ray, MRI, CT Scan & Blood Pathology labs in one click:',
        actionLabel: 'Find Nearby Labs & X-Ray',
        step: 'doctors',
        url: 'https://www.google.com/maps/search/xray+MRI+CT+scan+blood+test+lab+near+me',
      };
    } else if (lower.includes('insurance') || lower.includes('ayushman') || lower.includes('niramaya') || lower.includes('बीमा')) {
      reply = {
        sender: 'ai',
        text: 'Check Niramaya (PwD), Ayushman Bharat (PM-JAY) & UDID medical support:',
        actionLabel: 'View Insurance & Schemes',
        step: 'doctors',
        url: undefined,
      };
    } else if (lower.includes('machine') || lower.includes('bp') || lower.includes('wheelchair') || lower.includes('hearing') || lower.includes('electrolarynx') || lower.includes('device')) {
      reply = {
        sender: 'ai',
        text: 'Explore home medical machines, hearing aids, wheelchairs, and speech devices:',
        actionLabel: 'Open Medical Machines Store',
        step: 'store',
        url: undefined,
      };
    }

    setHelpMsgs((prev) => [...prev, { sender: 'user', text: q }]);
    setHelpInput('');
    setHelpTyping(true);
    window.setTimeout(() => {
      setHelpTyping(false);
      const fullText = reply.text;
      let i = 0;
      setHelpMsgs((prev) => [...prev, { ...reply, text: '' }]);
      const typeInterval = window.setInterval(() => {
        i += 2;
        setHelpMsgs((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.sender === 'ai') {
            next[next.length - 1] = { ...last, text: fullText.slice(0, i) };
          }
          return next;
        });
        if (i >= fullText.length) {
          window.clearInterval(typeInterval);
        }
      }, 30);
    }, 3500);
  };

  const searchResults = searchQuery.trim()
    ? SITE_SEARCH_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.tag.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 7)
    : [];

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
      {!reduceMotion && <MedicalPreloader onOpenTools={() => jumpToStep('tools')} />}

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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-teal-800 transition"
            >
              <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">May I Help You?</span>
            </button>

            <div className="relative">
              {!searchFocused ? (
                <button
                  type="button"
                  onClick={() => setSearchFocused(true)}
                  aria-label="Open live search"
                  title="Search anything on Sahara AI"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-teal-700 shadow-xs hover:border-teal-700 transition"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <div className="relative">
                  <div className="flex w-52 sm:w-72 items-center gap-2 rounded-full border-2 border-teal-700 bg-white px-3 py-1.5 shadow-lg">
                    <Search className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                    <input
                      type="search"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search anything..."
                      aria-label="Live search across Sahara AI"
                      className="w-full bg-transparent text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchFocused(false);
                      }}
                      aria-label="Close search"
                      className="rounded-full p-0.5 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {searchResults.length > 0 && (
                    <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl space-y-1 z-50">
                      {searchResults.map((item) =>
                        item.url ? (
                          <a
                            key={item.title}
                            href={item.url}
                            target={item.url.startsWith('http') ? '_blank' : undefined}
                            rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                            onClick={() => {
                              setSearchQuery('');
                              setSearchFocused(false);
                            }}
                            className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 hover:bg-teal-50 hover:text-teal-900"
                          >
                            <span className="truncate">{item.title}</span>
                            <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                              {item.tag}
                            </span>
                          </a>
                        ) : (
                          <button
                            key={item.title}
                            type="button"
                            onClick={() => {
                              if (item.step) jumpToStep(item.step, item.toolTab);
                              setSearchQuery('');
                              setSearchFocused(false);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-800 hover:bg-teal-50 hover:text-teal-900"
                          >
                            <span className="truncate">{item.title}</span>
                            <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                              {item.tag}
                            </span>
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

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

      <main id="main-content" className="mx-auto max-w-4xl px-4 pb-28 pt-8 space-y-8">
        {/* Clean Home: 4 Spacious Plain-Language Cards */}
        <section id="ai-tools" className="scroll-mt-20 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {copy.receptionTitle}
              </h1>
              <p className="text-sm text-slate-600">
                {copy.receptionSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {activeStep !== 'home' && (
                <button
                  type="button"
                  onClick={() => setActiveStep('home')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-teal-700 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>All 4 Options</span>
                </button>
              )}
              <button
                type="button"
                onClick={readPageAloud}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:border-teal-700 hover:text-teal-800 transition"
              >
                <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{copy.listenGuide}</span>
              </button>
            </div>
          </div>

          <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => jumpToStep('speak', 'speech')}
              className={`flex items-start gap-3.5 rounded-2xl p-5 text-left transition ${
                activeStep === 'speak'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 shadow-xs hover:border-teal-600'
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
                  className={`text-xs mt-1 ${
                    activeStep === 'speak' ? 'text-teal-100' : 'text-slate-600'
                  }`}
                >
                  {copy.dept1Sub}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => jumpToStep('doctors')}
              className={`flex items-start gap-3.5 rounded-2xl p-5 text-left transition ${
                activeStep === 'doctors'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 shadow-xs hover:border-teal-600'
              }`}
            >
              <Stethoscope
                className={`h-6 w-6 shrink-0 mt-0.5 ${
                  activeStep === 'doctors' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <div>
                <div className="text-sm font-extrabold">{copy.dept2Title}</div>
                <div
                  className={`text-xs mt-1 ${
                    activeStep === 'doctors' ? 'text-teal-100' : 'text-slate-600'
                  }`}
                >
                  {copy.dept2Sub}
                </div>
              </div>
            </button>

            <a
              href="https://www.google.com/maps/search/xray+MRI+CT+scan+blood+test+lab+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <FlaskConical className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">3. Labs &amp; X-Ray / MRI</div>
                <div className="text-xs mt-1 text-slate-600">
                  Blood tests, X-Ray, CT &amp; MRI near you
                </div>
              </div>
            </a>

            <a
              href="https://www.1mg.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <Pill className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">4. Medicines &amp; Chemists</div>
                <div className="text-xs mt-1 text-slate-600">
                  1mg delivery, 24/7 shops &amp; Jan Aushadhi
                </div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => jumpToStep('doctors')}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <ShieldPlus className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">5. Health Insurance</div>
                <div className="text-xs mt-1 text-slate-600">
                  Niramaya, Ayushman PM-JAY &amp; UDID
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => jumpToStep('tools')}
              className={`flex items-start gap-3.5 rounded-2xl p-5 text-left transition ${
                activeStep === 'tools'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 shadow-xs hover:border-teal-600'
              }`}
            >
              <ClipboardList
                className={`h-6 w-6 shrink-0 mt-0.5 ${
                  activeStep === 'tools' ? 'text-white' : 'text-teal-700'
                }`}
              />
              <div>
                <div className="text-sm font-extrabold">{copy.dept3Title}</div>
                <div
                  className={`text-xs mt-1 ${
                    activeStep === 'tools' ? 'text-teal-100' : 'text-slate-600'
                  }`}
                >
                  {copy.dept3Sub}
                </div>
              </div>
            </button>

            <a
              href="https://eraktkosh.mohfw.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <Droplets className="h-6 w-6 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <div className="text-sm font-extrabold">7. Blood Bank &amp; ICU</div>
                <div className="text-xs mt-1 text-slate-600">
                  e-RaktKosh blood &amp; nearby ICU beds
                </div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => jumpToStep('store')}
              className={`flex items-start gap-3.5 rounded-2xl p-5 text-left transition ${
                activeStep === 'store'
                  ? 'bg-teal-700 text-white shadow-lg shadow-teal-700/20'
                  : 'border border-slate-200 bg-white text-slate-900 shadow-xs hover:border-teal-600'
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
                  className={`text-xs mt-1 ${
                    activeStep === 'store' ? 'text-teal-100' : 'text-slate-600'
                  }`}
                >
                  {copy.dept4Sub}
                </div>
              </div>
            </button>

            <a
              href="https://www.google.com/maps/search/home+nursing+and+wheelchair+ambulance+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <UserCheck className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">9. Home Nursing</div>
                <div className="text-xs mt-1 text-slate-600">
                  Home nurses, caretakers &amp; wheelchair van
                </div>
              </div>
            </a>

            <a
              href="tel:14416"
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <HeartHandshake className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">10. Mental Health (14416)</div>
                <div className="text-xs mt-1 text-slate-600">
                  24/7 free counseling &amp; emotional support
                </div>
              </div>
            </a>

            <a
              href="https://www.google.com/maps/search/physiotherapy+and+rehabilitation+center+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <Activity className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">11. Physio &amp; Rehab</div>
                <div className="text-xs mt-1 text-slate-600">
                  Physiotherapy, stroke &amp; speech therapy
                </div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => jumpToStep('tools')}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 text-left text-slate-900 shadow-xs hover:border-teal-600 transition"
            >
              <FolderHeart className="h-6 w-6 shrink-0 mt-0.5 text-teal-700" />
              <div>
                <div className="text-sm font-extrabold">12. Health Vault &amp; ABHA</div>
                <div className="text-xs mt-1 text-slate-600">
                  Save X-Ray/Lab notes &amp; govt ABHA ID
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

      <footer className="border-t border-slate-200 bg-white pt-8 pb-28 text-center text-xs sm:text-sm text-slate-600">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-semibold text-slate-800">
            © {new Date().getFullYear()} Sahara AI Portal (saharaai.com)
          </span>
          <span>
            {copy.footerDisclaimer}
          </span>
        </div>
      </footer>

      {/* "May I Help You?" Smart Assistant Modal */}
      {helpOpen && (
        <div
          role="dialog"
          aria-label="May I Help You Smart Assistant"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <MessageCircleHeart className="h-5 w-5 text-teal-700" aria-hidden="true" />
                <span className="text-base font-extrabold text-slate-900">May I Help You?</span>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close assistant"
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
              {helpMsgs.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm ${
                    m.sender === 'user'
                      ? 'ml-8 bg-teal-700 text-white'
                      : 'mr-4 bg-slate-100 text-slate-800 space-y-2'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.actionLabel && (
                    m.url ? (
                      <a
                        href={m.url}
                        target={m.url.startsWith('http') ? '_blank' : undefined}
                        rel={m.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        {m.actionLabel}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (m.step) jumpToStep(m.step);
                          setHelpOpen(false);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                      >
                        {m.actionLabel}
                      </button>
                    )
                  )}
                </div>
              ))}
              {helpTyping && (
                <div className="mr-4 inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-600">
                  <span>Typing</span>
                  <span className="inline-flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 animate-bounce" />
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 animate-bounce [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 animate-bounce [animation-delay:240ms]" />
                  </span>
                </div>
              )}
            </div>

            {/* Quick Medical Help Chips */}
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
              {[
                { label: 'Find a Doctor', step: 'doctors' as const },
                { label: 'Speak & Read AI', step: 'speak' as const },
                { label: 'Medicine Reminder', step: 'tools' as const },
                { label: 'Medical Machines', step: 'store' as const },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    jumpToStep(chip.step);
                    setHelpOpen(false);
                  }}
                  className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-700 hover:text-white transition"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleHelpSubmit} className="flex gap-2 pt-1">
              <input
                type="text"
                autoFocus
                value={helpInput}
                onChange={(e) => setHelpInput(e.target.value)}
                placeholder="Type what you need..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-white hover:bg-teal-800"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
