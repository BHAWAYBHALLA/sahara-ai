import React from 'react';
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
    hint: 'Weak voice or post-surgery speech help',
    icon: MessageSquareText,
    toolTab: 'speech',
    toolName: 'Free Voice Communicator',
    toolDesc: 'Tap big buttons or wave your hand to speak aloud clearly.',
    deviceId: 'electrolarynx-pro',
  },
  {
    id: 'hearing',
    label: 'Hearing',
    hint: 'Read what people around you say',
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
    toolName: 'Free Safety & SOS Tool',
    toolDesc: 'Simple daily safety checklist and loud SOS alarm.',
    deviceId: 'stair-assist-walker',
  },
  {
    id: 'vision',
    label: 'Vision',
    hint: 'Safe walking & Braille reading',
    icon: Eye,
    toolTab: 'speech',
    toolName: 'Free Audio Readout & SOS',
    toolDesc: 'Clear voice readout and quick-tap emergency phrases.',
    deviceId: 'ultrasonic-smart-cane',
  },
  {
    id: 'handsfree',
    label: 'Hands-Free',
    hint: 'Use phone or laptop without hands',
    icon: Laptop,
    toolTab: 'speech',
    toolName: 'Free Quick-Phrase Tool',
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
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white">
            1
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Tap what feels hard today
            </h2>
            <p className="text-sm text-slate-600">
              Click 1 box below. We will show you the exact free tool and helpful device right underneath.
            </p>
          </div>
        </div>

        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {NEED_OPTIONS.map((item) => {
            const Icon = item.icon;
            const active = item.id === selectedNeed;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNeed(item.id)}
                aria-pressed={active}
                className={`group flex flex-col items-start rounded-2xl border-2 p-5 text-left transition shadow-sm ${
                  active
                    ? 'border-teal-700 bg-teal-50 ring-2 ring-teal-700/20'
                    : 'border-slate-200 bg-white hover:border-teal-600/60'
                }`}
              >
                <Icon
                  className={`h-6 w-6 mb-3 ${
                    active ? 'text-teal-700' : 'text-slate-600 group-hover:text-teal-700'
                  }`}
                />
                <span className="text-base font-extrabold text-slate-900">{item.label}</span>
                <span className="mt-1 text-xs sm:text-sm text-slate-600 leading-snug">
                  {item.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2 */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-extrabold text-white">
            2
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Your Easy Answer for <span className="text-teal-700">{current.label}</span>
            </h2>
            <p className="text-sm text-slate-600">
              Tap the green button on the left for our free tool, or check the helpful device on the right.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Solution A: Free Tool */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
                <Sparkles className="h-4 w-4" />
                Free Instant Tool
              </span>
              <h3 className="text-xl font-extrabold text-slate-900">{current.toolName}</h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {current.toolDesc}
              </p>
            </div>

            <a
              href="#ai-tools"
              onClick={() => onOpenTool(current.toolTab)}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3.5 text-base font-bold text-white hover:bg-teal-800 transition"
            >
              <span>Use Free Tool Now</span>
              <ArrowRight className="h-5 w-5" />
            </a>
          </div>

          {/* Solution B: Matched Hardware */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-teal-700" />
                  Recommended Device
                </span>
                <span className="text-lg font-extrabold text-slate-900">
                  ₹{Math.round(matchedDevice.priceUSD * 84).toLocaleString()}
                  <span className="ml-1 text-xs font-medium text-slate-500">
                    (${matchedDevice.priceUSD})
                  </span>
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">{matchedDevice.name}</h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {matchedDevice.tagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onRequestDevice(matchedDevice)}
                className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-sm sm:text-base font-bold text-slate-900 hover:border-teal-700 transition"
              >
                <ShoppingBag className="h-4 w-4 text-teal-700" />
                <span>Order / View Specs</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ask about this device on WhatsApp"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-sm sm:text-base font-bold text-white hover:bg-emerald-800 transition"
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
