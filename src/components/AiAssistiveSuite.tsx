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
  Hand,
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
  // Speech Bridge (TTS + Real-Time Camera Gesture Tracker)
  const [message, setMessage] = useState(QUICK_PHRASES[lang][0].text);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [autoSpeakGesture, setAutoSpeakGesture] = useState(true);
  const [detectedZone, setDetectedZone] = useState<string>('Waiting for movement...');
  const [lipMotionLevel, setLipMotionLevel] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animRef = useRef<number | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const lastTriggerRef = useRef<number>(0);

  // Live Captions (SpeechRecognition)
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState(
    'Tap "Start Listening" to see what people around you are saying in big, clear text.'
  );
  const [captionError, setCaptionError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Mobility & SOS
  const [sosActive, setSosActive] = useState(false);
  const [emergencyContact, setEmergencyContact] = useState(
    'Family / Helper Phone: +91 98XXX XXXXX • Blood Group: O+'
  );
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
    if (!('speechSynthesis' in window) || !textToSpeak.trim()) {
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

  // Real-time frame-diff gesture & lip/face movement tracker on Canvas
  const startTrackingLoop = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const W = 160;
    const H = 120;
    canvas.width = W;
    canvas.height = H;

    const loop = () => {
      if (!videoRef.current || !streamRef.current) return;
      if (video.readyState >= 2) {
        // Mirror horizontally for natural user experience
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(video, -W, 0, W, H);
        ctx.restore();

        const frame = ctx.getImageData(0, 0, W, H).data;
        const prev = prevFrameRef.current;

        if (prev && prev.length === frame.length) {
          let leftDiff = 0;
          let rightDiff = 0;
          let topDiff = 0;
          let centerDiff = 0;

          for (let y = 0; y < H; y += 2) {
            for (let x = 0; x < W; x += 2) {
              const i = (y * W + x) * 4;
              const diff =
                Math.abs(frame[i] - prev[i]) +
                Math.abs(frame[i + 1] - prev[i + 1]) +
                Math.abs(frame[i + 2] - prev[i + 2]);

              if (diff > 75) {
                if (y < H * 0.28) topDiff++;
                else if (x < W * 0.28) leftDiff++;
                else if (x > W * 0.72) rightDiff++;
                else if (y > H * 0.45 && y < H * 0.78 && x > W * 0.35 && x < W * 0.65) {
                  centerDiff++;
                }
              }
            }
          }

          setLipMotionLevel(Math.min(100, Math.round((centerDiff / 45) * 100)));

          const now = Date.now();
          if (now - lastTriggerRef.current > 2200) {
            if (topDiff > 55) {
              lastTriggerRef.current = now;
              const phrase = QUICK_PHRASES[lang][3].text; // Medical / Help
              setDetectedZone('Top Wave -> Help / Alert!');
              setMessage(phrase);
              if (autoSpeakGesture) speakText(phrase);
            } else if (leftDiff > 55) {
              lastTriggerRef.current = now;
              const phrase = QUICK_PHRASES[lang][0].text; // Water / Help
              setDetectedZone('Left Wave -> Water / Help');
              setMessage(phrase);
              if (autoSpeakGesture) speakText(phrase);
            } else if (rightDiff > 55) {
              lastTriggerRef.current = now;
              const phrase = QUICK_PHRASES[lang][4].text; // Thank You
              setDetectedZone('Right Wave -> Thank You');
              setMessage(phrase);
              if (autoSpeakGesture) speakText(phrase);
            } else if (centerDiff > 28) {
              setDetectedZone('Mouth / Face Movement Active');
            }
          }
        }

        prevFrameRef.current = new Uint8ClampedArray(frame);
      }
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
  };

  const toggleCamera = async () => {
    if (camActive) {
      stopCamera();
      return;
    }
    setCamError(null);
    setDetectedZone('Starting camera...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamActive(true);
      setDetectedZone('Ready! Wave Left, Right, or Top');
      startTrackingLoop();
    } catch {
      setCamError('Camera was blocked or not found. You can still tap any button on the left to speak.');
    }
  };

  const stopCamera = () => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    prevFrameRef.current = null;
    setCamActive(false);
    setLipMotionLevel(0);
    setDetectedZone('Camera off');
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
      setCaptionError('Live captions work best in Chrome or Edge. Tap "See Example" below to test.');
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
      setCaptionError('Please allow microphone access, or tap "See Example" below.');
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
        ? 'नमस्ते! यहाँ जो भी बोला जाएगा, वह आपको बड़े और साफ़ अक्षरों में दिखाई देगा।'
        : 'Hello! Whatever someone speaks near you will appear right here in big, clear letters.'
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
      {/* Simple 3-button switcher with clear explanations */}
      <div
        role="tablist"
        aria-label="Free Help Tools"
        className="grid gap-2.5 sm:grid-cols-3 border-b border-slate-800 pb-5"
      >
        <button
          role="tab"
          aria-selected={activeTab === 'speech'}
          onClick={() => setActiveTab('speech')}
          className={`flex items-center gap-3 rounded-2xl p-3.5 text-left transition ${
            activeTab === 'speech'
              ? 'bg-teal-400 text-slate-950 font-bold'
              : 'bg-slate-800/70 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold">Speak For Me</div>
            <div className={`text-[11px] ${activeTab === 'speech' ? 'text-slate-900' : 'text-slate-400'}`}>
              Tap or wave to speak aloud
            </div>
          </div>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'captions'}
          onClick={() => setActiveTab('captions')}
          className={`flex items-center gap-3 rounded-2xl p-3.5 text-left transition ${
            activeTab === 'captions'
              ? 'bg-teal-400 text-slate-950 font-bold'
              : 'bg-slate-800/70 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold">Read What People Say</div>
            <div className={`text-[11px] ${activeTab === 'captions' ? 'text-slate-900' : 'text-slate-400'}`}>
              Big text for hearing help
            </div>
          </div>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'mobility'}
          onClick={() => setActiveTab('mobility')}
          className={`flex items-center gap-3 rounded-2xl p-3.5 text-left transition ${
            activeTab === 'mobility'
              ? 'bg-teal-400 text-slate-950 font-bold'
              : 'bg-slate-800/70 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <Footprints className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold">Safety &amp; SOS Help</div>
            <div className={`text-[11px] ${activeTab === 'mobility' ? 'text-slate-900' : 'text-slate-400'}`}>
              Stair check &amp; emergency alarm
            </div>
          </div>
        </button>
      </div>

      {activeTab === 'speech' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-4">
            <p className="text-sm font-semibold text-teal-300">
              Tap any big button below and your phone/computer will speak for you:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {QUICK_PHRASES[lang].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setMessage(p.text);
                    speakText(p.text);
                  }}
                  className="rounded-2xl border border-teal-500/30 bg-teal-500/10 px-3 py-3 text-xs sm:text-sm font-bold text-teal-100 hover:bg-teal-500/25 transition text-center"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label htmlFor="aac-input" className="block text-xs sm:text-sm font-medium text-slate-300 pt-1">
              Or write your own message here:
            </label>
            <textarea
              id="aac-input"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 text-base sm:text-lg text-white placeholder-slate-500 focus:border-teal-400"
              placeholder="Write here..."
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label htmlFor="speech-rate" className="text-xs text-slate-400">
                  Voice Speed: {speechRate.toFixed(2)}x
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
                  className="inline-flex items-center gap-2 rounded-2xl bg-teal-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-teal-300 transition"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isSpeaking ? 'Speaking...' : 'Speak Now'}</span>
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm font-bold text-rose-200 hover:bg-rose-500/25"
                  >
                    <Square className="h-4 w-4" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Real-Time Hand Wave & Lip Movement Camera Box */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-950 p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400">
                  <Hand className="h-4 w-4" aria-hidden="true" />
                  Hand Wave &amp; Lip Tracker
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSpeakGesture}
                    onChange={() => setAutoSpeakGesture((v) => !v)}
                    className="accent-teal-400"
                  />
                  Auto-Speak
                </label>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Wave <strong>Left</strong> = Water/Help • Wave <strong>Right</strong> = Thank You • Wave <strong>Top</strong> = SOS
              </p>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-900 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover scale-x-[-1] ${camActive ? 'block' : 'hidden'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {camActive && (
                <>
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 border border-teal-500/20 text-[10px] font-bold text-teal-200/80">
                    <div className="col-span-3 flex items-start justify-center pt-1 bg-rose-500/10 border-b border-rose-400/20">
                      TOP: SOS / HELP
                    </div>
                    <div className="flex items-center pl-1.5 bg-teal-500/10 border-r border-teal-400/20">
                      LEFT: WATER
                    </div>
                    <div className="flex items-center justify-center text-center text-[9px] text-slate-300">
                      MOUTH ZONE
                    </div>
                    <div className="flex items-center justify-end pr-1.5 bg-cyan-500/10 border-l border-cyan-400/20">
                      RIGHT: THANKS
                    </div>
                    <div className="col-span-3" />
                  </div>
                </>
              )}

              {!camActive && (
                <span className="px-4 text-center text-xs text-slate-500">
                  Camera is off. Tap the button below to turn on hand-wave &amp; lip tracking.
                </span>
              )}
            </div>

            {camActive && (
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-teal-300 font-semibold">
                  <span>{detectedZone}</span>
                  <span>Lip Motion: {lipMotionLevel}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-400 transition-all duration-150"
                    style={{ width: `${lipMotionLevel}%` }}
                  />
                </div>
              </div>
            )}

            {camError && <p className="text-xs text-amber-300">{camError}</p>}

            <button
              type="button"
              onClick={toggleCamera}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-100 hover:bg-slate-800"
            >
              {camActive ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              <span>{camActive ? 'Turn Off Camera' : 'Start Camera Gesture Tracker'}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'captions' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-300">
              Tap <strong>Start Listening</strong> and place your phone near the person speaking. Their words will appear in big letters below:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleCaptions}
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition ${
                  listening
                    ? 'bg-rose-500 text-white hover:bg-rose-400'
                    : 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{listening ? 'Stop Listening' : 'Start Listening'}</span>
              </button>
              <button
                type="button"
                onClick={runCaptionDemo}
                className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-700"
              >
                See Example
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
            <h3 className="text-base font-bold text-white">Simple Daily Safety Check</h3>
            <div className="space-y-2.5">
              {[
                { key: 'ramp', label: 'Check if a ramp or lift is available' },
                { key: 'cane', label: 'Check walking stick / walker grip' },
                { key: 'stairs', label: 'Hold handrail or ask a helper on stairs' },
                { key: 'meds', label: 'Keep your emergency contact card ready' },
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
                <h3 className="text-base font-bold">Emergency SOS Alarm</h3>
              </div>
              <p className="text-xs text-slate-300">
                Tap the red button below to play a loud attention sound if you need immediate help.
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
              className={`w-full rounded-2xl px-5 py-3.5 text-sm font-extrabold transition ${
                sosActive
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-rose-500/25 text-rose-100 border border-rose-500/50 hover:bg-rose-500/40'
              }`}
            >
              {sosActive ? 'TAP TO STOP ALARM' : 'PLAY LOUD SOS ALARM'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
