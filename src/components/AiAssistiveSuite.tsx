import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, GestureRecognizer, FaceLandmarker } from '@mediapipe/tasks-vision';
import {
  Volume2,
  Mic,
  MicOff,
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
  Globe,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { type LangCode, VOICE_LANGUAGES } from '../data/catalog';
import { ASSISTIVE_SCENARIOS } from '../data/scenarios';
import { classifyHandSign } from '../utils/signClassifier';
import { classifyViseme, classifyEmotion } from '../utils/visemeClassifier';

interface AiAssistiveSuiteProps {
  lang: LangCode;
  activeTab: 'speech' | 'captions' | 'mobility';
  setActiveTab: (tab: 'speech' | 'captions' | 'mobility') => void;
}

const SPEECH_LANG_MAP: Record<LangCode, string> = {
  en: 'en-US',
  hi: 'hi-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  gu: 'gu-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  es: 'es-ES',
  fr: 'fr-FR',
  ar: 'ar-SA',
  de: 'de-DE',
};

export const AiAssistiveSuite: React.FC<AiAssistiveSuiteProps> = ({
  lang,
  activeTab,
  setActiveTab,
}) => {
  // Speech Bridge (TTS + MediaPipe Body-Language Camera)
  const [voiceLangCode, setVoiceLangCode] = useState<string>(SPEECH_LANG_MAP[lang]);
  const voiceLangRef = useRef<string>(SPEECH_LANG_MAP[lang]);
  const activeVoiceLang =
    VOICE_LANGUAGES.find((v) => v.code === voiceLangCode) || VOICE_LANGUAGES[0];

  const [message, setMessage] = useState(activeVoiceLang.phrases.water);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);

  const [camActive, setCamActive] = useState(false);
  const [camLoading, setCamLoading] = useState(false);
  const [camPaused, setCamPaused] = useState(false);
  const [camExpanded, setCamExpanded] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [voiceMode, setVoiceMode] = useState<'write' | 'speak' | 'both'>('both');
  const voiceModeRef = useRef<'write' | 'speak' | 'both'>('both');
  const [scenarioFilter, setScenarioFilter] = useState<'all' | 'daily' | 'health' | 'mobility' | 'social'>('all');
  const [autoScan, setAutoScan] = useState<boolean>(false);
  const [scanIndex, setScanIndex] = useState<number>(0);
  const autoScanRef = useRef<boolean>(false);
  const scanIndexRef = useRef<number>(0);
  const [detectedZone, setDetectedZone] = useState<string>('Tap Write, Speak, or Both to open camera');
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [speechProcessing, setSpeechProcessing] = useState<boolean>(false);
  const [bodySignals, setBodySignals] = useState<{
    hand: string;
    eyes: string;
    mouth: number;
    mood: string;
  }>({ hand: '—', eyes: 'Open', mouth: 0, mood: 'Calm' });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const camBoxRef = useRef<HTMLDivElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animRef = useRef<number | null>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const camPausedRef = useRef<boolean>(false);
  const isSpeakingRef = useRef<boolean>(false);
  const lastFinalIdxRef = useRef<number>(-1);
  const lastEmittedRef = useRef<{ text: string; time: number }>({ text: '', time: 0 });
  const speechDebounceRef = useRef<number | null>(null);
  const voiceRecRef = useRef<any>(null);
  const heldGestureRef = useRef<{ name: string; since: number; frames: number; fired: boolean }>({
    name: '',
    since: 0,
    frames: 0,
    fired: false,
  });
  const eyeClosedSinceRef = useRef<{ since: number; fired: boolean }>({ since: 0, fired: false });
  const mouthTriggerRef = useRef<{ since: number; fired: boolean; relaxedAt: number }>({
    since: 0,
    fired: false,
    relaxedAt: 0,
  });
  const fingerHistoryRef = useRef<{ x: number; t: number }[]>([]);
  const headHistoryRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const lastNodShakeRef = useRef<number>(0);
  const lastMouthActiveRef = useRef<number>(0);
  const speechProcessingRef = useRef<boolean>(false);
  const spatialRef = useRef<{ shape: string; since: number; fired: boolean }>({
    shape: '',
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
    const mapped = SPEECH_LANG_MAP[lang];
    setVoiceLangCode(mapped);
    voiceLangRef.current = mapped;
    const found = VOICE_LANGUAGES.find((v) => v.code === mapped) || VOICE_LANGUAGES[0];
    setMessage(found.phrases.water);
  }, [lang]);

  const handleVoiceLangChange = (code: string) => {
    setVoiceLangCode(code);
    voiceLangRef.current = code;
    const found = VOICE_LANGUAGES.find((v) => v.code === code) || VOICE_LANGUAGES[0];
    setMessage(found.phrases.water);
    if (streamRef.current && !camPausedRef.current) {
      startLiveSpeechListener();
    }
  };

  const filteredScenarios = ASSISTIVE_SCENARIOS.filter(
    (s) => scenarioFilter === 'all' || s.category === scenarioFilter
  );

  useEffect(() => {
    autoScanRef.current = autoScan;
    if (!autoScan) return;
    const timer = window.setInterval(() => {
      setScanIndex((prev) => {
        const next = filteredScenarios.length > 0 ? (prev + 1) % filteredScenarios.length : 0;
        scanIndexRef.current = next;
        return next;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [autoScan, filteredScenarios.length]);

  const selectScannedScenario = () => {
    const item = filteredScenarios[scanIndexRef.current];
    if (!item) return;
    const text = voiceLangRef.current.startsWith('hi') ? item.hi : item.en;
    setDetectedZone(`Auto-Scan Selected: ${item.label}`);
    emitByMode(text);
  };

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

  const pickHumanVoice = (targetLang: string): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = targetLang.split('-')[0].toLowerCase();
    const candidates = voices.filter(
      (v) =>
        v.lang.toLowerCase() === targetLang.toLowerCase() ||
        v.lang.toLowerCase().startsWith(langPrefix)
    );
    if (candidates.length === 0) return null;
    return (
      candidates.find((v) => /natural|neural|online/i.test(v.name)) ||
      candidates.find((v) => /google/i.test(v.name)) ||
      candidates.find((v) => !v.localService) ||
      candidates[0]
    );
  };

  const speakText = (textToSpeak: string) => {
    if (!('speechSynthesis' in window) || !textToSpeak.trim()) {
      return;
    }
    window.speechSynthesis.cancel();
    setIsPaused(false);
    const targetLang = voiceLangRef.current;
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = targetLang;
    const bestVoice = pickHumanVoice(targetLang);
    if (bestVoice) utter.voice = bestVoice;
    utter.rate = speechRate;
    utter.pitch = 1.03;
    utter.onstart = () => {
      isSpeakingRef.current = true;
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utter.onend = () => {
      setTimeout(() => {
        isSpeakingRef.current = false;
      }, 800);
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utter.onerror = () => {
      isSpeakingRef.current = false;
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

  const getActivePhrases = () =>
    (VOICE_LANGUAGES.find((v) => v.code === voiceLangRef.current) || VOICE_LANGUAGES[0]).phrases;

  const getDailyPhraseByKey = (
    key:
      | 'hello'
      | 'bye'
      | 'water'
      | 'thanks'
      | 'ramp'
      | 'medical'
      | 'yes'
      | 'no'
      | 'okay'
      | 'call'
      | 'bathroom'
      | 'food'
      | 'calm'
      | 'iloveyou'
  ): string => {
    const p = getActivePhrases();
    const isHi = voiceLangRef.current.startsWith('hi');
    const extras: Record<'hello' | 'yes' | 'no' | 'bye' | 'okay' | 'call' | 'bathroom' | 'food' | 'calm' | 'iloveyou', string> = {
      hello: isHi
        ? 'नमस्ते! आपसे मिलकर बहुत अच्छा लगा। मैं सहारा एआई की मदद से बात कर रहा हूँ।'
        : 'Hello! It is really nice to meet you. How are you doing today?',
      yes: isHi
        ? 'जी हाँ, बिल्कुल ठीक कहा आपने — समझने के लिए धन्यवाद।'
        : 'Yes, that is right. Thank you for understanding.',
      no: isHi
        ? 'जी नहीं, अभी इसकी ज़रूरत नहीं है — धन्यवाद।'
        : 'No, thank you — I do not need that right now.',
      bye: isHi
        ? 'अलविदा, फिर मिलेंगे! अपना ध्यान रखिएगा।'
        : 'Goodbye! It was lovely talking with you, take care.',
      okay: isHi
        ? 'मैं बिल्कुल ठीक हूँ, पूछने के लिए धन्यवाद।'
        : 'I am doing fine, thank you for asking.',
      call: isHi
        ? 'कृपया मेरे परिवार या केयरगिवर को अभी कॉल कर दें।'
        : 'Could you please call my family member or caregiver?',
      bathroom: isHi
        ? 'मुझे वॉशरूम जाना है, कृपया मुझे नज़दीकी रास्ता दिखाएं।'
        : 'I need to use the washroom, could you please help me find it?',
      food: isHi
        ? 'मुझे अभी भूख लगी है, क्या मुझे थोड़ा खाना मिल सकता है?'
        : 'I am feeling hungry right now, could I please have something to eat?',
      calm: isHi
        ? 'कृपया शांत रहें और हम आराम से सम्मान के साथ बात करते हैं।'
        : 'Please stay calm so we can communicate comfortably and respectfully.',
      iloveyou: isHi
        ? 'मैं आपसे बहुत प्यार करता हूँ और आपके साथ के लिए आभारी हूँ।'
        : 'I love you, and I am truly grateful for your care and support.',
    };
    if (key in extras) {
      return extras[key as keyof typeof extras];
    }
    return (p as any)[key] || p.hello || 'Hello!';
  };

  const messageRef = useRef<string>(message);
  useEffect(() => {
    messageRef.current = message;
  }, [message]);

  const emitByMode = (text: string, allowRepeat = false) => {
    const clean = text.trim();
    if (!clean || isSpeakingRef.current) return;
    const now = Date.now();
    // Prevent accidental double-fire within 1.4s (or 8s for passive gestures)
    const cooldown = allowRepeat ? 1400 : 8000;
    if (
      lastEmittedRef.current.text === clean &&
      now - lastEmittedRef.current.time < cooldown
    ) {
      return;
    }
    lastEmittedRef.current = { text: clean, time: now };

    const mode = voiceModeRef.current;
    if (mode === 'write' || mode === 'both') {
      setMessage(clean);
    }
    if (mode === 'speak' || mode === 'both') {
      speakText(clean);
    }
  };

  // Real MediaPipe Hand + Face/Eyes/Mouth/Head Body-Language Recognition
  const startTrackingLoop = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastAiRunMs = 0;

    const loop = () => {
      if (!videoRef.current || !streamRef.current) return;
      const rec = recognizerRef.current;
      const faceRec = faceLandmarkerRef.current;
      const nowPerf = performance.now();

      // Throttle heavy AI inference to ~10 FPS (every 100ms) so native <video> stays 60fps smooth with zero stutter
      if (!camPausedRef.current && rec && video.readyState >= 2 && nowPerf - lastAiRunMs >= 100) {
        lastAiRunMs = nowPerf;
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;
        }

        const ts = nowPerf;
        const results = rec.recognizeForVideo(video, ts);
        const faceResults = faceRec ? faceRec.detectForVideo(video, ts) : null;

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw mirrored hand landmarks + key face (eyes & lips) landmarks
          ctx.save();
          ctx.scale(-1, 1);
          ctx.translate(-canvas.width, 0);

          if (results.landmarks && results.landmarks.length > 0) {
            ctx.fillStyle = '#0f766e';
            for (const hand of results.landmarks) {
              for (const pt of hand) {
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 5, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          if (faceResults?.faceLandmarks?.[0]) {
            const face = faceResults.faceLandmarks[0];
            // Key mouth & eye contour indices
            const lipIndices = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 13, 14];
            const eyeIndices = [33, 133, 159, 145, 362, 263, 386, 374];
            ctx.fillStyle = '#0284c7';
            for (const idx of lipIndices) {
              const pt = face[idx];
              if (pt) {
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 2.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.fillStyle = '#d97706';
            for (const idx of eyeIndices) {
              const pt = face[idx];
              if (pt) {
                ctx.beginPath();
                ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 2.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
          ctx.restore();

          // 1. Instant High-Certainty Sign Language Check (score >= 0.68, 320ms + 4 steady frames)
          const topGesture = results.gestures?.[0]?.[0];
          const mpGesture = topGesture && topGesture.score >= 0.68 ? topGesture.categoryName : undefined;
          const handLm = results.landmarks?.[0];
          const classified = handLm ? classifyHandSign(handLm, mpGesture) : { letter: null, dailyKey: null, label: null };

          let handLabel = handLm ? 'Hand seen' : '—';
          const matchToken = classified.dailyKey;

          if (matchToken && classified.label && !isSpeakingRef.current && !speechProcessingRef.current) {
            handLabel = classified.label;
            const now = Date.now();
            if (heldGestureRef.current.name !== matchToken) {
              heldGestureRef.current = { name: matchToken, since: now, frames: 1, fired: false };
              setHoldProgress(25);
              setDetectedZone(`Reading: ${classified.label}...`);
            } else {
              heldGestureRef.current.frames += 1;
              const elapsed = now - heldGestureRef.current.since;
              const pct = Math.min(100, Math.round((elapsed / 320) * 100));
              setHoldProgress(pct);

              if (
                elapsed >= 320 &&
                heldGestureRef.current.frames >= 4 &&
                !heldGestureRef.current.fired
              ) {
                heldGestureRef.current.fired = true;
                setDetectedZone(`Sure: ${classified.label}`);
                emitByMode(getDailyPhraseByKey(matchToken));
              }
            }
          } else if (!matchToken) {
            heldGestureRef.current = { name: '', since: 0, frames: 0, fired: false };
            setHoldProgress(0);
          }

          // 1b. Finger-Wag Side-to-Side ("No, No")
          if (handLm && !isSpeakingRef.current) {
            const now = Date.now();
            fingerHistoryRef.current.push({ x: handLm[8].x, t: now });
            fingerHistoryRef.current = fingerHistoryRef.current.filter((p) => now - p.t < 750);
            if (
              classified.dailyKey === 'water' &&
              fingerHistoryRef.current.length >= 5 &&
              now - lastNodShakeRef.current > 2500
            ) {
              const xs = fingerHistoryRef.current.map((p) => p.x);
              if (Math.max(...xs) - Math.min(...xs) > 0.1) {
                lastNodShakeRef.current = now;
                fingerHistoryRef.current = [];
                heldGestureRef.current = { name: '', since: 0, frames: 0, fired: false };
                setDetectedZone('Finger Wag -> No');
                emitByMode(getDailyPhraseByKey('no'));
              }
            }
          } else {
            fingerHistoryRef.current = [];
          }

          // 2. Face: Eye-Hold (1.2s), Quiet Head Nod (Yes) / Shake (No), Viseme & Emotion
          let eyeStatus = 'Open';
          let mouthPct = 0;
          let moodLabel = 'Calm';

          if (faceResults?.faceBlendshapes?.[0]?.categories) {
            const cats = faceResults.faceBlendshapes[0].categories;
            const getScore = (name: string) =>
              cats.find((c) => c.categoryName === name)?.score ?? 0;

            moodLabel = classifyEmotion(getScore);

            const blinkL = getScore('eyeBlinkLeft');
            const blinkR = getScore('eyeBlinkRight');
            const jawOpen = getScore('jawOpen');
            mouthPct = Math.min(100, Math.round(jawOpen * 160));
            const now = Date.now();
            if (jawOpen > 0.12) {
              lastMouthActiveRef.current = now;
            }

            if (blinkL > 0.68 && blinkR > 0.68 && !speechProcessingRef.current) {
              eyeStatus = 'Eyes Closed...';
              if (eyeClosedSinceRef.current.since === 0) {
                eyeClosedSinceRef.current = { since: now, fired: false };
              } else if (
                now - eyeClosedSinceRef.current.since >= (autoScanRef.current ? 750 : 1200) &&
                !eyeClosedSinceRef.current.fired
              ) {
                eyeClosedSinceRef.current.fired = true;
                eyeStatus = 'Eye-Hold Signal!';
                if (autoScanRef.current) {
                  selectScannedScenario();
                } else {
                  setDetectedZone('Eye-Hold -> Need Help');
                  emitByMode(QUICK_PHRASE_EYE_HELP());
                }
              }
            } else {
              eyeClosedSinceRef.current = { since: 0, fired: false };
            }

            // Live Viseme + Silent Mouth-to-Speak Trigger:
            // Lowered threshold (jawOpen >= 0.13 for 180ms) so subtle silent lip movement triggers reliably
            const viseme = classifyViseme(getScore);
            if (viseme.code !== 'REST' && !matchToken && !speechProcessingRef.current) {
              setDetectedZone(`Lips: ${viseme.label}`);
            }

            if (jawOpen >= 0.13 && !matchToken && !speechProcessingRef.current && !isSpeakingRef.current) {
              if (!mouthTriggerRef.current.fired) {
                if (mouthTriggerRef.current.since === 0) {
                  mouthTriggerRef.current = { since: now, fired: false, relaxedAt: 0 };
                } else if (now - mouthTriggerRef.current.since >= 180) {
                  mouthTriggerRef.current.fired = true;
                  const activeText = messageRef.current.trim() || getActivePhrases().hello || 'Hello!';
                  setDetectedZone(`Mouth Moving -> Speaking`);
                  emitByMode(activeText, true);
                }
              }
            } else if (jawOpen < 0.07) {
              if (mouthTriggerRef.current.relaxedAt === 0) {
                mouthTriggerRef.current.relaxedAt = now;
              } else if (now - mouthTriggerRef.current.relaxedAt >= 200) {
                mouthTriggerRef.current = { since: 0, fired: false, relaxedAt: 0 };
              }
            } else {
              mouthTriggerRef.current.relaxedAt = 0;
            }

            // Deliberate Head Nod (Yes) / Head Shake (No) only when Auto-Scan is ON (prevents stray Yes/No while sitting/talking)
            const nosePt = faceResults?.faceLandmarks?.[0]?.[1];
            if (
              nosePt &&
              autoScanRef.current &&
              jawOpen < 0.1 &&
              !isSpeakingRef.current &&
              !speechProcessingRef.current
            ) {
              headHistoryRef.current.push({ x: nosePt.x, y: nosePt.y, t: now });
              headHistoryRef.current = headHistoryRef.current.filter((p) => now - p.t < 850);
              if (headHistoryRef.current.length >= 6 && now - lastNodShakeRef.current > 3500) {
                const xs = headHistoryRef.current.map((p) => p.x);
                const ys = headHistoryRef.current.map((p) => p.y);
                const dx = Math.max(...xs) - Math.min(...xs);
                const dy = Math.max(...ys) - Math.min(...ys);
                if (dy > 0.115 && dy > dx * 2.0) {
                  lastNodShakeRef.current = now;
                  headHistoryRef.current = [];
                  selectScannedScenario();
                }
              }
            } else {
              headHistoryRef.current = [];
            }

            // Spatial Body-Language: Thumb-to-Mouth (Drink Water), Fingers-to-Mouth (Eat Food), Hand-to-Ear (Music)
            const face = faceResults?.faceLandmarks?.[0];
            if (face && handLm && !isSpeakingRef.current) {
              const hx = handLm[8].x;
              const hy = handLm[8].y;
              const tx = handLm[4].x;
              const ty = handLm[4].y;
              const mouthPt = face[13];
              const earL = face[234];
              const earR = face[454];

              const thumbNearMouth =
                mouthPt &&
                Math.hypot(tx - mouthPt.x, ty - mouthPt.y) < 0.12 &&
                Math.hypot(hx - mouthPt.x, hy - mouthPt.y) > 0.12;
              const nearMouth =
                mouthPt && Math.hypot(hx - mouthPt.x, hy - mouthPt.y) < 0.13;
              const nearEar =
                (earL && Math.hypot(hx - earL.x, hy - earL.y) < 0.14) ||
                (earR && Math.hypot(hx - earR.x, hy - earR.y) < 0.14);

              const isHi = voiceLangRef.current.startsWith('hi');
              let spatialKey = '';
              let spatialText = '';
              if (thumbNearMouth) {
                spatialKey = 'Thumb to Mouth (Drink Water)';
                spatialText = isHi ? 'मुझे पानी पीना है, कृपया पानी दें।' : 'I need water, please.';
              } else if (nearMouth) {
                spatialKey = 'Hand near Mouth (Hungry / Eat)';
                spatialText = isHi
                  ? 'मुझे कुछ खाने का मन कर रहा है, कृपया खाना दें।'
                  : 'I feel like eating something, could I have some food?';
              } else if (nearEar) {
                spatialKey = 'Hand near Ear (Listen to Music)';
                spatialText = isHi
                  ? 'मेरा गाने सुनने का मन कर रहा है, कृपया म्यूज़िक चला दें।'
                  : 'I would like to listen to some music, please.';
              } else if (
                mouthPt &&
                hy > mouthPt.y + 0.16 &&
                Math.abs(hx - mouthPt.x) < 0.14 &&
                handLm[8].y > handLm[6].y
              ) {
                spatialKey = 'Pointing to Chest (Me / I)';
                spatialText = isHi
                  ? 'मैं अपनी बात कह रहा हूँ, कृपया ध्यान से सुनें।'
                  : 'I am talking about myself — please listen to what I need.';
              }

              if (spatialKey) {
                if (spatialRef.current.shape !== spatialKey) {
                  spatialRef.current = { shape: spatialKey, since: now, fired: false };
                } else if (
                  now - spatialRef.current.since >= 550 &&
                  !spatialRef.current.fired
                ) {
                  spatialRef.current.fired = true;
                  setDetectedZone(spatialKey);
                  emitByMode(spatialText);
                }
              } else {
                spatialRef.current = { shape: '', since: 0, fired: false };
              }
            }
          }

          setBodySignals({ hand: handLabel, eyes: eyeStatus, mouth: mouthPct, mood: moodLabel });
      }
      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);
  };

  const QUICK_PHRASE_EYE_HELP = () => getActivePhrases().attention;

  const startLiveSpeechListener = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      voiceRecRef.current?.stop();
    } catch {
      // ignore
    }
    lastFinalIdxRef.current = -1;
    const rec = new SpeechRec();
    rec.lang = voiceLangRef.current;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event: any) => {
      if (camPausedRef.current || isSpeakingRef.current) return;

      const idx = event.results.length - 1;
      const lastRes = event.results[idx];
      const alt = lastRes?.[0];
      const spoken = (alt?.transcript || '').trim();
      const conf = typeof alt?.confidence === 'number' ? alt.confidence : 1;
      if (!spoken) return;
      const formatted = spoken.charAt(0).toUpperCase() + spoken.slice(1);

      const commitSpoken = () => {
        if (idx <= lastFinalIdxRef.current) return;
        lastFinalIdxRef.current = idx;
        speechProcessingRef.current = false;
        setSpeechProcessing(false);
        // Only auto-speak when confident; otherwise write/display cleanly without guessing aloud
        if (lastRes.isFinal && conf > 0 && conf < 0.65) {
          setDetectedZone(`Low confidence ("${formatted}") — please repeat clearly`);
          return;
        }
        setDetectedZone(`Understood: "${formatted}"`);
        const mode = voiceModeRef.current;
        if (mode === 'write' || mode === 'both') {
          setMessage(formatted);
        }
        if (mode === 'speak' || mode === 'both') {
          speakText(formatted);
        }
      };

      if (speechDebounceRef.current) {
        window.clearTimeout(speechDebounceRef.current);
      }

      if (!lastRes.isFinal) {
        speechProcessingRef.current = true;
        setSpeechProcessing(true);
        setDetectedZone(`Listening: "${formatted}..."`);
        // Wait 1100ms of silence so user can speak complete sentences naturally without word-by-word cutoffs
        speechDebounceRef.current = window.setTimeout(commitSpoken, 1100);
        return;
      }

      commitSpoken();
    };
    rec.onerror = () => {
      speechProcessingRef.current = false;
      setSpeechProcessing(false);
    };
    rec.onend = () => {
      speechProcessingRef.current = false;
      setSpeechProcessing(false);
      lastFinalIdxRef.current = -1;
      if (streamRef.current && !camPausedRef.current) {
        try {
          rec.start();
        } catch {
          // ignore
        }
      }
    };
    try {
      rec.start();
      voiceRecRef.current = rec;
    } catch {
      // ignore
    }
  };

  const openCameraInMode = async (mode: 'write' | 'speak' | 'both') => {
    setVoiceMode(mode);
    voiceModeRef.current = mode;

    // Unlock browser speechSynthesis inside direct user click so requestAnimationFrame triggers are never blocked
    if ('speechSynthesis' in window) {
      try {
        const unlock = new SpeechSynthesisUtterance(' ');
        unlock.volume = 0;
        window.speechSynthesis.speak(unlock);
      } catch {
        // ignore
      }
    }

    // If camera is already active, just switch mode and unpause
    if (camActive) {
      camPausedRef.current = false;
      setCamPaused(false);
      setDetectedZone(`Mode: ${mode === 'write' ? 'Write Now' : mode === 'speak' ? 'Speak Now' : 'Both'} — Ready`);
      return;
    }

    if (camLoading) return;
    setCamError(null);
    setCamLoading(true);
    setDetectedZone('Opening Camera...');

    try {
      // 1. Open webcam FIRST with universal fallback (works on HD, budget, and older USB webcams)
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      camPausedRef.current = false;
      setCamPaused(false);
      setCamActive(true);
      setCamLoading(false);
      startLiveSpeechListener();

      // 2. Load AI Hand + Face models asynchronously while camera is already live
      if (!recognizerRef.current || !faceLandmarkerRef.current) {
        setDetectedZone('Camera Live! Loading AI Reader...');
        const vision = await FilesetResolver.forVisionTasks('./wasm');
        if (!recognizerRef.current) {
          try {
            recognizerRef.current = await GestureRecognizer.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath:
                  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
                delegate: 'GPU',
              },
              runningMode: 'VIDEO',
              numHands: 1,
              minHandDetectionConfidence: 0.4,
              minHandPresenceConfidence: 0.4,
              minTrackingConfidence: 0.4,
            });
          } catch {
            recognizerRef.current = await GestureRecognizer.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath:
                  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
                delegate: 'CPU',
              },
              runningMode: 'VIDEO',
              numHands: 1,
              minHandDetectionConfidence: 0.4,
              minHandPresenceConfidence: 0.4,
              minTrackingConfidence: 0.4,
            });
          }
        }
        if (!faceLandmarkerRef.current) {
          try {
            faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath:
                  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
                delegate: 'GPU',
              },
              outputFaceBlendshapes: true,
              runningMode: 'VIDEO',
              numFaces: 1,
              minFaceDetectionConfidence: 0.4,
              minFacePresenceConfidence: 0.4,
              minTrackingConfidence: 0.4,
            });
          } catch {
            faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
              baseOptions: {
                modelAssetPath:
                  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
                delegate: 'CPU',
              },
              outputFaceBlendshapes: true,
              runningMode: 'VIDEO',
              numFaces: 1,
              minFaceDetectionConfidence: 0.4,
              minFacePresenceConfidence: 0.4,
              minTrackingConfidence: 0.4,
            });
          }
        }
      }

      setDetectedZone('AI Ready — Move mouth, show hand sign, or speak');
      startTrackingLoop();
    } catch {
      setCamLoading(false);
      setCamError('Please allow camera permission so Sahara AI can see your hand signs & mouth.');
    }
  };

  const toggleMaximizeCamera = async () => {
    const el = camBoxRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      setCamExpanded(false);
    } else if (el.requestFullscreen) {
      try {
        await el.requestFullscreen();
        setCamExpanded(true);
      } catch {
        setCamExpanded((v) => !v);
      }
    } else {
      setCamExpanded((v) => !v);
    }
  };

  const stopCamera = () => {
    camPausedRef.current = true;
    isSpeakingRef.current = false;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setSpeechProcessing(false);
    try {
      voiceRecRef.current?.abort?.();
      voiceRecRef.current?.stop?.();
    } catch {
      // ignore
    }
    voiceRecRef.current = null;
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    heldGestureRef.current = { name: '', since: 0, frames: 0, fired: false };
    setCamActive(false);
    setCamPaused(false);
    setHoldProgress(0);
    setDetectedZone('Tap Write, Speak, or Both to open camera');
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
    rec.lang = voiceLangRef.current;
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                <Globe className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <label htmlFor="voice-lang-select">Which language to speak &amp; write in?</label>
              </div>
              <select
                id="voice-lang-select"
                value={voiceLangCode}
                onChange={(e) => handleVoiceLangChange(e.target.value)}
                className="rounded-xl border-2 border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-900 focus:border-teal-700"
              >
                <optgroup label="Indian Languages">
                  {VOICE_LANGUAGES.filter((v) => v.group === 'India').map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Global Languages">
                  {VOICE_LANGUAGES.filter((v) => v.group === 'Global').map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm sm:text-base font-bold text-teal-800">
                Tap any everyday situation below to speak immediately:
              </p>
              <div className="flex flex-wrap gap-1 items-center">
                {(['all', 'daily', 'health', 'mobility', 'social'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setScenarioFilter(cat);
                      setScanIndex(0);
                      scanIndexRef.current = 0;
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                      scenarioFilter === cat
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAutoScan((v) => !v)}
                  aria-pressed={autoScan}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition border ${
                    autoScan
                      ? 'border-amber-600 bg-amber-500 text-slate-950 animate-pulse'
                      : 'border-teal-700 bg-white text-teal-800 hover:bg-teal-50'
                  }`}
                >
                  {autoScan ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>Auto-Scan</span>
                </button>
              </div>
            </div>

            {autoScan && (
              <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2">
                Auto-Scan Active: Hold eyes closed (0.75s) or nod your head when your needed option is highlighted!
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[210px] overflow-y-auto pr-1">
              {filteredScenarios.map((s, idx) => {
                const text = voiceLangCode.startsWith('hi') ? s.hi : s.en;
                const isScanned = autoScan && idx === scanIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setMessage(text);
                      speakText(text);
                    }}
                    className={`min-h-[44px] rounded-2xl border-2 px-3 py-2 text-xs sm:text-sm font-bold transition text-center ${
                      isScanned
                        ? 'border-amber-500 bg-amber-100 text-slate-950 ring-2 ring-amber-500 scale-[1.03]'
                        : 'border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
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

          {/* Direct Camera + Mode Controls (Click Write Now, Speak Now, or Both -> Camera Opens Immediately) */}
          <div className="lg:col-span-2 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-800">
                <Hand className="h-4 w-4" aria-hidden="true" />
                Tap Any Mode to Open Camera:
              </span>

              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Camera Gesture Mode">
                <button
                  type="button"
                  disabled={camLoading}
                  onClick={() => openCameraInMode('write')}
                  aria-pressed={camActive && voiceMode === 'write'}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-extrabold transition border-2 shadow-sm ${
                    voiceMode === 'write'
                      ? 'border-teal-700 bg-teal-700 text-white shadow-md scale-[1.02]'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600'
                  }`}
                >
                  <PenLine className="h-5 w-5" aria-hidden="true" />
                  <span>Write Now</span>
                </button>

                <button
                  type="button"
                  disabled={camLoading}
                  onClick={() => openCameraInMode('speak')}
                  aria-pressed={camActive && voiceMode === 'speak'}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-extrabold transition border-2 shadow-sm ${
                    voiceMode === 'speak'
                      ? 'border-teal-700 bg-teal-700 text-white shadow-md scale-[1.02]'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600'
                  }`}
                >
                  <Mic className="h-5 w-5" aria-hidden="true" />
                  <span>Speak Now</span>
                </button>

                <button
                  type="button"
                  disabled={camLoading}
                  onClick={() => openCameraInMode('both')}
                  aria-pressed={camActive && voiceMode === 'both'}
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
                {camLoading
                  ? 'Opening camera & AI hand reader...'
                  : voiceMode === 'write'
                  ? 'Write Now: Camera reads your hand sign and writes it silently.'
                  : voiceMode === 'speak'
                  ? 'Speak Now: Camera reads your hand sign and speaks it aloud.'
                  : 'Both: Camera reads your hand sign, writes it, and speaks it.'}
              </p>
            </div>

            <div
              ref={camBoxRef}
              className={`relative overflow-hidden rounded-xl border border-slate-300 bg-slate-900 flex items-center justify-center ${
                camExpanded ? 'fixed inset-4 z-50 rounded-2xl shadow-2xl' : 'aspect-video'
              }`}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover scale-x-[-1] brightness-110 contrast-105 ${camActive ? 'block' : 'hidden'}`}
              />
              <canvas
                ref={canvasRef}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                  camActive ? 'block' : 'hidden'
                }`}
              />

              {/* Top-Right Maximize / Exit Fullscreen Button */}
              <button
                type="button"
                onClick={toggleMaximizeCamera}
                aria-label={camExpanded ? 'Exit Fullscreen' : 'Maximize Camera'}
                title={camExpanded ? 'Exit Fullscreen' : 'Maximize Camera'}
                className="absolute right-2.5 top-2.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950/75 text-white border border-white/25 hover:bg-teal-700 transition"
              >
                {camExpanded ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              {!camActive && (
                <span className="px-4 text-center text-xs text-slate-300">
                  {camLoading
                    ? 'Starting Camera...'
                    : 'Tap Write Now, Speak Now, or Both above — the camera will open right here.'}
                </span>
              )}
            </div>

            {/* Fixed-height status & controls so camera position never jumps */}
            <div className="space-y-2 text-xs min-h-[155px] flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-teal-800 font-bold gap-2">
                  <span className="truncate">{detectedZone}</span>
                  <span className="shrink-0">
                    {speechProcessing ? 'Listening...' : camActive ? `Hold: ${holdProgress}%` : ''}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      speechProcessing ? 'w-2/3 bg-teal-600 animate-pulse' : 'bg-teal-700'
                    }`}
                    style={speechProcessing ? undefined : { width: `${holdProgress}%` }}
                  />
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1 text-[11px]">
                  <div className="rounded-lg bg-white border border-slate-200 px-1.5 py-1 text-center">
                    <span className="block text-slate-500">Hand</span>
                    <strong className="text-slate-900 truncate block">{bodySignals.hand}</strong>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 px-1.5 py-1 text-center">
                    <span className="block text-slate-500">Eyes</span>
                    <strong className="text-slate-900 truncate block">{bodySignals.eyes}</strong>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 px-1.5 py-1 text-center">
                    <span className="block text-slate-500">Mouth</span>
                    <strong className="text-slate-900">{bodySignals.mouth}%</strong>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 px-1.5 py-1 text-center">
                    <span className="block text-slate-500">Mood</span>
                    <strong className="text-teal-800 truncate block">{bodySignals.mood}</strong>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug pt-0.5">
                  <strong>Smart Signs (Hold 0.5s):</strong> Open Hand = Hello • Thumbs Up/Down = Yes/No • 1 = Water • 2 = Thanks • 3 = Lift • 4 = Washroom • Hand at Mouth = Food • Hand at Ear = Music • Fist = Medical • Hold Eyes 1.2s = Help
                </p>
              </div>

              {camError && <p className="text-xs font-semibold text-amber-800">{camError}</p>}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={!camActive}
                  onClick={() => {
                    const next = !camPaused;
                    camPausedRef.current = next;
                    setCamPaused(next);
                    setDetectedZone(next ? 'Camera Paused' : 'Listening & Watching...');
                  }}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-amber-500 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-40"
                >
                  {camPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  <span>{camPaused ? 'Resume' : 'Pause'}</span>
                </button>
                <button
                  type="button"
                  disabled={!camActive}
                  onClick={stopCamera}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-rose-500 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-900 hover:bg-rose-100 disabled:opacity-40"
                >
                  <CameraOff className="h-4 w-4" />
                  <span>Stop</span>
                </button>
              </div>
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

            <div className="flex flex-wrap gap-2">
              <a
                href="tel:108"
                className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-700 px-4 py-3 text-sm font-extrabold text-white hover:bg-rose-800 transition"
              >
                <span>Call 108 Ambulance</span>
              </a>
              <a
                href="tel:112"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border-2 border-rose-600 bg-white px-4 py-3 text-sm font-extrabold text-rose-700 hover:bg-rose-100 transition"
              >
                <span>112</span>
              </a>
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
