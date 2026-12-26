import React, { useState } from 'react';
import { ShoppingBag, Info, X, Plus, Trash2, CheckCircle, Globe, MessageCircle } from 'lucide-react';
import {
  ASSISTIVE_DEVICES,
  type AssistiveDevice,
  CURRENCY_RATES,
  type CurrencyCode,
} from '../data/catalog';

interface DevicesStoreProps {
  externalDevice?: AssistiveDevice | null;
  onClearExternalDevice?: () => void;
}

export const DevicesStore: React.FC<DevicesStoreProps> = ({
  externalDevice,
  onClearExternalDevice,
}) => {
  const [category, setCategory] = useState<'all' | AssistiveDevice['category']>('all');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [selectedDevice, setSelectedDevice] = useState<AssistiveDevice | null>(null);
  const activeModalDevice = externalDevice || selectedDevice;
  const closeModal = () => {
    setSelectedDevice(null);
    onClearExternalDevice?.();
  };
  const [cart, setCart] = useState<AssistiveDevice[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [buyerContact, setBuyerContact] = useState('');

  const formatPrice = (usd: number) => {
    const cfg = CURRENCY_RATES[currency];
    const val = Math.round(usd * cfg.rate);
    return `${cfg.symbol}${val.toLocaleString()}`;
  };

  const filtered =
    category === 'all'
      ? ASSISTIVE_DEVICES
      : ASSISTIVE_DEVICES.filter((d) => d.category === category);

  const addToCart = (device: AssistiveDevice) => {
    setCart((prev) => (prev.some((i) => i.id === device.id) ? prev : [...prev, device]));
    setInquirySubmitted(false);
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerContact.trim()) return;
    setInquirySubmitted(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter devices by category">
          {[
            { id: 'all', label: 'All Devices' },
            { id: 'speech', label: 'Speech (Electrolarynx)' },
            { id: 'hearing', label: 'Hearing' },
            { id: 'mobility', label: 'Mobility & Stairs' },
            { id: 'vision', label: 'Vision & Braille' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id as any)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                category === cat.id
                  ? 'bg-teal-400 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            <label htmlFor="currency-select" className="sr-only">
              Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent font-semibold text-slate-200 focus:outline-none"
            >
              {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c} className="bg-slate-900">
                  {CURRENCY_RATES[c].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 px-4 py-2 text-xs sm:text-sm font-bold text-teal-200 hover:bg-teal-500/25"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Request List ({cart.length})</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((device) => (
          <article
            key={device.id}
            className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-teal-500/40"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-300">
                  {device.badge}
                </span>
                <span className="text-xs text-slate-400 capitalize">{device.category}</span>
              </div>

              <h3 className="text-xl font-bold text-white">{device.name}</h3>
              <p className="text-sm font-medium text-teal-200/90">{device.tagline}</p>
              <p className="text-xs leading-relaxed text-slate-400">{device.description}</p>

              <ul className="space-y-1 pt-2 text-xs text-slate-300">
                {device.specs.slice(0, 3).map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-teal-400 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-800 pt-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-extrabold text-white">
                    {formatPrice(device.priceUSD)}
                  </span>
                  <span className="ml-2 text-xs text-slate-400">est.</span>
                </div>
                <span className="text-xs text-emerald-300">{device.availability}</span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => addToCart(device)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-teal-300 transition"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Shop / Request Import</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDevice(device)}
                  aria-label={`View specifications for ${device.name}`}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-slate-200 hover:bg-slate-700"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activeModalDevice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="device-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-teal-400">{activeModalDevice.origin}</span>
                <h3 id="device-modal-title" className="text-xl font-bold text-white mt-0.5">
                  {activeModalDevice.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close specifications"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-950 p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-400">How It Works</p>
              <p className="text-sm text-slate-300 leading-relaxed">{activeModalDevice.howItWorks}</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Key Specifications
              </p>
              <ul className="space-y-1.5 text-sm text-slate-200">
                {activeModalDevice.specs.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-400 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <strong>Compliance &amp; Guidance:</strong> {activeModalDevice.regulatoryNote}
            </div>

            <button
              type="button"
              onClick={() => {
                addToCart(activeModalDevice);
                closeModal();
              }}
              className="w-full rounded-xl bg-teal-400 py-3 text-sm font-bold text-slate-950 hover:bg-teal-300"
            >
              Add to Global Import / Order List ({formatPrice(activeModalDevice.priceUSD)})
            </button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Device Request Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        >
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-slate-800 bg-slate-950 p-6">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <h3 className="text-lg font-bold text-white">Your Assistive Gear List</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close drawer"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">
                  No devices selected yet. Add an Electrolarynx, Smart Cane, or Hearing Aid to request global sourcing.
                </p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{item.name}</p>
                        <p className="text-xs text-teal-300">{formatPrice(item.priceUSD)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleRequestSubmit} className="border-t border-slate-800 pt-4 space-y-3">
                <div className="flex justify-between text-sm font-bold text-white">
                  <span>Estimated Total</span>
                  <span>{formatPrice(cart.reduce((acc, i) => acc + i.priceUSD, 0))}</span>
                </div>
                <input
                  type="text"
                  required
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                  placeholder="Email or WhatsApp (+country code)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
                />
                {inquirySubmitted ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                    Request prepared for <strong>{buyerContact}</strong>. Connect your backend/WhatsApp webhook to auto-dispatch sourcing quotes globally.
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-teal-400 py-3 text-sm font-bold text-slate-950 hover:bg-teal-300"
                  >
                    Request Global Sourcing Quote
                  </button>
                )}
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Hello Sahara AI! I would like pricing & delivery details for:\n${cart
                      .map((i) => `- ${i.name} (${formatPrice(i.priceUSD)})`)
                      .join('\n')}\nContact: ${buyerContact || 'Not provided'}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send Request on WhatsApp</span>
                </a>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
