import React, { useEffect, useState } from 'react';
import { HeartPulse } from 'lucide-react';

export const MedicalPreloader: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [scrollPct, setScrollPct] = useState(0);
  const [activePulse, setActivePulse] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 900);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    let pulseTimer: number | null = null;
    const triggerPulse = () => {
      setActivePulse(true);
      if (pulseTimer) window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => setActivePulse(false), 800);
    };

    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      setScrollPct(Math.min(100, Math.round((window.scrollY / max) * 100)));
      triggerPulse();
    };

    const onAction = () => triggerPulse();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onAction, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onAction);
      if (pulseTimer) window.clearTimeout(pulseTimer);
    };
  }, []);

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

      {/* Floating Scroll & Action Medical Care Dock (bottom-right, never blocks reading) */}
      {!loading && (
        <div
          aria-hidden="true"
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-2xl border border-teal-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md"
        >
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
              activePulse ? 'bg-teal-700 text-white scale-110' : 'bg-teal-50 text-teal-700'
            }`}
          >
            <HeartPulse className={`h-4 w-4 ${activePulse ? 'animate-ping' : ''}`} />
          </div>
          <div className="text-[11px] leading-tight pr-1">
            <span className="block font-extrabold text-slate-900">
              {activePulse ? 'Care Active' : 'Sahara Care'}
            </span>
            <span className="text-slate-500 font-semibold">{scrollPct}% read</span>
          </div>
        </div>
      )}
    </>
  );
};
