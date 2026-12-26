import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  AlertTriangle,
  Footprints,
  CheckCircle2,
  Square,
  Sparkles,
} from 'lucide-react';
import { type LangCode, QUICK_PHRASES } from '../data/catalog';

interface AiAssistiveSuiteProps {
  lang: LangCode;
  activeTab: 'speech' | 'captions' | 'mobility';
  setActiveTab: (tab: 'speech' | 'captions' | 'mobility') => void;
}

const SPEECH_LANG_MAP: Record<LangCode, string> = {
  en: 'en-US',
  hi: 'hi-IN',
  es: 'es-ES',
  ar: 'ar-SA',
};

export const AiAssistiveSuite: React.FC<AiAssistiveSuiteProps> = ({
  lang,
  activeTab,
  setActiveTab,
}) => {

  // Speech Bridge (TTS + Optional Camera)
  const [message, setMessage] = useState(QUICK_PHRASES[lang][0].text);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Live Captions (SpeechRecognition)
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState(
    'Tap "Start Live Captions" to transcribe nearby speech in real time, or run the interactive demo.'
  );
  const [captionError, setCaptionError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Mobility & SOS
  const [sosActive, setSosActive] = useState(false);
  const [emergencyContact, setEmergencyContact] = useState('Family / Caregiver: +91 98XXX XXXXX • Blood Group: O+');
  const [mobilityChecks, setMobilityChecks] = useState<Record<string, boolean>>({
    ramp: true,
    cane: false,
    stairs: false,
    meds: true,
  });
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    setMessage(QUICK_PHRASES[lang][0].text);
  }, [lang]);

  useEffect(() => {
    return () => {
      stopCamera();
      stopSos();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = SPEECH_LANG_MAP[lang];
    utter.rate = speechRate;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const toggleCamera = async () => {
    if (camActive) {
      stopCamera();
      return;
    }
    setCamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCamActive(true);
    } catch {
      setCamError('Camera permission denied or unavailable. You can still use all quick-phrase & text-to-speech tools.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
  };

  const toggleCaptions = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }
    setCaptionError(null);
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setCaptionError('Live browser speech recognition is not supported in this browser. Try Chrome/Edge or use Demo Mode.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = SPEECH_LANG_MAP[lang];
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event: any) => {
      let full = '';
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript + ' ';
      }
      setTranscript(full.trim());
    };
    rec.onerror = () => {
      setCaptionError('Microphone access needed for live captions. You can test with Demo Mode below.');
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const runCaptionDemo = () => {
    setCaptionError(null);
    setTranscript(
      lang === 'hi'
        ? 'नमस्ते! मैं सहारा AI लाइव कैप्शन हूँ। अब आप सामने वाले की हर बात बड़ी और साफ़ स्क्रीन पर पढ़ सकते हैं।'
        : 'Hello! This is Sahara AI Live Captions. Everything spoken near you appears here in high-contrast, easy-to-read text.'
    );
  };

  const toggleSos = () => {
    if (sosActive) {
      stopSos();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
      setSosActive(true);
    } catch {
      setSosActive(true);
    }
  };

  const stopSos = () => {
    try {
      oscRef.current?.stop();
      audioCtxRef.current?.close();
    } catch {
      // ignore
    }
    oscRef.current = null;
    audioCtxRef.current = null;
    setSosActive(false);
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-4 sm:p-8 shadow-2xl">
      <div
        role="tablist"
        aria-label="AI Assistive Tools"
        className="flex flex-wrap gap-2 border-b border-slate-800 pb-4"
      >
        <button
          role="tab"
          aria-selected={activeTab === 'speech'}
          onClick={() => setActiveTab('speech')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'speech'
              ? 'bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>Voice &amp; AAC Bridge</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'captions'}
          onClick={() => setActiveTab('captions')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'captions'
              ? 'bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
          <span>Live Hearing Captions</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'mobility'}
          onClick={() => setActiveTab('mobility')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'mobility'
              ? 'bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20'
              : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Footprints className="h-4 w-4" aria-hidden="true" />
          <span>Mobility, Stairs &amp; SOS</span>
        </button>
      </div>

      {activeTab === 'speech' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap gap-2">
              {QUICK_PHRASES[lang].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setMessage(p.text);
                    speakText(p.text);
                  }}
                  className="rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-teal-200 hover:bg-teal-500/20 transition"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label htmlFor="aac-input" className="block text-sm font-medium text-slate-300">
              Type or tap a phrase to speak aloud clearly:
            </label>
            <textarea
              id="aac-input"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-base sm:text-lg text-white placeholder-slate-500 focus:border-teal-400"
              placeholder="Type anything you want Sahara AI to speak for you..."
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label htmlFor="speech-rate" className="text-xs sm:text-sm text-slate-400">
                  Speed: {speechRate.toFixed(2)}x
                </label>
                <input
                  id="speech-rate"
                  type="range"
                  min={0.6}
                  max={1.3}
                  step={0.05}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  className="accent-teal-400"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(message)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-teal-300 transition"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isSpeaking ? 'Speaking...' : 'Speak Aloud'}</span>
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/25"
                  >
                    <Square className="h-4 w-4" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                  Lip &amp; Gesture Assist Preview
                </span>
                <Sparkles className="h-4 w-4 text-teal-400" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Optional camera mirror for visual mouth-shape &amp; hand-gesture communication. Runs locally on your device.
              </p>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-900 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${camActive ? 'block' : 'hidden'}`}
              />
              {!camActive && (
                <span className="px-4 text-center text-xs text-slate-500">
                  Camera off — tap below to preview locally
                </span>
              )}
            </div>

            {camError && <p className="text-xs text-amber-300">{camError}</p>}

            <button
              type="button"
              onClick={toggleCamera}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              {camActive ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              <span>{camActive ? 'Turn Off Camera' : 'Enable Local Camera Preview'}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'captions' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-300">
              High-contrast real-time speech-to-text for conversations, clinics, and public spaces.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleCaptions}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  listening
                    ? 'bg-rose-500 text-white hover:bg-rose-400'
                    : 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{listening ? 'Stop Listening' : 'Start Live Captions'}</span>
              </button>
              <button
                type="button"
                onClick={runCaptionDemo}
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700"
              >
                Test Demo Caption
              </button>
            </div>
          </div>

          {captionError && (
            <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {captionError}
            </div>
          )}

          <div
            aria-live="polite"
            className="min-h-[160px] rounded-2xl border border-slate-700 bg-slate-950 p-6 text-xl sm:text-2xl font-semibold leading-relaxed text-white"
          >
            {transcript}
          </div>
        </div>
      )}

      {activeTab === 'mobility' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4">
            <h3 className="text-base font-bold text-white">Daily Mobility &amp; Stair Safety Checklist</h3>
            <div className="space-y-2.5">
              {[
                { key: 'ramp', label: 'Check ramp / elevator access at destination' },
                { key: 'cane', label: 'Smart Cane / Walker battery & grip lock verified' },
                { key: 'stairs', label: 'Stair-assist handrail or companion mode ready' },
                { key: 'meds', label: 'Emergency contact & medical card carried' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-sm text-slate-200 hover:border-teal-500/40"
                >
                  <input
                    type="checkbox"
                    checked={!!mobilityChecks[item.key]}
                    onChange={() =>
                      setMobilityChecks((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className="h-4 w-4 accent-teal-400"
                  />
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      mobilityChecks[item.key] ? 'text-teal-400' : 'text-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-rose-300">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                <h3 className="text-base font-bold">Instant SOS &amp; Medical ID Card</h3>
              </div>
              <p className="text-xs text-slate-300">
                Keep your caregiver info visible and trigger an attention tone if you need help on stairs or in public.
              </p>
              <label htmlFor="sos-card" className="sr-only">
                Emergency Contact Details
              </label>
              <textarea
                id="sos-card"
                rows={2}
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full rounded-xl border border-rose-500/30 bg-slate-950 p-3 text-sm text-white"
              />
            </div>

            <button
              type="button"
              onClick={toggleSos}
              className={`w-full rounded-xl px-5 py-3 text-sm font-extrabold transition ${
                sosActive
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-rose-500/20 text-rose-200 border border-rose-500/40 hover:bg-rose-500/30'
              }`}
            >
              {sosActive ? 'STOP SOS ALERT TONE' : 'Trigger Attention SOS Tone'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
