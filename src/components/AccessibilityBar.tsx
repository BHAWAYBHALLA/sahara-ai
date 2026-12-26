import React from 'react';
import { Globe, Eye, Zap, Type } from 'lucide-react';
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
  return (
    <div
      role="region"
      aria-label="Accessibility Controls"
      className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md text-slate-200"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-teal-400 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-teal-400 shrink-0" aria-hidden="true" />
          <label htmlFor="lang-select" className="sr-only">
            Select Language
          </label>
          <select
            id="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as LangCode)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-100 font-medium focus:border-teal-400"
          >
            {(Object.keys(UI_COPY) as LangCode[]).map((code) => (
              <option key={code} value={code}>
                {UI_COPY[code].langName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 p-0.5">
            <Type className="ml-1.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.max(0.9, +(s - 0.1).toFixed(1)))}
              aria-label="Decrease text size"
              className="rounded px-2 py-0.5 font-semibold hover:bg-slate-800"
            >
              A-
            </button>
            <span className="px-1 text-xs text-slate-400" aria-live="polite">
              {Math.round(fontScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(1)))}
              aria-label="Increase text size"
              className="rounded px-2 py-0.5 font-semibold hover:bg-slate-800"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHighContrast((v) => !v)}
            aria-pressed={highContrast}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium transition ${
              highContrast
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>High Contrast</span>
          </button>

          <button
            type="button"
            onClick={() => setReduceMotion((v) => !v)}
            aria-pressed={reduceMotion}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium transition ${
              reduceMotion
                ? 'border-teal-400 bg-teal-400/20 text-teal-200'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reduce Motion</span>
            <span className="sm:hidden">Calm</span>
          </button>
        </div>
      </div>
    </div>
  );
};
