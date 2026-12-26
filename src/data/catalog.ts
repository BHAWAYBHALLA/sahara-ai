export type LangCode = 'en' | 'hi' | 'es' | 'ar';
export type CurrencyCode = 'USD' | 'INR' | 'EUR';

export interface AssistiveDevice {
  id: string;
  name: string;
  category: 'speech' | 'hearing' | 'mobility' | 'vision';
  tagline: string;
  description: string;
  howItWorks: string;
  origin: string;
  priceUSD: number;
  availability: string;
  badge: string;
  specs: string[];
  regulatoryNote: string;
}

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  INR: { symbol: '₹', rate: 84, label: 'INR (₹)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
};

export const UI_COPY: Record<
  LangCode,
  {
    langName: string;
    dir: 'ltr' | 'rtl';
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaTools: string;
    ctaStore: string;
    trust1: string;
    trust2: string;
    trust3: string;
    suiteTitle: string;
    suiteSubtitle: string;
    storeTitle: string;
    storeSubtitle: string;
    missionTitle: string;
    missionBody: string;
  }
> = {
  en: {
    langName: 'English',
    dir: 'ltr',
    heroBadge: 'Global Accessibility Platform • saharaai.com',
    heroTitle: 'AI & Assistive Hardware for Every Voice, Step, and Sense.',
    heroSubtitle:
      'Free browser-based AI tools for speech, live hearing captions, and daily mobility — paired with specialized global assistive devices like Electrolarynx & Smart Canes delivered anywhere.',
    ctaTools: 'Launch Free AI Tools',
    ctaStore: 'Explore Assistive Store',
    trust1: '100% Free Core AI Tools',
    trust2: 'Works Worldwide (Offline-Ready)',
    trust3: 'Global Sourcing & Support',
    suiteTitle: 'Interactive AI Assistive Suite',
    suiteSubtitle: 'Try real browser-powered speech, live captions, and mobility/SOS support right now — no sign-up required.',
    storeTitle: 'Global Assistive Instruments Store',
    storeSubtitle: 'Hard-to-find medical and daily independence hardware curated from global manufacturers for India & worldwide delivery.',
    missionTitle: 'Honest Support, Built for Real Independence',
    missionBody:
      'AI cannot medically cure lifelong conditions, but the right combination of intelligent software and specialized hardware removes everyday barriers in communication, hearing, stairs, and mobility.',
  },
  hi: {
    langName: 'हिन्दी',
    dir: 'ltr',
    heroBadge: 'ग्लोबल एक्सेसिबिलिटी प्लेटफॉर्म • saharaai.com',
    heroTitle: 'हर आवाज़, हर कदम और हर ज़रूरत के लिए AI और सहायक उपकरण।',
    heroSubtitle:
      'बोलने, सुनने और चलने-फिरने में मदद करने वाले मुफ़्त AI टूल्स — साथ ही Electrolarynx और स्मार्ट केन जैसे विशेष ग्लोबल उपकरण अब एक ही जगह।',
    ctaTools: 'मुफ़्त AI टूल्स शुरू करें',
    ctaStore: 'सहायक उपकरण देखें',
    trust1: '100% मुफ़्त मुख्य AI टूल्स',
    trust2: 'पूरी दुनिया में उपलब्ध',
    trust3: 'ग्लोबल सोर्सिंग और सपोर्ट',
    suiteTitle: 'इंटरैक्टिव AI असिस्टिव सूट',
    suiteSubtitle: 'बिना लॉगिन किए अभी बोलने, लाइव कैप्शन और मोबिलिटी/SOS टूल्स का इस्तेमाल करें।',
    storeTitle: 'ग्लोबल असिस्टिव इंस्ट्रूमेंट्स स्टोर',
    storeSubtitle: 'भारत और दुनिया भर में मुश्किल से मिलने वाले विशेष सहायक उपकरण, सही जानकारी और सोर्सिंग के साथ।',
    missionTitle: 'सच्ची मदद, आत्मनिर्भरता के लिए',
    missionBody:
      'AI किसी स्थायी बीमारी को ठीक नहीं कर सकता, लेकिन सही सॉफ्टवेयर और विशेष सहायक उपकरण रोज़मर्रा की बातचीत, सुनने और चलने-फिरने की बाधाओं को काफी हद तक कम कर सकते हैं।',
  },
  es: {
    langName: 'Español',
    dir: 'ltr',
    heroBadge: 'Plataforma Global de Accesibilidad • saharaai.com',
    heroTitle: 'IA y Hardware Asistivo para Cada Voz, Paso y Sentido.',
    heroSubtitle:
      'Herramientas gratuitas de IA para el habla, subtítulos en vivo y movilidad diaria, junto con dispositivos globales especializados como Electrolaringe y Bastones Inteligentes.',
    ctaTools: 'Abrir Herramientas IA',
    ctaStore: 'Explorar Tienda Asistiva',
    trust1: 'Herramientas IA 100% Gratis',
    trust2: 'Disponible en Todo el Mundo',
    trust3: 'Envío y Soporte Global',
    suiteTitle: 'Suite Interactiva de IA Asistiva',
    suiteSubtitle: 'Prueba ahora mismo síntesis de voz, subtítulos en vivo y asistencia SOS sin registro.',
    storeTitle: 'Tienda Global de Instrumentos Asistivos',
    storeSubtitle: 'Dispositivos especializados difíciles de conseguir, seleccionados de fabricantes globales.',
    missionTitle: 'Apoyo Real para la Independencia Diaria',
    missionBody:
      'La IA no reemplaza la atención médica, pero combinar software inteligente con hardware especializado elimina barreras diarias.',
  },
  ar: {
    langName: 'العربية',
    dir: 'rtl',
    heroBadge: 'منصة إتاحة عالمية • saharaai.com',
    heroTitle: 'ذكاء اصطناعي وأجهزة مساعدة لكل صوت وخطوة.',
    heroSubtitle:
      'أدوات ذكاء اصطناعي مجانية للنطق والترجمة الفورية والحركة اليومية، مع أجهزة عالمية متخصصة مثل الحنجرة الإلكترونية والعصا الذكية.',
    ctaTools: 'تشغيل أدوات الذكاء الاصطناعي',
    ctaStore: 'تصفح متجر الأجهزة',
    trust1: 'أدوات أساسية مجانية 100%',
    trust2: 'يعمل في جميع أنحاء العالم',
    trust3: 'توريد ودعم عالمي',
    suiteTitle: 'مجموعة الذكاء الاصطناعي المساعدة',
    suiteSubtitle: 'جرب تحويل النص إلى كلام والترجمة الفورية ونداء الطوارئ مجاناً الآن.',
    storeTitle: 'متجر الأجهزة المساعدة العالمي',
    storeSubtitle: 'أجهزة طبية ومساعدة متخصصة يصعب العثور عليها محلياً مع شحن عالمي.',
    missionTitle: 'دعم صادق لاستقلالية حقيقية',
    missionBody:
      'الذكاء الاصطناعي لا يعالج الحالات المزمنة طبياً، لكنه مع الأجهزة المناسبة يزيل العوائق اليومية في التواصل والحركة.',
  },
};

