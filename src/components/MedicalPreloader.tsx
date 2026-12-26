import React, { useEffect, useState } from 'react';
import { PhoneCall, AlertTriangle, X, MapPin } from 'lucide-react';

export const MedicalPreloader: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [sosOpen, setSosOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 1450);
    return () => window.clearTimeout(t);
  }, []);

  const triggerSosBeep = () => {
    setSosOpen((prev) => !prev);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch {
      // Ignore audio errors if blocked
    }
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

      {/* Floating Animated Ambulance Van + SOS (bottom-center) */}
      {!loading && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2">
          {sosOpen && (
            <div
              role="dialog"
              aria-label="Emergency SOS Options"
              className="w-64 rounded-2xl border-2 border-rose-200 bg-white p-3.5 shadow-2xl space-y-2"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-rose-700">
                  Emergency Ambulance &amp; SOS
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
              <a
                href="tel:108"
                className="flex w-full items-center justify-between rounded-xl bg-rose-600 px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-rose-700"
              >
                <span>Call 108 (Ambulance)</span>
                <PhoneCall className="h-4 w-4" />
              </a>
              <a
                href="tel:112"
                className="flex w-full items-center justify-between rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-extrabold text-rose-800 hover:bg-rose-100"
              >
                <span>Call 112 (Emergency SOS)</span>
                <PhoneCall className="h-4 w-4" />
              </a>
              <a
                href="#workspace-area"
                onClick={() => setSosOpen(false)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Open Portal Tools</span>
                <MapPin className="h-4 w-4 text-teal-700" />
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={triggerSosBeep}
            aria-label="Floating Ambulance 108 & SOS"
            className="group flex items-center gap-2.5 rounded-full border-2 border-rose-200 bg-white/95 px-4 py-2 shadow-xl backdrop-blur-md hover:border-rose-500 active:scale-95 transition"
          >
            {/* Moving Ambulance Van SVG with spinning wheels */}
            <svg
              viewBox="0 0 92 42"
              className="h-8 w-16 ambulance-drive"
              aria-hidden="true"
            >
              {/* Siren Beacon */}
              <rect x="44" y="2" width="10" height="5" rx="2" fill="#e11d48" className="animate-pulse" />
              {/* Van Body */}
              <path
                d="M6 10 C6 7.5 8 6 10.5 6 H56 L70 15 H82 C84.5 15 86 17 86 19.5 V30 C86 31.5 84.8 32.5 83.2 32.5 H8 C6.8 32.5 6 31.5 6 30 Z"
                fill="#ffffff"
                stroke="#0f766e"
                strokeWidth="2.4"
              />
              {/* Red Stripe & AMBULANCE label */}
              <rect x="7" y="18" width="52" height="9" fill="#e11d48" />
              <text
                x="33"
                y="24.5"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="6.4"
                fontWeight="900"
                fontFamily="sans-serif"
              >
                AMBULANCE
              </text>
              {/* Windshield */}
              <path d="M58 9 H67 L75 16 H58 Z" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
              {/* Spinning Rear Wheel */}
              <g style={{ transformOrigin: '24px 33px' }} className="animate-spin">
                <circle cx="24" cy="33" r="6.5" fill="#1e293b" />
                <circle cx="24" cy="33" r="2.6" fill="#e2e8f0" />
                <line x1="24" y1="27" x2="24" y2="39" stroke="#94a3b8" strokeWidth="1.2" />
              </g>
              {/* Spinning Front Wheel */}
              <g style={{ transformOrigin: '70px 33px' }} className="animate-spin">
                <circle cx="70" cy="33" r="6.5" fill="#1e293b" />
                <circle cx="70" cy="33" r="2.6" fill="#e2e8f0" />
                <line x1="70" y1="27" x2="70" y2="39" stroke="#94a3b8" strokeWidth="1.2" />
              </g>
            </svg>

            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-xs font-black tracking-wide text-white">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>SOS 108</span>
            </span>
          </button>
        </div>
      )}
    </>
  );
};
