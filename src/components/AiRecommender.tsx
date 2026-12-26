import React, { useState } from 'react';
import {
  Stethoscope,
  Sparkles,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { ASSISTIVE_DEVICES, type AssistiveDevice } from '../data/catalog';

interface AiRecommenderProps {
  onSelectDevice?: (device: AssistiveDevice) => void;
}

type ChallengeId = 'speech' | 'hearing' | 'mobility' | 'vision' | 'handsfree';

const CHALLENGES: { id: ChallengeId; title: string; desc: string }[] = [
  {
    id: 'speech',
    title: 'Speech / Voice Difficulty',
    desc: 'Post-surgery (laryngectomy), vocal cord weakness, or unclear speech',
  },
  {
    id: 'hearing',
    title: 'Hearing Loss',
    desc: 'Hard to follow conversations in crowds or discomfort with in-ear aids',
  },
  {
    id: 'mobility',
    title: 'Walking, Balance & Stairs',
    desc: 'Unsteady steps, knee/stroke recovery, or difficulty climbing stairs',
  },
  {
    id: 'vision',
    title: 'Low Vision / Blindness',
    desc: 'Navigating obstacles safely or reading digital text via Braille/audio',
  },
  {
    id: 'handsfree',
    title: 'Limited Hand Mobility',
    desc: 'Need to operate phone/laptop without using hands or mouse',
  },
];

export const AiRecommender: React.FC<AiRecommenderProps> = ({ onSelectDevice }) => {
  const [selected, setSelected] = useState<ChallengeId[]>(['speech']);
  const [contextNote, setContextNote] = useState('');
  const [showResult, setShowResult] = useState(false);

  const toggleChallenge = (id: ChallengeId) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getRecommendations = (): {
    devices: AssistiveDevice[];
    freeTools: string[];
    summary: string;
  } => {
    const deviceIds = new Set<string>();
    const freeTools = new Set<string>();

    if (selected.includes('speech')) {
      deviceIds.add('electrolarynx-pro');
      freeTools.add('Voice & AAC Speech Bridge (Text-to-Speech + Quick Phrases)');
    }
    if (selected.includes('hearing')) {
      deviceIds.add('bone-conduction-amp');
      freeTools.add('Live Hearing Captions (Real-time Speech-to-Text)');
    }
    if (selected.includes('mobility')) {
      deviceIds.add('stair-assist-walker');
      freeTools.add('Mobility, Stairs & Instant SOS Card');
    }
    if (selected.includes('vision')) {
      deviceIds.add('ultrasonic-smart-cane');
      deviceIds.add('pocket-braille-pad');
      freeTools.add('Voice & AAC Audio Readout + SOS Alert');
    }
    if (selected.includes('handsfree')) {
      deviceIds.add('head-mouse-nano');
      freeTools.add('Voice & AAC Bridge (Hands-free quick communication)');
    }

    const devices = ASSISTIVE_DEVICES.filter((d) => deviceIds.has(d.id));
    const summary = `Based on your selected needs (${selected.join(', ')}), Sahara AI recommends starting immediately with our free browser tools and pairing them with ${devices
      .map((d) => d.name)
      .join(' + ')}.`;

    return { devices, freeTools: Array.from(freeTools), summary };
  };

  const { devices, freeTools, summary } = getRecommendations();

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hello Sahara AI! I completed the AI Assistive Assessment.\nNeeds: ${selected.join(
      ', '
    )}\nNotes: ${contextNote || 'N/A'}\nRecommended Devices: ${devices
      .map((d) => d.name)
      .join(', ')}\nPlease share pricing & delivery details.`
  )}`;

  return (
    <div className="rounded-3xl border border-teal-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/30 p-5 sm:p-8 shadow-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-300">
            <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AI Smart Needs Assessment</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            Let Sahara AI Assess Your Needs Before You Choose Any Device
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Unlike generic marketplaces, Sahara AI first evaluates your daily challenges and matches you with the exact free AI tools and clinically relevant assistive hardware.
          </p>
        </div>

        {showResult && (
          <button
            type="button"
            onClick={() => setShowResult(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Edit Answers</span>
          </button>
        )}
      </div>

      {!showResult ? (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              1. Select all areas where support is needed:
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHALLENGES.map((c) => {
                const active = selected.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleChallenge(c.id)}
                    aria-pressed={active}
                    className={`text-left rounded-2xl border p-4 transition ${
                      active
                        ? 'border-teal-400 bg-teal-500/15 shadow-lg shadow-teal-500/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">{c.title}</span>
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-teal-400' : 'text-slate-700'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{c.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="assess-note" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              2. Optional details (e.g., age, surgery, stairs at home, language):
            </label>
            <input
              id="assess-note"
              type="text"
              value={contextNote}
              onChange={(e) => setContextNote(e.target.value)}
              placeholder="e.g., Post-throat surgery speech difficulty, needs Hindi & English support..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-teal-400"
            />
          </div>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => setShowResult(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-teal-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-teal-300 disabled:opacity-50 transition"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Analyze &amp; Recommend Right Solutions</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-950/90 p-5">
          <p className="text-sm text-teal-200 font-medium leading-relaxed">{summary}</p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
                Recommended Free Sahara AI Tools
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
                {freeTools.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#ai-tools"
                className="inline-flex items-center gap-1 pt-2 text-xs font-bold text-teal-300 hover:underline"
              >
                <span>Open Free AI Tools Above</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Matched Assistive Hardware
              </p>
              <ul className="space-y-2">
                {devices.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-2.5"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-white">{d.name}</p>
                      <p className="text-[11px] text-slate-400">{d.tagline}</p>
                    </div>
                    {onSelectDevice && (
                      <button
                        type="button"
                        onClick={() => onSelectDevice(d)}
                        className="shrink-0 rounded-lg bg-teal-400 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-teal-300"
                      >
                        View / Add
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <p className="text-[11px] text-slate-400">
              Note: Guided assistive matching only — not a medical diagnosis. Consult a clinician for surgical/medical care.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Share Assessment on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
