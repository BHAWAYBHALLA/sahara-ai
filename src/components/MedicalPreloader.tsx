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

      {/* Floating Emergency SOS Button (bottom-right) */}
      {!loading && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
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
              <a
                href="tel:112"
                className="flex w-full items-center justify-between rounded-xl bg-rose-600 px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-rose-700"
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
              <a
                href="#care-hub"
                onClick={() => setSosOpen(false)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Live GPS &amp; Medical Hub</span>
                <MapPin className="h-4 w-4 text-teal-700" />
              </a>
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