export const QUICK_PHRASES: Record<LangCode, { label: string; text: string }[]> = {
  en: [
    { label: 'Water / Help', text: 'Excuse me, could you please help me with a glass of water?' },
    { label: 'Speak Slowly', text: 'I use an assistive communicator. Please speak slowly and clearly.' },
    { label: 'Ramp / Elevator', text: 'Could you guide me to the nearest wheelchair ramp or elevator?' },
    { label: 'Medical Alert', text: 'I need medical assistance. Please check my emergency contact card.' },
    { label: 'Thank You', text: 'Thank you very much for your patience and kindness.' },
  ],
  hi: [
    { label: 'पानी / मदद', text: 'कृपया क्या आप मुझे थोड़ा पानी देने में मदद कर सकते हैं?' },
    { label: 'धीरे बोलें', text: 'मैं असिस्टिव कम्युनिकेटर का उपयोग कर रहा हूँ। कृपया धीरे और साफ़ बोलें।' },
    { label: 'रैंप / लिफ्ट', text: 'कृपया मुझे नज़दीकी लिफ्ट या रैंप का रास्ता बताएं।' },
    { label: 'मेडिकल मदद', text: 'मुझे मेडिकल मदद की ज़रूरत है। कृपया मेरा इमरजेंसी कार्ड देखें।' },
    { label: 'धन्यवाद', text: 'आपके धैर्य और मदद के लिए बहुत-बहुत धन्यवाद।' },
  ],
  es: [
    { label: 'Agua / Ayuda', text: 'Disculpe, ¿podría ayudarme con un vaso de agua?' },
    { label: 'Hable Despacio', text: 'Uso un comunicador asistivo. Por favor hable despacio.' },
    { label: 'Rampa / Ascensor', text: '¿Podría indicarme dónde está la rampa o el ascensor?' },
    { label: 'Alerta Médica', text: 'Necesito asistencia médica. Por favor revise mi tarjeta.' },
    { label: 'Gracias', text: 'Muchas gracias por su paciencia y amabilidad.' },
  ],
  ar: [
    { label: 'ماء / مساعدة', text: 'من فضلك، هل يمكنك مساعدتي بكوب من الماء؟' },
    { label: 'تحدث ببطء', text: 'أستخدم جهاز تواصل مساعد. يرجى التحدث ببطء ووضوح.' },
    { label: 'مصعد / منحدر', text: 'هل يمكنك إرشادي إلى أقرب مصعد أو منحدر؟' },
    { label: 'طوارئ طبية', text: 'أحتاج إلى مساعدة طبية. يرجى فحص بطاقة الطوارئ الخاصة بي.' },
    { label: 'شكراً لك', text: 'شكراً جزيلاً على صبرك ولطفك.' },
  ],
};

