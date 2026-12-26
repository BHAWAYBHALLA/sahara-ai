import React, { useEffect, useState, useRef } from 'react';
import { PhoneCall, AlertTriangle, X, MapPin, Volume2, VolumeX } from 'lucide-react';

export const MedicalPreloader: React.FC<{ onOpenTools?: () => void }> = ({ onOpenTools }) => {
  const [loading, setLoading] = useState(true);
  const [sosOpen, setSosOpen] = useState(false);
  const [sirenOn, setSirenOn] = useState(false);
  const sirenIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 1450);
    return () => {
      window.clearTimeout(t);
      if (sirenIntervalRef.current) window.clearInterval(sirenIntervalRef.current);
    };
  }, []);

  const playBeep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920, ctx.currentTime);
        osc.frequency.setValueAtTime(680, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.32, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch {
      // Ignore audio errors if blocked
    }
  };

  const toggleSiren = () => {
    if (sirenOn) {
      if (sirenIntervalRef.current) {
        window.clearInterval(sirenIntervalRef.current);
        sirenIntervalRef.current = null;
      }
      setSirenOn(false);
    } else {
      playBeep();
      sirenIntervalRef.current = window.setInterval(playBeep, 550);
      setSirenOn(true);
    }
  };

  const triggerSosBeep = () => {
    setSosOpen((prev) => !prev);
    playBeep();
  };

  return (
    <>
      {loading && (
        <div
          role="status"
          aria-label="Loading Sahara AI Medical Portal"
          className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center bg-transparent"
        >
          <svg
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
            className="h-44 w-44 sm:h-52 sm:w-52 drop-shadow-[0_10px_24px_rgba(15,118,110,0.28)]"
          >
            {/* Outer Medical Cross Outline (gradually draws itself, zero background) */}
            <path
              d="M62 20 H98 V62 H140 V98 H98 V140 H62 V98 H20 V62 H62 Z"
              stroke="#0f766e"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="sahara-draw-path"
            />
            {/* Inner Doctor Pulse / Stethoscope Line */}
            <path
              d="M34 80 H58 L69 56 L81 104 L92 70 L101 80 H126"
              stroke="#0d9488"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="sahara-draw-path-delayed"
            />
          </svg>
        </div>
      )}

      {/* 1. 3D Road Scene: Left Pickup Clinic (with Patient & Stretcher) -> Driving 3D Ambulance -> Right Main Hospital */}
      {!loading && (
        <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none overflow-hidden h-24 flex items-end">
          {/* 3D Perspective Asphalt Road + Dashed Markings */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-b from-slate-600 via-slate-700 to-slate-900 border-t-2 border-slate-400 shadow-inner"
          >
            <div className="mt-3.5 h-0.5 w-full border-t-2 border-dashed border-amber-300/80" />
          </div>

          {/* Left Side Hospital + Patient Boarding Stretcher */}
          <svg
            viewBox="0 0 110 72"
            className="absolute bottom-2 left-1 sm:left-3 h-16 w-24 z-10 drop-shadow-md"
            aria-hidden="true"
          >
            {/* 3D Clinic Building */}
            <polygon points="8,18 22,10 66,10 54,18" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
            <rect x="8" y="18" width="46" height="46" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
            <polygon points="54,18 66,10 66,56 54,64" fill="#e2e8f0" stroke="#334155" strokeWidth="1.2" />
            {/* Red Cross Sign */}
            <rect x="24" y="23" width="14" height="12" rx="2" fill="#fee2e2" />
            <path d="M29.5 25 H32.5 V27.5 H35 V30.5 H32.5 V33 H29.5 V30.5 H27 V27.5 H29.5 Z" fill="#e11d48" />
            {/* Clinic Door */}
            <rect x="23" y="42" width="16" height="22" rx="1.5" fill="#0f766e" />
            {/* Caretaker rolling Patient on Stretcher into Ambulance */}
            <g className="stretcher-load-anim">
              <circle cx="62" cy="44" r="3.2" fill="#0f766e" />
              <line x1="62" y1="48" x2="62" y2="59" stroke="#0f766e" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="62" y1="51" x2="70" y2="53" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
              <rect x="68" y="53" width="22" height="3.5" rx="1.5" fill="#e11d48" />
              <circle cx="73" cy="50" r="2.6" fill="#f59e0b" />
              <line x1="71" y1="57" x2="71" y2="63" stroke="#334155" strokeWidth="1.8" />
              <line x1="87" y1="57" x2="87" y2="63" stroke="#334155" strokeWidth="1.8" />
            </g>
          </svg>

          {/* Right Side Main Hospital (Right in the bottom-right corner) */}
          <svg
            viewBox="0 0 110 76"
            className="absolute bottom-2 right-1 sm:right-2 h-16 w-24 z-10 drop-shadow-md"
            aria-hidden="true"
          >
            {/* 3D Hospital Building */}
            <polygon points="12,16 26,8 78,8 64,16" fill="#99f6e4" stroke="#0f766e" strokeWidth="1.2" />
            <rect x="12" y="16" width="52" height="52" fill="#ffffff" stroke="#0f766e" strokeWidth="1.6" />
            <polygon points="64,16 78,8 78,60 64,68" fill="#cbd5e1" stroke="#0f766e" strokeWidth="1.2" />
            {/* HOSPITAL Label & Red Cross */}
            <rect x="16" y="20" width="44" height="10" rx="2" fill="#0f766e" />
            <text x="38" y="27.2" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="900" fontFamily="sans-serif">
              HOSPITAL
            </text>
            <path d="M35.5 34 H40.5 V37 H43.5 V42 H40.5 V45 H35.5 V42 H32.5 V37 H35.5 Z" fill="#e11d48" />
            {/* Glowing Emergency Entrance */}
            <rect x="27" y="49" width="22" height="19" rx="2" fill="#fef08a" stroke="#0f766e" strokeWidth="1.5" />
            {/* Nurse & Stretcher Unloading Patient into Hospital Entrance */}
            <circle cx="8" cy="49" r="3" fill="#0f766e" />
            <line x1="8" y1="52" x2="8" y2="63" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" />
            <g className="stretcher-unload-anim">
              <rect x="10" y="56" width="20" height="3.5" rx="1.5" fill="#e11d48" />
              <circle cx="15" cy="53" r="2.5" fill="#f59e0b" />
              <line x1="13" y1="60" x2="13" y2="65" stroke="#334155" strokeWidth="1.6" />
              <line x1="27" y1="60" x2="27" y2="65" stroke="#334155" strokeWidth="1.6" />
            </g>
          </svg>

          <a
            href="tel:108"
            title="Tap to Call 108 Ambulance"
            aria-label="Call 108 Ambulance"
            className="pointer-events-auto inline-block ambulance-cruise relative z-20 mb-2 drop-shadow-[0_10px_14px_rgba(15,23,42,0.35)]"
          >
            <svg
              viewBox="0 0 215 86"
              className="h-16 w-40 sm:h-20 sm:w-48 ambulance-drive"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="vanBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="72%" stopColor="#f1f5f9" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
                <linearGradient id="vanRoof" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
                <linearGradient id="cabGlass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#99f6e4" />
                  <stop offset="100%" stopColor="#0f766e" />
                </linearGradient>
                <linearGradient id="headlightBeam" x1="0" y1="0.5" x2="1" y2="0.5">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.92" />
                  <stop offset="55%" stopColor="#fde047" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Ground 3D Shadow */}
              <ellipse cx="90" cy="80" rx="76" ry="5" fill="rgba(15,23,42,0.22)" />

              {/* Bright Glowing Front Headlight Beam */}
              <polygon points="164,50 215,36 215,72 164,57" fill="url(#headlightBeam)" className="animate-pulse" />

              {/* 3D Roof Bevel */}
              <path d="M18 16 L28 11 H112 L106 16 Z" fill="url(#vanRoof)" stroke="#94a3b8" strokeWidth="1" />

              {/* Siren Beacon (Red/Blue 3D Lightbar + Glow) */}
              <circle cx="88" cy="8" r="8" fill="rgba(225,29,72,0.28)" className="animate-ping" />
              <rect x="82" y="5" width="12" height="7" rx="2.5" fill="#e11d48" className="animate-pulse" />
              <rect x="94" y="5" width="10" height="7" rx="2.5" fill="#0284c7" className="animate-pulse" />

              {/* Main 3D Van Body */}
              <path
                d="M12 20 C12 17 14.5 15 17.5 15 H110 L134 31 H158 C163 31 166 35 166 40 V63 C166 66 164 68 161 68 H16 C13.5 68 12 66 12 63 Z"
                fill="url(#vanBody)"
                stroke="#334155"
                strokeWidth="2.2"
              />

              {/* Red Emergency Stripe */}
              <rect x="13" y="42" width="108" height="13" fill="#e11d48" />
              <text
                x="67"
                y="51"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="8.8"
                fontWeight="900"
                letterSpacing="0.8"
                fontFamily="sans-serif"
              >
                AMBULANCE 108
              </text>

              {/* Medical Cross Emblem */}
              <rect x="24" y="21" width="14" height="14" rx="3" fill="#f0fdfa" stroke="#0f766e" strokeWidth="1.2" />
              <path d="M29.5 23.5 H32.5 V26.5 H35.5 V29.5 H32.5 V32.5 H29.5 V29.5 H26.5 V26.5 H29.5 Z" fill="#e11d48" />

              {/* 3D Cab Windshield & Side Mirror */}
              <path d="M114 19 H129 L144 33 H114 Z" fill="url(#cabGlass)" stroke="#1e293b" strokeWidth="1.8" />
              <rect x="132" y="34" width="5" height="9" rx="1.5" fill="#1e293b" />

              {/* Glowing Front Headlight & Flashing Blinker */}
              <rect x="158" y="48" width="8" height="9" rx="2.5" fill="#fef08a" stroke="#eab308" strokeWidth="1.2" />
              <circle cx="163" cy="43" r="3" fill="#f59e0b" className="animate-ping" />
              <circle cx="163" cy="43" r="2.2" fill="#fbbf24" />
              <rect x="10" y="62" width="158" height="6" rx="3" fill="#334155" />

              {/* Rear 3D Spinning Wheel */}
              <g style={{ transformOrigin: '44px 68px' }} className="animate-spin">
                <circle cx="44" cy="68" r="12" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                <circle cx="44" cy="68" r="5.5" fill="#cbd5e1" />
                <line x1="44" y1="57" x2="44" y2="79" stroke="#64748b" strokeWidth="1.8" />
                <line x1="33" y1="68" x2="55" y2="68" stroke="#64748b" strokeWidth="1.8" />
              </g>

              {/* Front 3D Spinning Wheel */}
              <g style={{ transformOrigin: '134px 68px' }} className="animate-spin">
                <circle cx="134" cy="68" r="12" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                <circle cx="134" cy="68" r="5.5" fill="#cbd5e1" />
                <line x1="134" y1="57" x2="134" y2="79" stroke="#64748b" strokeWidth="1.8" />
                <line x1="123" y1="68" x2="145" y2="68" stroke="#64748b" strokeWidth="1.8" />
              </g>
            </svg>
          </a>
        </div>
      )}

      {/* 2. Floating Red SOS Button (right-middle edge, freeing bottom-right corner for Hospital) */}
      {!loading && (
        <div className="fixed right-3 sm:right-4 top-1/2 -translate-y-1/2 z-[60] flex flex-col items-end gap-2.5 pointer-events-auto">
          {sosOpen && (
            <div
              role="dialog"
              aria-label="Emergency SOS Options"
              className="w-64 rounded-2xl border-2 border-rose-200 bg-white p-3.5 shadow-2xl space-y-2"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-rose-700">
                  Emergency SOS Help
                </span>
                <button
                  type="button"
                  onClick={() => setSosOpen(false)}
                  aria-label="Close SOS menu"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={toggleSiren}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
                  sirenOn
                    ? 'bg-amber-500 text-white animate-pulse'
                    : 'bg-rose-600 text-white hover:bg-rose-700'
                }`}
              >
                <span>{sirenOn ? 'Stop SOS Siren Sound' : 'Play Loud SOS Siren'}</span>
                {sirenOn ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <a
                href="tel:112"
                className="flex w-full items-center justify-between rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-extrabold text-rose-800 hover:bg-rose-100"
              >
                <span>Call 112 (Emergency)</span>
                <PhoneCall className="h-4 w-4" />
              </a>
              <a
                href="tel:108"
                className="flex w-full items-center justify-between rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-extrabold text-rose-800 hover:bg-rose-100"
              >
                <span>Call 108 (Ambulance)</span>
                <PhoneCall className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSosOpen(false);
                  onOpenTools?.();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Open GPS &amp; Health Tools</span>
                <MapPin className="h-4 w-4 text-teal-700" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={triggerSosBeep}
            aria-label="Emergency SOS"
            className="flex items-center gap-2 rounded-full bg-rose-600 px-5 py-3.5 text-sm font-black tracking-wide text-white shadow-xl shadow-rose-600/35 ring-4 ring-white hover:bg-rose-700 active:scale-95 transition"
          >
            <AlertTriangle className="h-5 w-5 animate-pulse" aria-hidden="true" />
            <span>SOS</span>
          </button>
        </div>
      )}
    </>
  );
};
