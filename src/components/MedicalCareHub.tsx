import React, { useState } from 'react';
import {
  PhoneCall,
  ShieldPlus,
  MessageSquareHeart,
  Send,
  Globe2,
  ExternalLink,
  Volume2,
  Stethoscope,
  Pill,
  MapPin,
  HeartHandshake,
  Upload,
  Navigation,
  FileText,
} from 'lucide-react';

interface ChatMsg {
  sender: 'user' | 'care';
  text: string;
}

const HELPLINES = [
  { name: 'National Emergency (India / EU)', number: '112', tag: '24/7 Urgent' },
  { name: 'Ambulance / Medical Emergency', number: '108', tag: 'Medical' },
  { name: 'Tele-MANAS Mental Health & Counseling', number: '14416', tag: '24/7 Counseling' },
  { name: 'Senior Citizen Helpline (Elder Line)', number: '14567', tag: 'Seniors' },
  { name: 'Kiran Mental Health Support', number: '1800-599-0019', tag: 'Free & Confidential' },
  { name: 'US / Canada Emergency', number: '911', tag: 'Global' },
];

const INSURANCE_SCHEMES = [
  {
    title: 'Niramaya Health Insurance (PwD)',
    desc: 'Govt-backed health cover up to ₹1 Lakh for persons with autism, cerebral palsy, intellectual & multiple disabilities — no pre-insurance medical test required.',
    badge: 'India • Disability Cover',
  },
  {
    title: 'Ayushman Bharat (PM-JAY) & UDID',
    desc: 'Cashless hospital treatment up to ₹5 Lakh/year plus UDID card benefits for subsidized assistive devices and travel concessions.',
    badge: 'Hospital & Devices',
  },
  {
    title: 'Global Rehab & Assistive Coverage',
    desc: 'Documentation support for reimbursement claims on Electrolarynx, hearing amplifiers, and mobility walkers with global insurers.',
    badge: 'Global Claims',
  },
];

function getEmpatheticReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes('pain') || q.includes('dard') || q.includes('दर्द') || q.includes('hurt')) {
    return 'I am really sorry you are in pain right now. Please tap the red Emergency SOS button or call 108 / 112 if it is urgent. You can also use our Speak For Me tool above to tell a family member or doctor immediately.';
  }
  if (q.includes('alone') || q.includes('sad') || q.includes('akela') || q.includes('अकेला') || q.includes('stress') || q.includes('tension')) {
    return 'You are not alone — I am right here with you. Take a slow, deep breath. If you want to talk to a caring human counselor anytime for free, you can call Kiran Helpline (1800-599-0019) or Senior Elder Line (14567). Tell me what is on your mind.';
  }
  if (q.includes('voice') || q.includes('bol') || q.includes('speech') || q.includes('electrolarynx') || q.includes('आवाज़')) {
    return 'If speaking feels hard or tiring, you do not have to force your voice. Use our Write Now / Speak Now camera above, or check the Sahara VoicePro Electrolarynx in the Medical Devices section below — it helps many post-surgery patients speak clearly.';
  }
  if (q.includes('insurance') || q.includes('money') || q.includes('bima') || q.includes('बीमा')) {
    return 'For medical and assistive device support, check Niramaya Health Insurance (for persons with disabilities), Ayushman Bharat (PM-JAY), and UDID subsidies listed right next to this chat.';
  }
  return 'I hear you, and you can share anything openly here without any judgment. Whether you need someone to listen, help communicating with family, or guidance on medical devices and helplines, I am right here for you.';
}

