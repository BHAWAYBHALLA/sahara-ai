import React, { useState } from 'react';
import { Globe, SlidersHorizontal, X } from 'lucide-react';
import { type LangCode, UI_COPY } from '../data/catalog';

interface AccessibilityBarProps {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  fontScale: number;
  setFontScale: React.Dispatch<React.SetStateAction<number>>;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  reduceMotion: boolean;
  setReduceMotion: React.Dispatch<React.SetStateAction<boolean>>;
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  lang,
  setLang,
  fontScale,
  setFontScale,
  highContrast,
  setHighContrast,
  reduceMotion,
  setReduceMotion,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs">
        <Globe className="h-3.5 w-3.5 text-teal-400 shrink-0" aria-hidden="true" />
        <label htmlFor="lang-select" className="sr-only">
          Language
        </label>
        <select
          id="lang-select"
          value={lang}
          onChange={(e) => setLang(e.target.value as LangCode)}
          className="bg-transparent font-medium text-slate-100 focus:outline-none"
        >
          {(Object.keys(UI_COPY) as LangCode[]).map((code) => (
            <option key={code} value={code} className="bg-slate-900">
              {UI_COPY[code].langName}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Display & Accessibility Settings"
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
        <span className="hidden sm:inline">Display</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Display Settings"
          className="absolute right-0 top-11 z-50 w-64 rounded-2xl border border-slate-800 bg-slate-950 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">Display Settings</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close display settings"
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Text Size</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(0.9, +(s - 0.1).toFixed(1)))}
                className="rounded border border-slate-700 px-2 py-0.5 hover:bg-slate-800"
              >
                A-
              </button>
              <span className="w-10 text-center text-slate-400">{Math.round(fontScale * 100)}%</span>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(1)))}
                className="rounded border border-slate-700 px-2 py-0.5 hover:bg-slate-800"
              >
                A+
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between text-xs text-slate-300">
            <span>High Contrast</span>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={() => setHighContrast((v) => !v)}
              className="h-4 w-4 accent-teal-400"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between text-xs text-slate-300">
            <span>Reduce Motion</span>
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={() => setReduceMotion((v) => !v)}
              className="h-4 w-4 accent-teal-400"
            />
          </label>
        </div>
      )}
    </div>
  );
};