export const ASSISTIVE_DEVICES: AssistiveDevice[] = [
  {
    id: 'electrolarynx-pro',
    name: 'Sahara VoicePro Electrolarynx',
    category: 'speech',
    tagline: 'Handheld vibrating speech aid for throat or oral use — clear voice in seconds.',
    description:
      'Designed for individuals after laryngectomy, tracheostomy, vocal cord paralysis, or severe speech impairment. Gently press against the neck/cheek (or use the included oral straw adapter) and mouth words naturally to produce clear, intelligible speech.',
    howItWorks:
      'Generates smooth acoustic vibrations that resonate through the oral cavity as you shape words, with adjustable pitch and volume dials.',
    origin: 'Imported (Germany / USA Medical Grade)',
    priceUSD: 289,
    availability: 'Global Shipping • 5–8 Days to India',
    badge: 'Most Requested',
    specs: [
      'Dual-tone pitch & volume control',
      'Includes oral adapter tube for post-surgery comfort',
      'USB-C rechargeable (24h battery)',
      'Lightweight 135g ergonomic body',
    ],
    regulatoryNote:
      'Speech-aid assistive device. Consult an ENT or speech-language pathologist for post-surgical placement guidance. Imported with CDSCO/CE documentation.',
  },
  {
    id: 'ultrasonic-smart-cane',
    name: 'AeroSense Ultrasonic Smart Cane',
    category: 'vision',
    tagline: 'Obstacle-detecting walking cane with gentle haptic vibration & LED safety.',
    description:
      'Detects head-height, waist-height, and ground-level obstacles up to 3 meters ahead before physical contact, alerting the user via intuitive handle vibrations.',
    howItWorks:
      'Dual ultrasonic + ToF sensors scan the path ahead and translate distance into proportional pulse vibrations in the grip.',
    origin: 'Global Partner (UK / Japan)',
    priceUSD: 149,
    availability: 'In Stock • Worldwide Express',
    badge: 'Vision & Balance',
    specs: [
      '3-meter forward & overhead obstacle detection',
      'Water-resistant IP65 foldable aluminum shaft',
      'Night-visibility LED strip',
      '20-day standby battery',
    ],
    regulatoryNote: 'Non-invasive mobility & orientation aid. Safe for daily indoor/outdoor use.',
  },
  {
    id: 'bone-conduction-amp',
    name: 'ClearWave Bone-Conduction Hearing Aid',
    category: 'hearing',
    tagline: 'Open-ear DSP speech amplifier — zero ear-canal pressure or whistling.',
    description:
      'Ideal for conductive hearing loss, elderly users, or people who find traditional in-ear hearing aids uncomfortable. Delivers crisp speech frequencies directly via cheekbone vibration.',
    howItWorks:
      'Dual beamforming microphones isolate human voices from background crowd noise and transmit clear audio through bone conduction.',
    origin: 'Imported (South Korea / EU)',
    priceUSD: 179,
    availability: 'Global Shipping • 7 Days',
    badge: 'Zero Ear Pain',
    specs: [
      'AI background noise reduction',
      'Bluetooth 5.3 for phone calls & Sahara AI Captions',
      'Sweatproof titanium frame',
      '14-hour continuous use',
    ],
    regulatoryNote:
      'Assistive listening amplifier. For severe sensorineural loss, pair with an audiologist evaluation.',
  },
  {
    id: 'stair-assist-walker',
    name: 'StepEase Balance & Stair-Assist Walker',
    category: 'mobility',
    tagline: 'Self-locking ergonomic support frame built for stairs, curbs, and uneven floors.',
    description:
      'Gives steady confidence to seniors, stroke-recovery patients, and anyone facing balance challenges on stairs or slopes.',
    howItWorks:
      'Auto-braking rubberized feet lock instantly under downward weight while adjustable dual-height grips help users rise from chairs or climb steps safely.',
    origin: 'Global Rehabilitation Partner (EU)',
    priceUSD: 215,
    availability: 'Ships Globally • Assembly-Free',
    badge: 'Stair & Balance',
    specs: [
      'Supports up to 150 kg (330 lbs)',
      'Auto-locking stair-edge stabilizer',
      'Folds flat in 2 seconds for car/auto travel',
      'Aircraft-grade 4.2 kg frame',
    ],
    regulatoryNote: 'CE-certified mechanical mobility aid. Includes home safety checklist.',
  },
  {
    id: 'head-mouse-nano',
    name: 'AbleCursor Wireless Head & Eye Controller',
    category: 'mobility',
    tagline: 'Control laptops, tablets, and phones hands-free using gentle head motion or blink.',
    description:
      'Empowers users with limited hand/arm mobility, spinal injuries, or tremors to browse, type, and work independently without touching a mouse.',
    howItWorks:
      'Clips onto glasses or a headband and connects via Bluetooth HID — works out of the box with Windows, Mac, Android, and iOS.',
    origin: 'Imported (Canada / Israel)',
    priceUSD: 245,
    availability: 'Global Express Delivery',
    badge: 'Hands-Free Tech',
    specs: [
      'Zero drivers needed (Standard Bluetooth Mouse)',
      'Dwell-click & puff/blink switch support',
      'Ultra-light 18g clip-on sensor',
      'Works with Sahara AI Speech Bridge',
    ],
    regulatoryNote: 'Standard HID assistive input peripheral.',
  },
  {
    id: 'pocket-braille-pad',
    name: 'TactileGo 20-Cell Braille & Audio Reader',
    category: 'vision',
    tagline: 'Compact refreshable Braille display with instant Hindi & English audio sync.',
    description:
      'Connects to smartphones and laptops to convert messages, books, and web pages into crisp refreshable Braille cells on the go.',
    howItWorks:
      '20 piezo-electric Braille cells refresh silently in real time alongside optional voice readout.',
    origin: 'Global Partner (USA / Germany)',
    priceUSD: 499,
    availability: 'Pre-Order • Subsidized NGO Pricing Available',
    badge: 'Braille + Audio',
    specs: [
      '20-cell high-durability Braille line',
      'Supports English, Hindi, Spanish & Arabic',
      'Perkins-style quiet input keys',
      'USB-C & Bluetooth multi-device',
    ],
    regulatoryNote: 'Educational & accessibility hardware. Institutional/NGO discounts available.',
  },
];
