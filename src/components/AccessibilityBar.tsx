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
      <div className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm shadow-sm">
        <Globe className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
        <label htmlFor="lang-select" className="sr-only">
          Language
        </label>
        <select
          id="lang-select"
          value={lang}
          onChange={(e) => setLang(e.target.value as LangCode)}
          className="bg-transparent font-semibold text-slate-900 focus:outline-none"
        >
          {(Object.keys(UI_COPY) as LangCode[]).map((code) => (
            <option key={code} value={code}>
              {UI_COPY[code].langName}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Text Size and Contrast Settings"
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-900 shadow-sm hover:border-teal-600"
      >
        <SlidersHorizontal className="h-4 w-4 text-teal-700" aria-hidden="true" />
        <span>Text / Contrast</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Display Settings"
          className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-300 bg-white p-5 shadow-2xl space-y-4 text-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Easy Reading Settings</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close display settings"
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Text Size</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(0.95, +(s - 0.1).toFixed(1)))}
                className="rounded-lg border border-slate-300 px-3 py-1 font-bold hover:bg-slate-100"
              >
                A-
              </button>
              <span className="w-12 text-center font-semibold text-slate-600">
                {Math.round(fontScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(1)))}
                className="rounded-lg border border-slate-300 px-3 py-1 font-bold hover:bg-slate-100"
              >
                A+
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
            <span>High Contrast (Black/Yellow)</span>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={() => setHighContrast((v) => !v)}
              className="h-5 w-5 accent-teal-700"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between text-sm font-medium">
            <span>Calm / No Animations</span>
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={() => setReduceMotion((v) => !v)}
              className="h-5 w-5 accent-teal-700"
            />
          </label>
        </div>
      )}
    </div>
  );
};
