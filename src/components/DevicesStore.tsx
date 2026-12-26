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
              className={`min-h-[42px] rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition ${
                category === cat.id
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:border-teal-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm">
            <Globe className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <label htmlFor="currency-select" className="sr-only">
              Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent font-bold text-slate-900 focus:outline-none"
            >
              {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c} className="bg-white">
                  {CURRENCY_RATES[c].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 border-teal-700 bg-teal-50 px-4 py-2 text-xs sm:text-sm font-bold text-teal-900 hover:bg-teal-100"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Selected ({cart.length})</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((device) => (
          <article
            key={device.id}
            className="flex flex-col justify-between rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-700/60"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
                  {device.badge}
                </span>
                <span className="text-xs font-semibold text-slate-500 capitalize">
                  {device.category}
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">{device.name}</h3>
              <p className="text-sm font-semibold text-teal-800">{device.tagline}</p>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                {device.description}
              </p>

              <ul className="space-y-1.5 pt-2 text-xs sm:text-sm text-slate-700">
                {device.specs.slice(0, 3).map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-teal-700 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-extrabold text-slate-900">
                    {formatPrice(device.priceUSD)}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">est.</span>
                </div>
                <span className="text-xs font-semibold text-emerald-700">
                  {device.availability}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => addToCart(device)}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800 transition"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Select / Order</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDevice(device)}
                  aria-label={`View specifications for ${device.name}`}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl border-2 border-slate-300 bg-slate-50 px-3.5 py-2.5 text-slate-800 hover:border-teal-700"
                >
                  <Info className="h-5 w-5" aria-hidden="true" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-teal-700">{activeModalDevice.origin}</span>
                <h3 id="device-modal-title" className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {activeModalDevice.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close specifications"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                How It Works
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeModalDevice.howItWorks}
              </p>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                Key Details
              </p>
              <ul className="space-y-1.5 text-sm text-slate-800">
                {activeModalDevice.specs.map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <strong>Guidance:</strong> {activeModalDevice.regulatoryNote}
            </div>

            <button
              type="button"
              onClick={() => {
                addToCart(activeModalDevice);
                closeModal();
              }}
              className="min-h-[48px] w-full rounded-xl bg-teal-700 py-3 text-sm sm:text-base font-bold text-white hover:bg-teal-800"
            >
              Add to Request List ({formatPrice(activeModalDevice.priceUSD)})
            </button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global Device Request Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
        >
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-slate-200 bg-white p-6 text-slate-900">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <h3 className="text-lg font-extrabold">Your Selected Devices</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close drawer"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-sm text-slate-600 py-8 text-center">
                  No devices selected yet. Tap "Select / Order" on any device to request pricing &amp; delivery.
                </p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.name}</p>
                        <p className="text-xs font-semibold text-teal-800">
                          {formatPrice(item.priceUSD)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleRequestSubmit} className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex justify-between text-base font-extrabold text-slate-900">
                  <span>Estimated Total</span>
                  <span>{formatPrice(cart.reduce((acc, i) => acc + i.priceUSD, 0))}</span>
                </div>
                <input
                  type="text"
                  required
                  value={buyerContact}
                  onChange={(e) => setBuyerContact(e.target.value)}
                  placeholder="Your Phone / WhatsApp or Email"
                  className="w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                />
                {inquirySubmitted ? (
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
                    Request prepared for <strong>{buyerContact}</strong>. Tap WhatsApp below to send it directly.
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="min-h-[46px] w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-800"
                  >
                    Prepare Request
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
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 transition"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send on WhatsApp</span>
                </a>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
