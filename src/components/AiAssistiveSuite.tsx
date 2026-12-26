import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';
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
  Pause,
  Play,
  SkipForward,
  SkipBack,
  PenLine,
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
  const [isPaused, setIsPaused] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);

  const [camActive, setCamActive] = useState(false);
  const [camLoading, setCamLoading] = useState(false);
  const [camPaused, setCamPaused] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [voiceInputActive, setVoiceInputActive] = useState(false);
  const [voiceMode, setVoiceMode] = useState<'write' | 'speak' | 'both'>('both');
  const voiceModeRef = useRef<'write' | 'speak' | 'both'>('both');
  const [detectedZone, setDetectedZone] = useState<string>('Camera off');
  const [holdProgress, setHoldProgress] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animRef = useRef<number | null>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const camPausedRef = useRef<boolean>(false);
  const voiceRecRef = useRef<any>(null);
  const heldGestureRef = useRef<{ name: string; since: number; fired: boolean }>({
    name: '',
    since: 0,
    fired: false,
  });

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
      try {
        voiceRecRef.current?.stop();
      } catch {
        // ignore
      }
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
    setIsPaused(false);
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = SPEECH_LANG_MAP[lang];
    utter.rate = speechRate;
    utter.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utter.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utter.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    window.speechSynthesis.speak(utter);
  };

  const togglePauseSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else if (isSpeaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const lines = message
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const safeLineIdx = lines.length > 0 ? Math.min(activeLineIdx, lines.length - 1) : 0;

  const speakLineAt = (idx: number) => {
    if (lines.length === 0) return;
    const clamped = Math.max(0, Math.min(idx, lines.length - 1));
    setActiveLineIdx(clamped);
    speakText(lines[clamped]);
  };

  const GESTURE_PHRASE_MAP: Record<string, { label: string; text: string }> = {
    Pointing_Up: { label: '1 Finger Up', text: QUICK_PHRASES[lang][0].text },
    Victory: { label: '2 Fingers (Peace)', text: QUICK_PHRASES[lang][4].text },
    Open_Palm: { label: 'Open Hand (5 Fingers)', text: QUICK_PHRASES[lang][1].text },
    Closed_Fist: { label: 'Closed Fist', text: QUICK_PHRASES[lang][3].text },
    ILoveYou: { label: '3 Fingers / Ramp', text: QUICK_PHRASES[lang][2].text },
    Thumb_Up: {
      label: 'Thumbs Up',
      text: lang === 'hi' ? 'हाँ, ठीक है। धन्यवाद।' : 'Yes, I agree. Thank you.',
    },
  };

  // Real MediaPipe Hand Gesture Recognition -> routes to Write Only / Speak Only / Both
  const startTrackingLoop = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastVideoTime = -1;

    const loop = () => {
      if (!videoRef.current || !streamRef.current) return;
      const rec = recognizerRef.current;

      if (!camPausedRef.current && rec && video.readyState >= 2) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
        }

        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const results = rec.recognizeForVideo(video, performance.now());

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw mirrored hand landmarks so user sees live tracking
          if (results.landmarks && results.landmarks.length > 0) {
            ctx.save();
            ctx.scale(-1, 1);
            ctx.translate(-canvas.width, 0);
            ctx.fillStyle = '#0f766e';
            for (const hand of results.landmarks) {
              for (const pt of hand) {
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();
          }

          const topGesture = results.gestures?.[0]?.[0];
          const gestureName = topGesture?.categoryName || '';
          const score = topGesture?.score || 0;
          const mapped = GESTURE_PHRASE_MAP[gestureName];

          if (mapped && score >= 0.55) {
            const now = Date.now();
            if (heldGestureRef.current.name !== gestureName) {
              heldGestureRef.current = { name: gestureName, since: now, fired: false };
              setHoldProgress(10);
              setDetectedZone(`Holding: ${mapped.label}...`);
            } else {
              const elapsed = now - heldGestureRef.current.since;
              const pct = Math.min(100, Math.round((elapsed / 800) * 100));
              setHoldProgress(pct);

              if (elapsed >= 800 && !heldGestureRef.current.fired) {
                heldGestureRef.current.fired = true;
                setDetectedZone(`Detected: ${mapped.label}`);
                const mode = voiceModeRef.current;
                if (mode === 'write' || mode === 'both') {
                  setMessage(mapped.text);
                }
                if (mode === 'speak' || mode === 'both') {
                  speakText(mapped.text);
                }
              }
            }
          } else {
            // Reset lock only when hand is lowered / gesture cleared
            heldGestureRef.current = { name: '', since: 0, fired: false };
            setHoldProgress(0);
            setDetectedZone(
              results.landmarks?.length
                ? 'Hand seen — show 1, 2, 5 fingers, Fist, or Thumbs Up'
                : 'Show your hand in camera...'
            );
          }
        }
      }
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
  };

  // Smart cleanup for fragmented/repeated speech without altering user intent
  const smartCleanupPhrase = (raw: string): string => {
    const cleaned = raw
      .replace(/\b(um+|uh+|er+|ah+)\b/gi, '')
      .replace(/\b(\w+)(\s+\1)+\b/gi, '$1')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return '';
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  };

  // Listen to what the user actually speaks, and run Write Only / Speak Only / Both
  const toggleVoiceToText = () => {
    if (voiceInputActive) {
      try {
        voiceRecRef.current?.stop();
      } catch {
        // ignore
      }
      setVoiceInputActive(false);
      return;
    }

    setCamError(null);
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setCamError('Voice-to-Text works best in Chrome or Edge.');
      return;
    }

    const rec = new SpeechRec();
    rec.lang = SPEECH_LANG_MAP[lang];
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event: any) => {
      let fullText = '';
      let isFinalNow = false;
      for (let i = 0; i < event.results.length; i++) {
        fullText += event.results[i][0].transcript + ' ';
        if (i === event.results.length - 1 && event.results[i].isFinal) {
          isFinalNow = true;
        }
      }
      const formatted = smartCleanupPhrase(fullText);
      const mode = voiceModeRef.current;

      if (formatted) {
        if (mode === 'write' || mode === 'both') {
          setMessage(formatted);
        }
        if (isFinalNow && (mode === 'speak' || mode === 'both')) {
          const latestChunk = smartCleanupPhrase(
            event.results[event.results.length - 1][0].transcript
          );
          if (latestChunk) speakText(latestChunk);
        }
      }
    };

    rec.onerror = () => {
      setCamError('Please allow microphone access so Sahara AI can hear what you say.');
      setVoiceInputActive(false);
    };
    rec.onend = () => setVoiceInputActive(false);

    voiceRecRef.current = rec;
    rec.start();
    setVoiceInputActive(true);
  };

  const toggleCamera = async () => {
    if (camActive) {
      stopCamera();
      return;
    }
    setCamError(null);
    setCamLoading(true);
    setDetectedZone('Loading AI Hand Model...');
    try {
      if (!recognizerRef.current) {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );
        recognizerRef.current = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      }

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
      setDetectedZone('Show your hand in camera...');
      startTrackingLoop();
    } catch {
      setCamError('Camera or AI model could not start. Please allow camera permission and check internet.');
    } finally {
      setCamLoading(false);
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
    heldGestureRef.current = { name: '', since: 0, fired: false };
    setCamActive(false);
    setHoldProgress(0);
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
    <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 sm:p-8 shadow-sm text-slate-900">
      {/* Simple 3-button switcher with clear explanations */}
      <div
        role="tablist"
        aria-label="Free Help Tools"
        className="grid gap-3 sm:grid-cols-3 border-b border-slate-200 pb-5"
      >
        <button
          role="tab"
          aria-selected={activeTab === 'speech'}
          onClick={() => setActiveTab('speech')}
          className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
            activeTab === 'speech'
              ? 'border-teal-700 bg-teal-700 text-white font-bold shadow-sm'
              : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-600/50'
          }`}
        >
          <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm sm:text-base font-bold">Speak For Me</div>
            <div className={`text-xs ${activeTab === 'speech' ? 'text-teal-50' : 'text-slate-600'}`}>
              Tap or wave to speak aloud
            </div>
          </div>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'captions'}
          onClick={() => setActiveTab('captions')}
          className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
            activeTab === 'captions'
              ? 'border-teal-700 bg-teal-700 text-white font-bold shadow-sm'
              : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-600/50'
          }`}
        >
          <Mic className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm sm:text-base font-bold">Read What People Say</div>
            <div className={`text-xs ${activeTab === 'captions' ? 'text-teal-50' : 'text-slate-600'}`}>
              Big text for hearing help
            </div>
          </div>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'mobility'}
          onClick={() => setActiveTab('mobility')}
          className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
            activeTab === 'mobility'
              ? 'border-teal-700 bg-teal-700 text-white font-bold shadow-sm'
              : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-600/50'
          }`}
        >
          <Footprints className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <div className="text-sm sm:text-base font-bold">Safety &amp; SOS Help</div>
            <div className={`text-xs ${activeTab === 'mobility' ? 'text-teal-50' : 'text-slate-600'}`}>
              Stair check &amp; emergency alarm
            </div>
          </div>
        </button>
      </div>

      {activeTab === 'speech' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-4">
            <p className="text-sm sm:text-base font-bold text-teal-800">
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
                  className="min-h-[48px] rounded-2xl border-2 border-teal-200 bg-teal-50 px-3 py-3 text-sm font-bold text-teal-900 hover:bg-teal-100 transition text-center"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label htmlFor="aac-input" className="block text-sm font-semibold text-slate-800 pt-1">
              Or write your own message here (1 line per sentence):
            </label>
            <textarea
              id="aac-input"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-2xl border-2 border-slate-300 bg-white p-4 text-base sm:text-lg text-slate-900 placeholder-slate-400 focus:border-teal-700"
              placeholder="Write here..."
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label htmlFor="speech-rate" className="text-xs sm:text-sm font-semibold text-slate-700">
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
                  className="accent-teal-700"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(message)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-teal-700 px-6 py-2.5 text-sm sm:text-base font-extrabold text-white hover:bg-teal-800 transition"
                >
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                  <span>{isSpeaking && !isPaused ? 'Speaking...' : 'Speak All'}</span>
                </button>

                {isSpeaking && (
                  <>
                    <button
                      type="button"
                      onClick={togglePauseSpeech}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border-2 border-amber-500 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100"
                    >
                      {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                      <span>{isPaused ? 'Resume' : 'Pause'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopSpeaking}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border-2 border-rose-500 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-900 hover:bg-rose-100"
                    >
                      <Square className="h-4 w-4" aria-hidden="true" />
                      <span>Stop</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Line-by-Line Stepper (No repeating loops) */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-teal-800">
                  Line-by-Line Control (Line {lines.length > 0 ? safeLineIdx + 1 : 0} of {lines.length})
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeLineIdx <= 0}
                    onClick={() => speakLineAt(safeLineIdx - 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={lines.length === 0}
                    onClick={() => speakLineAt(safeLineIdx)}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Speak This Line</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeLineIdx >= lines.length - 1}
                    onClick={() => speakLineAt(safeLineIdx + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {lines.length > 0 && (
                <p className="text-xs sm:text-sm text-slate-700 bg-white rounded-xl px-3.5 py-2.5 border border-slate-200">
                  Active line: <strong className="text-slate-900">{lines[safeLineIdx]}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Voice-to-Text + Camera Lip Mirror Box */}
          <div className="lg:col-span-2 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-800">
                <Hand className="h-4 w-4" aria-hidden="true" />
                Choose Mode: Write, Speak, or Both
              </span>

              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Voice Output Mode">
                <button
                  type="button"
                  onClick={() => {
                    setVoiceMode('write');
                    voiceModeRef.current = 'write';
                  }}
                  aria-pressed={voiceMode === 'write'}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-extrabold transition border-2 shadow-sm ${
                    voiceMode === 'write'
                      ? 'border-teal-700 bg-teal-700 text-white shadow-md scale-[1.02]'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600'
                  }`}
                >
                  <PenLine className="h-5 w-5" aria-hidden="true" />
                  <span>Write Only</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVoiceMode('speak');
                    voiceModeRef.current = 'speak';
                  }}
                  aria-pressed={voiceMode === 'speak'}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-extrabold transition border-2 shadow-sm ${
                    voiceMode === 'speak'
                      ? 'border-teal-700 bg-teal-700 text-white shadow-md scale-[1.02]'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600'
                  }`}
                >
                  <Mic className="h-5 w-5" aria-hidden="true" />
                  <span>Speak Only</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVoiceMode('both');
                    voiceModeRef.current = 'both';
                  }}
                  aria-pressed={voiceMode === 'both'}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-extrabold transition border-2 shadow-sm ${
                    voiceMode === 'both'
                      ? 'border-teal-700 bg-teal-700 text-white shadow-md scale-[1.02]'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600'
                  }`}
                >
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <PenLine className="h-4 w-4" />
                    <span>+</span>
                    <Mic className="h-4 w-4" />
                  </span>
                  <span>Both</span>
                </button>
              </div>

              <p className="text-xs text-slate-600">
                {voiceMode === 'write'
                  ? 'Writes what you say into the box silently.'
                  : voiceMode === 'speak'
                  ? 'Speaks what you say aloud in a clear voice.'
                  : 'Cleans up what you say, writes it, and speaks it clearly.'}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleVoiceToText}
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                voiceInputActive
                  ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse'
                  : 'bg-teal-700 text-white hover:bg-teal-800'
              }`}
            >
              {voiceInputActive ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>
                {voiceInputActive
                  ? 'Stop Listening'
                  : voiceMode === 'write'
                  ? 'Listen & Write Now'
                  : voiceMode === 'speak'
                  ? 'Listen & Speak Now'
                  : 'Listen, Write & Speak'}
              </span>
            </button>

            <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-300 bg-slate-900 flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover scale-x-[-1] ${camActive ? 'block' : 'hidden'}`}
              />
              <canvas
                ref={canvasRef}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                  camActive ? 'block' : 'hidden'
                }`}
              />

              {!camActive && (
                <span className="px-4 text-center text-xs text-slate-300">
                  Start Camera to show hand signs (1 Finger = Water, 2 Fingers = Thanks, Fist = Medical Help, Open Hand = Speak Slowly).
                </span>
              )}
            </div>

            {camActive && (
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-teal-800 font-bold">
                  <span>{detectedZone}</span>
                  <span>Hold: {holdProgress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-teal-700 transition-all duration-100"
                    style={{ width: `${holdProgress}%` }}
                  />
                </div>
              </div>
            )}

            {camError && <p className="text-xs font-semibold text-amber-800">{camError}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                disabled={camLoading}
                onClick={toggleCamera}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-900 hover:border-teal-700 disabled:opacity-60"
              >
                {camActive ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                <span>
                  {camLoading
                    ? 'Starting AI Camera...'
                    : camActive
                    ? 'Stop Camera'
                    : 'Start Hand-Sign Camera'}
                </span>
              </button>
              {camActive && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !camPaused;
                    camPausedRef.current = next;
                    setCamPaused(next);
                    setDetectedZone(next ? 'Mirror Paused' : 'Camera Active');
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 border-amber-500 bg-amber-50 px-3.5 py-2 text-xs sm:text-sm font-bold text-amber-900 hover:bg-amber-100"
                >
                  {camPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  <span>{camPaused ? 'Resume' : 'Pause'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'captions' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm sm:text-base text-slate-700">
              Tap <strong>Start Listening</strong> and place your phone near the person speaking. Their words will appear in big letters below:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleCaptions}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition ${
                  listening
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-teal-700 text-white hover:bg-teal-800'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>{listening ? 'Stop Listening' : 'Start Listening'}</span>
              </button>
              <button
                type="button"
                onClick={runCaptionDemo}
                className="min-h-[48px] rounded-2xl border-2 border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 hover:border-teal-700"
              >
                See Example
              </button>
            </div>
          </div>

          {captionError && (
            <div role="alert" className="rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-medium text-amber-900">
              {captionError}
            </div>
          )}

          <div
            aria-live="polite"
            className="min-h-[160px] rounded-2xl border-2 border-slate-300 bg-slate-50 p-6 text-xl sm:text-2xl font-bold leading-relaxed text-slate-900"
          >
            {transcript}
          </div>
        </div>
      )}

      {activeTab === 'mobility' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Simple Daily Safety Check</h3>
            <div className="space-y-2.5">
              {[
                { key: 'ramp', label: 'Check if a ramp or lift is available' },
                { key: 'cane', label: 'Check walking stick / walker grip' },
                { key: 'stairs', label: 'Hold handrail or ask a helper on stairs' },
                { key: 'meds', label: 'Keep your emergency contact card ready' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-semibold text-slate-800 hover:border-teal-600"
                >
                  <input
                    type="checkbox"
                    checked={!!mobilityChecks[item.key]}
                    onChange={() =>
                      setMobilityChecks((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className="h-5 w-5 accent-teal-700"
                  />
                  <CheckCircle2
                    className={`h-5 w-5 shrink-0 ${
                      mobilityChecks[item.key] ? 'text-teal-700' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-rose-800">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                <h3 className="text-base font-extrabold">Emergency SOS Alarm</h3>
              </div>
              <p className="text-xs sm:text-sm text-rose-900">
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
                className="w-full rounded-xl border-2 border-rose-300 bg-white p-3 text-sm font-semibold text-slate-900"
              />
            </div>

            <button
              type="button"
              onClick={toggleSos}
              className={`min-h-[52px] w-full rounded-2xl px-5 py-3.5 text-sm sm:text-base font-extrabold transition ${
                sosActive
                  ? 'bg-rose-700 text-white animate-pulse'
                  : 'bg-rose-600 text-white hover:bg-rose-700'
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