export const MedicalCareHub: React.FC = () => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: 'care',
      text: 'Namaste! I am Sahara Care Companion. You can talk to me openly about how you are feeling, any pain, loneliness, or help you need with devices and insurance.',
    },
  ]);
  const [input, setInput] = useState('');

  // Ambulance GPS Dispatch State
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('Tap below to get your exact GPS location for 108 / family.');

  // Prescription & Report Uploader State
  const [rxFileName, setRxFileName] = useState<string | null>(null);
  const [rxPreviewUrl, setRxPreviewUrl] = useState<string | null>(null);
  const [rxNotes, setRxNotes] = useState<string>('');

  const handleGetLocation = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('GPS is not supported on this browser.');
      return;
    }
    setGpsStatus('Fetching your exact GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus('Live GPS location locked! Share directly with Ambulance / Family.');
      },
      () => {
        setGpsStatus('Location permission denied. Please allow location access to share GPS.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleRxUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRxFileName(file.name);
    if (file.type.startsWith('image/')) {
      setRxPreviewUrl(URL.createObjectURL(file));
    } else {
      setRxPreviewUrl(null);
    }
    setRxNotes(
      'Prescription uploaded! For handwritten doctor notes, always verify exact dosage with a licensed pharmacist before taking medicine.'
    );
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const reply = getEmpatheticReply(trimmed);
    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }, { sender: 'care', text: reply }]);
    setInput('');
  };

  const speakLastReply = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  };

  return (
    <section id="care-hub" className="scroll-mt-20 space-y-8">
      {/* Complete All-in-One Medical Services: Doctors, Medicines, 24/7 Chemists & Counseling */}
      <div className="rounded-3xl border-2 border-teal-200 bg-white p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            All-in-One Medical Services (Doctors, Chemists, Medicines &amp; Counseling)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Everything needed for patient care in one place — verified directories &amp; nearby locators
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Doctors & Tele-Consult */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="space-y-1.5">
              <Stethoscope className="h-6 w-6 text-teal-700" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-slate-900">Doctors &amp; ENT</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Free Govt Telemedicine (eSanjeevani), ENT, Speech Therapists, Neuro &amp; Physio specialists.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href="https://esanjeevani.mohfw.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                <span>eSanjeevani Free Doctor</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.google.com/maps/search/ENT+and+speech+specialist+hospital+near+me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Nearby Doctors Map</span>
                <MapPin className="h-3.5 w-3.5 text-teal-700" />
              </a>
            </div>
          </div>

          {/* 2. Medicines & 24/7 Chemist Shops */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="space-y-1.5">
              <Pill className="h-6 w-6 text-teal-700" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-slate-900">Chemists &amp; Medicines</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Find 24/7 open chemist shops near you, affordable Jan Aushadhi generics &amp; home delivery.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href="https://www.google.com/maps/search/24+hour+chemist+medical+store+near+me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                <span>24/7 Chemists Near Me</span>
                <MapPin className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.1mg.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Order Medicines (1mg)</span>
                <ExternalLink className="h-3.5 w-3.5 text-teal-700" />
              </a>
            </div>
          </div>

          {/* 3. Counseling & Mental Wellness */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="space-y-1.5">
              <HeartHandshake className="h-6 w-6 text-teal-700" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-slate-900">Counseling &amp; Therapy</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                24/7 confidential mental health counseling (Tele-MANAS 14416) &amp; speech-rehab guidance.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href="tel:14416"
                className="inline-flex items-center justify-between rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                <span>Call Counseling (14416)</span>
                <PhoneCall className="h-3.5 w-3.5" />
              </a>
              <a
                href="#care-companion"
                className="inline-flex items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Chat with Sahara AI</span>
                <MessageSquareHeart className="h-3.5 w-3.5 text-teal-700" />
              </a>
            </div>
          </div>

          {/* 4. Labs, Blood Bank & Rehab */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="space-y-1.5">
              <ShieldPlus className="h-6 w-6 text-teal-700" aria-hidden="true" />
              <h3 className="text-base font-extrabold text-slate-900">Labs, Rehab &amp; Insurance</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Find nearby diagnostic labs, physiotherapy centers, blood banks &amp; Jan Aushadhi Kendras.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href="https://www.google.com/maps/search/diagnostic+lab+and+physiotherapy+center+near+me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                <span>Labs &amp; Physio Near Me</span>
                <MapPin className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.google.com/maps/search/Jan+Aushadhi+Kendra+near+me"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-teal-700"
              >
                <span>Jan Aushadhi Stores</span>
                <MapPin className="h-3.5 w-3.5 text-teal-700" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Prescription / Report Reader & Ambulance GPS Dispatch */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Prescription & Lab Report Uploader */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Prescription &amp; Lab Report Desk
              </h2>
              <p className="text-xs text-slate-600">
                Upload doctor prescription photo or PDF to share with chemist or family
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-teal-300 bg-teal-50/50 p-5 text-center hover:bg-teal-50 transition">
            <Upload className="h-6 w-6 text-teal-700" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-bold text-teal-900">
              {rxFileName ? `Selected: ${rxFileName}` : 'Tap to Upload Prescription (Photo / PDF)'}
            </span>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleRxUpload}
              className="hidden"
            />
          </label>

          {rxPreviewUrl && (
            <img
              src={rxPreviewUrl}
              alt="Uploaded prescription preview"
              className="max-h-44 w-full rounded-xl object-contain border border-slate-200 bg-slate-50"
            />
          )}

          {rxNotes && (
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              {rxNotes}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Hello Chemist / Doctor, I am sharing my prescription (${rxFileName || 'attached in chat'}) via Sahara Care Portal. Please confirm medicine availability & dosage.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <span>Send to Chemist on WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Ambulance Live GPS & Dispatch */}
        <div className="rounded-3xl border-2 border-rose-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
              <Navigation className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Ambulance &amp; Live GPS Dispatch
              </h2>
              <p className="text-xs text-slate-600">
                Lock your exact GPS location and find nearest ambulances on map
              </p>
            </div>
          </div>

          <p className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm font-medium text-slate-800">
            {gpsStatus}
            {gpsCoords && (
              <span className="block mt-1 font-bold text-teal-800">
                Lat: {gpsCoords.lat.toFixed(5)}, Lng: {gpsCoords.lng.toFixed(5)}
              </span>
            )}
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleGetLocation}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-xs sm:text-sm font-bold text-white hover:bg-teal-800"
            >
              <MapPin className="h-4 w-4" />
              <span>Get My Live GPS</span>
            </button>

            <a
              href="https://www.google.com/maps/search/ambulance+service+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-slate-900 hover:border-teal-700"
            >
              <span>Nearby Ambulances Map</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="tel:108"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:bg-rose-700"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Call 108 Now</span>
            </a>
            {gpsCoords && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `EMERGENCY: Please send help/ambulance to my exact location: https://maps.google.com/?q=${gpsCoords.lat},${gpsCoords.lng}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:bg-emerald-800"
              >
                <span>Share GPS on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div id="care-companion" className="grid gap-6 lg:grid-cols-2 scroll-mt-24">
        {/* 1. Empathetic Care Companion */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-teal-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
                <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Sahara Care Companion</h2>
                <p className="text-xs text-slate-600">Share openly — warm, judgment-free support</p>
              </div>
            </div>
          </div>

          <div className="h-56 overflow-y-auto space-y-3 rounded-2xl bg-slate-50 p-4 border border-slate-200">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-teal-700 text-white font-medium'
                      : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.sender === 'care' && (
                  <button
                    type="button"
                    onClick={() => speakLastReply(m.text)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:underline"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Listen</span>
                  </button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write how you feel or ask anything..."
              className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-teal-700"
            />
            <button
              type="submit"
              aria-label="Send message to Sahara Care Companion"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>

        {/* 2. 24/7 Medical & Care Helplines */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
              <PhoneCall className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">24/7 Care &amp; Emergency Helplines</h2>
              <p className="text-xs text-slate-600">Tap any number to call directly</p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {HELPLINES.map((h) => (
              <a
                key={h.number}
                href={`tel:${h.number.replace(/[^0-9+]/g, '')}`}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 hover:border-rose-500 hover:bg-rose-50/40 transition"
              >
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-700">
                    {h.tag}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-900">{h.name}</span>
                </div>
                <span className="shrink-0 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white">
                  {h.number}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Health & Disability Insurance + Cross-Marketing Ecosystem */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
              <ShieldPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Medical Insurance, Subsidies &amp; Partner Ecosystem
              </h2>
              <p className="text-xs text-slate-600">
                Healthcare coverage, assistive machines, e-commerce &amp; trusted partner tools
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {INSURANCE_SCHEMES.map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2"
            >
              <span className="inline-block rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
                {s.badge}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">{s.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Cross-Marketing Ecosystem Strip */}
        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <Globe2 className="h-3.5 w-3.5 text-teal-700" />
            Explore Our Complete Digital &amp; Care Ecosystem
          </p>
          <div className="flex flex-wrap gap-2.5">
            {[
              { name: 'AI Is Everywhere', desc: 'Daily AI Tools', url: 'https://aiiseverywhere.com' },
              { name: 'PromptLagao', desc: 'Creator & AI Prompts', url: 'https://promptlagao.com' },
              { name: 'ShopToScreen', desc: 'E-Commerce & Digital', url: 'https://shoptoscreen.com' },
              { name: 'TrustGhar', desc: 'Accessible Homes', url: 'https://trustghar.com' },
              { name: 'BhawayBhalla', desc: 'Founder & Consulting', url: 'https://bhawaybhalla.com' },
            ].map((site) => (
              <a
                key={site.name}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-teal-700 hover:bg-teal-50 transition"
              >
                <span>{site.name}</span>
                <span className="text-[11px] font-normal text-slate-500">• {site.desc}</span>
                <ExternalLink className="h-3 w-3 text-teal-700" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
