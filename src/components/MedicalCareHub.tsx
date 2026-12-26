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
  Clock,
  CheckCircle2,
  FolderHeart,
  Droplets,
  BedDouble,
  Trash2,
  Plus,
} from 'lucide-react';

interface ChatMsg {
  sender: 'user' | 'care';
  text: string;
}

interface MedItem {
  id: string;
  name: string;
  slot: 'Morning' | 'Afternoon' | 'Night';
  taken: boolean;
}

interface HealthRecord {
  id: string;
  title: string;
  category: 'X-Ray / MRI' | 'Blood Test' | 'Prescription' | 'Discharge';
  date: string;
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

const SPECIALTIES = [
  { label: 'General OPD / Family Physician', q: 'general+physician+OPD+doctor+near+me' },
  { label: 'Dental (Tooth Implant, Bridging & Root Canal)', q: 'dental+implant+bridging+dentist+clinic+near+me' },
  { label: 'Neurology (Brain, Nerves & Paralysis)', q: 'neurologist+nerve+specialist+near+me' },
  { label: 'Cardiology (Heart & BP)', q: 'cardiologist+heart+specialist+near+me' },
  { label: 'Orthopedics (Bones, Joints & Spine)', q: 'orthopedic+bone+doctor+near+me' },
  { label: 'Eye / Vision & Opticians (Glasses)', q: 'eye+specialist+and+optician+near+me' },
  { label: 'ENT & Speech Therapy', q: 'ENT+and+speech+specialist+near+me' },
  { label: 'Pediatrics (Child Specialist)', q: 'pediatrician+child+doctor+near+me' },
  { label: 'Dermatology (Skin & Allergy)', q: 'dermatologist+skin+doctor+near+me' },
  { label: 'Physiotherapy & Rehab', q: 'physiotherapy+rehabilitation+center+near+me' },
  { label: 'X-Ray, MRI, CT Scan & Ultrasound', q: 'xray+MRI+CT+scan+diagnostic+center+near+me' },
  { label: 'Blood & Full-Body Pathology Labs', q: 'blood+test+pathology+lab+near+me' },
];

export const MedicalCareHub: React.FC<{ mode?: 'all' | 'doctors' | 'tools' }> = ({ mode = 'all' }) => {
  const [selectedSpecialty, setSelectedSpecialty] = useState(SPECIALTIES[0].q);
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

  // Medication & Dose Adherence Reminder (localStorage)
  const [meds, setMeds] = useState<MedItem[]>(() => {
    try {
      const saved = localStorage.getItem('sahara_meds_v1');
      if (saved) return JSON.parse(saved) as MedItem[];
    } catch {
      // Ignore storage errors
    }
    return [
      { id: 'm1', name: 'Blood Pressure / Morning Tablet', slot: 'Morning', taken: false },
      { id: 'm2', name: 'Diabetes / After Lunch Dose', slot: 'Afternoon', taken: false },
      { id: 'm3', name: 'Night Recovery / Vitamin', slot: 'Night', taken: false },
    ];
  });
  const [newMedName, setNewMedName] = useState('');
  const [newMedSlot, setNewMedSlot] = useState<MedItem['slot']>('Morning');

  // Personal Health Record Vault (localStorage metadata only)
  const [records, setRecords] = useState<HealthRecord[]>(() => {
    try {
      const saved = localStorage.getItem('sahara_records_v1');
      if (saved) return JSON.parse(saved) as HealthRecord[];
    } catch {
      // Ignore storage errors
    }
    return [
      { id: 'r1', title: 'Chest X-Ray & ENT Checkup', category: 'X-Ray / MRI', date: 'Recent' },
      { id: 'r2', title: 'Complete Blood Count (CBC)', category: 'Blood Test', date: 'Recent' },
    ];
  });
  const [newRecordTitle, setNewRecordTitle] = useState('');
  const [newRecordCat, setNewRecordCat] = useState<HealthRecord['category']>('X-Ray / MRI');

  const saveMeds = (next: MedItem[]) => {
    setMeds(next);
    try {
      localStorage.setItem('sahara_meds_v1', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleMed = (id: string) => {
    saveMeds(meds.map((m) => (m.id === id ? { ...m, taken: !m.taken } : m)));
  };

  const addMed = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newMedName.trim();
    if (!name) return;
    saveMeds([...meds, { id: `m_${Date.now()}`, name, slot: newMedSlot, taken: false }]);
    setNewMedName('');
  };

  const removeMed = (id: string) => {
    saveMeds(meds.filter((m) => m.id !== id));
  };

  const speakMedSchedule = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const pending = meds.filter((m) => !m.taken);
    const text =
      pending.length === 0
        ? 'Great job! All your medicines for today are marked taken.'
        : `You have ${pending.length} medicines pending today: ${pending
            .map((m) => `${m.name} in the ${m.slot}`)
            .join('. ')}.`;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const saveRecords = (next: HealthRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem('sahara_records_v1', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const addRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newRecordTitle.trim();
    if (!title) return;
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    saveRecords([{ id: `r_${Date.now()}`, title, category: newRecordCat, date: today }, ...records]);
    setNewRecordTitle('');
  };

  const removeRecord = (id: string) => {
    saveRecords(records.filter((r) => r.id !== id));
  };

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
      {/* 1. Clean Doctors, Medicines, Labs & Insurance Hub */}
      {(mode === 'all' || mode === 'doctors') && (
      <div className="rounded-3xl border-2 border-teal-200 bg-white p-6 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            Find Doctors, Medicines, Labs &amp; Insurance
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Simple 1-click directory — pick what you need without any confusion
          </p>
        </div>

        {/* Clean 1-Dropdown Specialist Finder (General OPD, Dental Implant/Bridging, Neuro, Ortho, Eye, Labs) */}
        <div className="rounded-2xl border-2 border-teal-200 bg-teal-50/40 p-4 sm:p-5 space-y-3">
          <label htmlFor="specialty-select" className="block text-sm font-extrabold text-slate-900">
            Choose Doctor / Treatment / Scan (General OPD, Dental Implant, Neuro, Ortho, Eye)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              id="specialty-select"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-900 focus:border-teal-700 focus:outline-none"
            >
              {SPECIALTIES.map((sp) => (
                <option key={sp.label} value={sp.q}>
                  {sp.label}
                </option>
              ))}
            </select>
            <a
              href={`https://www.google.com/maps/search/${selectedSpecialty}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-teal-800 transition"
            >
              <MapPin className="h-4 w-4" />
              <span>Find Nearby</span>
            </a>
            <a
              href="https://esanjeevani.mohfw.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-teal-700 bg-white px-5 py-3 text-sm font-extrabold text-teal-800 hover:bg-teal-50 transition"
            >
              <span>Free Govt Doctor</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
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

        {/* Dedicated Care Categories: Senior Citizens, Specially-Abled & Medical Machines E-Commerce */}
        <div className="grid gap-4 md:grid-cols-3 pt-1">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">
              Senior Citizens Care
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Elder Line (14567), home nursing, BP/Sugar monitors, walkers &amp; daily medicine reminders.
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href="tel:14567"
                className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
              >
                Call Elder Line 14567
              </a>
              <a
                href="#devices"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:border-teal-700"
              >
                Senior Devices
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">
              Specially-Abled &amp; Speech/Mobility
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Non-verbal AI speech, wheelchairs, hearing aids, Braille &amp; UDID / Niramaya insurance support.
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href="#ai-tools"
                className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
              >
                Open Speak AI
              </a>
              <a
                href="#devices"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:border-teal-700"
              >
                Assistive Gear
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900">
              Medical Machines &amp; Medicines Store
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              BP monitor, Glucometer, Oximeter, Nebulizer, Oxygen Concentrator &amp; online medicines.
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href="https://www.1mg.com/categories/medical-devices-16"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-800"
              >
                Machines (1mg)
              </a>
              <a
                href="https://www.apollopharmacy.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:border-teal-700"
              >
                Apollo Pharmacy
              </a>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 2. Health Tools: Prescription Desk, Ambulance GPS, Medicine Reminder & Vault */}
      {(mode === 'all' || mode === 'tools') && (
      <div className="space-y-6">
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

      {/* Medication Dose Reminder & Health Record Vault + Blood Bank / ICU */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Medication & Dose Adherence Reminder */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Medicine &amp; Dose Reminder
                </h2>
                <p className="text-xs text-slate-600">
                  Track Morning, Afternoon &amp; Night doses (saved in browser)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={speakMedSchedule}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 border border-teal-200 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
            >
              <Volume2 className="h-4 w-4" />
              <span>Speak Aloud</span>
            </button>
          </div>

          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {meds.map((m) => (
              <div
                key={m.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                  m.taken ? 'border-emerald-200 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleMed(m.id)}
                  className="flex flex-1 items-center gap-2.5 text-left"
                >
                  <CheckCircle2
                    className={`h-5 w-5 shrink-0 ${
                      m.taken ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <div>
                    <span
                      className={`block text-xs sm:text-sm font-bold ${
                        m.taken ? 'line-through text-slate-500' : 'text-slate-900'
                      }`}
                    >
                      {m.name}
                    </span>
                    <span className="text-[11px] font-semibold text-teal-700">{m.slot}</span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => removeMed(m.id)}
                  aria-label={`Remove ${m.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addMed} className="flex flex-wrap gap-2 pt-1">
            <input
              type="text"
              value={newMedName}
              onChange={(e) => setNewMedName(e.target.value)}
              placeholder="Add medicine name..."
              className="flex-1 min-w-[150px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <select
              value={newMedSlot}
              onChange={(e) => setNewMedSlot(e.target.value as MedItem['slot'])}
              aria-label="Medicine timing"
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Night">Night</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Personal Health Record Vault + Blood Bank / ICU / Home Nursing */}
        <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
                <FolderHeart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Health Vault, Blood Bank &amp; ICU
                </h2>
                <p className="text-xs text-slate-600">
                  X-Ray / Lab record notes (local) + ABHA, e-RaktKosh &amp; Hospital Beds
                </p>
              </div>
            </div>
            <a
              href="https://abha.abdm.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
            >
              <span>ABHA ID</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
            {records.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <div>
                  <span className="block text-xs font-bold text-slate-900">{r.title}</span>
                  <span className="text-[11px] font-semibold text-teal-700">
                    {r.category} • {r.date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeRecord(r.id)}
                  aria-label={`Delete ${r.title}`}
                  className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addRecord} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newRecordTitle}
              onChange={(e) => setNewRecordTitle(e.target.value)}
              placeholder="Save report note (e.g. Blood Sugar)..."
              className="flex-1 min-w-[150px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <select
              value={newRecordCat}
              onChange={(e) => setNewRecordCat(e.target.value as HealthRecord['category'])}
              aria-label="Report category"
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="X-Ray / MRI">X-Ray / MRI</option>
              <option value="Blood Test">Blood Test</option>
              <option value="Prescription">Prescription</option>
              <option value="Discharge">Discharge</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              <span>Save</span>
            </button>
          </form>

          <div className="grid gap-2 sm:grid-cols-3 pt-1">
            <a
              href="https://eraktkosh.mohfw.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
            >
              <Droplets className="h-4 w-4" />
              <span>Blood Bank</span>
            </a>
            <a
              href="https://www.google.com/maps/search/hospital+emergency+ICU+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 hover:border-teal-700"
            >
              <BedDouble className="h-4 w-4 text-teal-700" />
              <span>ICU &amp; Beds Map</span>
            </a>
            <a
              href="https://www.google.com/maps/search/home+nursing+and+wheelchair+ambulance+near+me"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 hover:border-teal-700"
            >
              <MapPin className="h-4 w-4 text-teal-700" />
              <span>Home Nursing</span>
            </a>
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
      </div>
      )}
    </section>
  );
};
