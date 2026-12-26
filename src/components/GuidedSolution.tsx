import React, { useState } from 'react';
import {
  MessageSquareText,
  Ear,
  Footprints,
  Eye,
  Laptop,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { ASSISTIVE_DEVICES, type AssistiveDevice } from '../data/catalog';

export type NeedCategory = 'speech' | 'hearing' | 'mobility' | 'vision' | 'handsfree';

interface GuidedSolutionProps {
  selectedNeed: NeedCategory;
  onSelectNeed: (need: NeedCategory) => void;
  onOpenTool: (tab: 'speech' | 'captions' | 'mobility') => void;
  onRequestDevice: (device: AssistiveDevice) => void;
}

const NEED_OPTIONS: {
  id: NeedCategory;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  toolTab: 'speech' | 'captions' | 'mobility';
  toolName: string;
  toolDesc: string;
  deviceId: string;
}[] = [
  {
    id: 'speech',
    label: 'Speaking',
    hint: 'Weak voice or post-surgery speech aid',
    icon: MessageSquareText,
    toolTab: 'speech',
    toolName: 'Free AI Voice Communicator',
    toolDesc: 'Type or tap phrases to speak aloud clearly in seconds.',
    deviceId: 'electrolarynx-pro',
  },
  {
    id: 'hearing',
    label: 'Hearing',
    hint: 'Follow conversations clearly',
    icon: Ear,
    toolTab: 'captions',
    toolName: 'Free Live Captions',
    toolDesc: 'Turns nearby speech into large, easy-to-read text.',
    deviceId: 'bone-conduction-amp',
  },
  {
    id: 'mobility',
    label: 'Walking & Stairs',
    hint: 'Balance support and stair safety',
    icon: Footprints,
    toolTab: 'mobility',
    toolName: 'Free Daily Mobility & SOS Tool',
    toolDesc: 'Stair/ramp checklist and 1-tap SOS attention tone.',
    deviceId: 'stair-assist-walker',
  },
  {
    id: 'vision',
    label: 'Vision',
    hint: 'Safe navigation & Braille reading',
    icon: Eye,
    toolTab: 'speech',
    toolName: 'Free Audio Readout & SOS',
    toolDesc: 'Voice readout and quick-tap emergency phrases.',
    deviceId: 'ultrasonic-smart-cane',
  },
  {
    id: 'handsfree',
    label: 'Hands-Free',
    hint: 'Use phone or laptop without hands',
    icon: Laptop,
    toolTab: 'speech',
    toolName: 'Free Quick-Phrase Communicator',
    toolDesc: '1-tap communication without heavy typing.',
    deviceId: 'head-mouse-nano',
  },
];

export const GuidedSolution: React.FC<GuidedSolutionProps> = ({
  selectedNeed,
  onSelectNeed,
  onOpenTool,
  onRequestDevice,
}) => {
  const [step2Focused, setStep2Focused] = useState(false);

  const current = NEED_OPTIONS.find((n) => n.id === selectedNeed) || NEED_OPTIONS[0];
  const matchedDevice =
    ASSISTIVE_DEVICES.find((d) => d.id === current.deviceId) || ASSISTIVE_DEVICES[0];

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hello Sahara AI! I need help with: ${current.label}.\nRecommended Device: ${matchedDevice.name} ($${matchedDevice.priceUSD}).\nPlease share details.`
  )}`;

  return (
    <div className="space-y-10">
      {/* STEP 1 */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-400 text-xs font-extrabold text-slate-950">
            1
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Tap what feels hard today
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Just click 1 box below. We will show you the exact free tool and helpful device right below.
            </p>
          </div>
        </div>

        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {NEED_OPTIONS.map((item) => {
            const Icon = item.icon;
            const active = item.id === selectedNeed;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNeed(item.id);
                  setStep2Focused(true);
                }}
                aria-pressed={active}
                className={`group flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-teal-400 bg-teal-400/10 ring-1 ring-teal-400/40'
                    : 'border-slate-800/90 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <Icon
                  className={`h-5 w-5 mb-3 ${
                    active ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                <span className="text-sm font-bold text-white">{item.label}</span>
                <span className="mt-1 text-xs text-slate-400 leading-snug">{item.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2 */}
      <div
        className={`space-y-4 transition-opacity ${
          step2Focused ? 'opacity-100' : 'opacity-95'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-400 text-xs font-extrabold text-slate-950">
            2
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Here is your easy answer for <span className="text-teal-400">{current.label}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Click the green button on the left for our free tool, or check the device on the right.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Solution A: Free AI Tool */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-400">
                <Sparkles className="h-3.5 w-3.5" />
                Free Instant Tool
              </span>
              <h3 className="text-xl font-bold text-white">{current.toolName}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{current.toolDesc}</p>
            </div>

            <a
              href="#ai-tools"
              onClick={() => onOpenTool(current.toolTab)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-400 px-5 py-3.5 text-sm font-bold text-slate-950 hover:bg-teal-300 transition"
            >
              <span>Use Free Tool Now</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          {/* Solution B: Matched Hardware */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Recommended Device
                </span>
                <span className="text-base font-extrabold text-white">
                  ₹{Math.round(matchedDevice.priceUSD * 84).toLocaleString()}
                  <span className="ml-1 text-xs font-normal text-slate-400">
                    (${matchedDevice.priceUSD})
                  </span>
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">{matchedDevice.name}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{matchedDevice.tagline}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onRequestDevice(matchedDevice)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3.5 text-sm font-bold text-white hover:border-teal-400/60 transition"
              >
                <ShoppingBag className="h-4 w-4 text-teal-400" />
                <span>Order / View Specs</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ask about this device on WhatsApp"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
