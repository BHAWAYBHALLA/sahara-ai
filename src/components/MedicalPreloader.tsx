import React, { useEffect, useState } from 'react';
import { HeartPulse, PhoneCall, AlertTriangle, X, MapPin } from 'lucide-react';

export const MedicalPreloader: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [sosOpen, setSosOpen] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 900);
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
          aria-label="Loading Sahara AI Medical Care Portal"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8FAFC] text-slate-900"
        >
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-700 text-white shadow-xl shadow-teal-700/20">
              <HeartPulse className="h-10 w-10 animate-pulse" aria-hidden="true" />
            </div>

            <svg
              width="180"
              height="36"
              viewBox="0 0 180 36"
              fill="none"
              aria-hidden="true"
              className="text-teal-700"
            >
              <path
                d="M0 18 H48 L58 6 L68 30 L78 12 L86 22 L94 18 H180"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div>
              <p className="text-xl font-extrabold tracking-tight text-slate-900">Sahara AI</p>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700 mt-0.5">
                Medical &amp; Patient Care Portal
              </p>
            </div>
          </div>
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
