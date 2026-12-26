export type LangCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'mr'
  | 'ta'
  | 'te'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'es'
  | 'fr'
  | 'ar'
  | 'de';
export type CurrencyCode = 'USD' | 'INR' | 'EUR';

export interface VoiceLanguageOption {
  code: string;
  label: string;
  group: 'India' | 'Global';
  phrases: {
    hello?: string;
    water: string;
    slowly: string;
    ramp: string;
    medical: string;
    thanks: string;
    yes: string;
    no: string;
    attention: string;
  };
}

export const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  {
    code: 'en-US',
    label: 'English (Global)',
    group: 'Global',
    phrases: {
      hello: 'Hello! Nice to meet you.',
      water: 'Excuse me, could you please help me with a glass of water?',
      slowly: 'I use an assistive communicator. Please speak slowly and clearly.',
      ramp: 'Could you guide me to the nearest wheelchair ramp or elevator?',
      medical: 'I need medical assistance. Please check my emergency contact card.',
      thanks: 'Thank you very much for your patience and kindness.',
      yes: 'Yes, thank you.',
      no: 'No, thank you.',
      attention: 'Please help me, I need your attention.',
    },
  },
  {
    code: 'en-IN',
    label: 'English (India)',
    group: 'India',
    phrases: {
      hello: 'Hello! How can we talk?',
      water: 'Excuse me, could you please help me with a glass of water?',
      slowly: 'Please speak slowly and clearly.',
      ramp: 'Could you show me the nearest lift or ramp?',
      medical: 'I need medical help. Please check my emergency contact.',
      thanks: 'Thank you very much.',
      yes: 'Yes.',
      no: 'No.',
      attention: 'Please help me, I need your attention.',
    },
  },
  {
    code: 'hi-IN',
    label: 'हिन्दी (Hindi)',
    group: 'India',
    phrases: {
      hello: 'नमस्ते! आपसे मिलकर अच्छा लगा।',
      water: 'कृपया क्या आप मुझे थोड़ा पानी दे सकते हैं?',
      slowly: 'कृपया धीरे और साफ़ बोलें।',
      ramp: 'कृपया मुझे नज़दीकी लिफ्ट या रैंप का रास्ता बताएं।',
      medical: 'मुझे मेडिकल मदद की ज़रूरत है। कृपया मेरा इमरजेंसी कार्ड देखें।',
      thanks: 'आपकी मदद के लिए बहुत-बहुत धन्यवाद।',
      yes: 'हाँ।',
      no: 'नहीं।',
      attention: 'कृपया मेरी मदद करें, मुझे ध्यान चाहिए।',
    },
  },
  {
    code: 'gu-IN',
    label: 'ગુજરાતી (Gujarati)',
    group: 'India',
    phrases: {
      hello: 'નમસ્તે! કેમ છો?',
      water: 'મહેરબાની કરીને મને થોડું પાણી આપશો?',
      slowly: 'મહેરબાની કરીને ધીમે અને સ્પષ્ટ બોલો.',
      ramp: 'નજીકની લિફ્ટ અથવા રેમ્પ ક્યાં છે?',
      medical: 'મને તાત્કાલિક મેડિકલ મદદની જરૂર છે.',
      thanks: 'તમારી મદદ બદલ ખૂબ ખૂબ આભાર.',
      yes: 'હા.',
      no: 'ના.',
      attention: 'મહેરબાની કરીને મારી મદદ કરો.',
    },
  },
  {
    code: 'mr-IN',
    label: 'मराठी (Marathi)',
    group: 'India',
    phrases: {
      hello: 'नमस्कार! कसे आहात?',
      water: 'कृपया मला थोडे पाणी मिळेल का?',
      slowly: 'कृपया हळू आणि स्पष्ट बोला.',
      ramp: 'जवळची लिफ्ट किंवा रॅम्प कुठे आहे?',
      medical: 'मला तातडीच्या वैद्यकीय मदतीची गरज आहे.',
      thanks: 'तुमच्या मदतीबद्दल खूप खूप धन्यवाद.',
      yes: 'होय.',
      no: 'नाही.',
      attention: 'कृपया मला मदत करा.',
    },
  },
  {
    code: 'pa-IN',
    label: 'ਪੰਜਾਬੀ (Punjabi)',
    group: 'India',
    phrases: {
      hello: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?',
      water: 'ਕਿਰਪਾ ਕਰਕੇ ਮੈਨੂੰ ਥੋੜ੍ਹਾ ਪਾਣੀ ਦੇ ਸਕਦੇ ਹੋ?',
      slowly: 'ਕਿਰਪਾ ਕਰਕੇ ਹੌਲੀ ਅਤੇ ਸਾਫ਼ ਬੋਲੋ।',
      ramp: 'ਨੇੜੇ ਦੀ ਲਿਫਟ ਜਾਂ ਰੈਂਪ ਕਿੱਥੇ ਹੈ?',
      medical: 'ਮੈਨੂੰ ਤੁਰੰਤ ਮੈਡੀਕਲ ਮਦਦ ਦੀ ਲੋੜ ਹੈ।',
      thanks: 'ਤੁਹਾਡੀ ਮਦਦ ਲਈ ਬਹੁਤ-ਬਹੁਤ ਧੰਨਵਾਦ।',
      yes: 'ਹਾਂ।',
      no: 'ਨਹੀਂ।',
      attention: 'ਕਿਰਪਾ ਕਰਕੇ ਮੇਰੀ ਮਦਦ ਕਰੋ।',
    },
  },
  {
    code: 'bn-IN',
    label: 'বাংলা (Bengali)',
    group: 'India',
    phrases: {
      water: 'দয়া করে আমাকে একটু জল দেবেন?',
      slowly: 'দয়া করে ধীরে এবং স্পষ্ট করে বলুন।',
      ramp: 'কাছের লিফট বা র‍্যাম্প কোথায়?',
      medical: 'আমার জরুরি চিকিৎসা সাহায্যের প্রয়োজন।',
      thanks: 'আপনার সাহায্যের জন্য অনেক ধন্যবাদ।',
      yes: 'হ্যাঁ।',
      no: 'না।',
      attention: 'দয়া করে আমাকে সাহায্য করুন।',
    },
  },
  {
    code: 'ta-IN',
    label: 'தமிழ் (Tamil)',
    group: 'India',
    phrases: {
      water: 'தயவுசெய்து எனக்கு கொஞ்சம் தண்ணீர் கொடுப்பீர்களா?',
      slowly: 'தயவுசெய்து மெதுவாகவும் தெளிவாகவும் பேசுங்கள்.',
      ramp: 'அருகிலுள்ள லிப்ட் அல்லது சாய்வுதளம் எங்கே உள்ளது?',
      medical: 'எனக்கு அவசர மருத்துவ உதவி தேவை.',
      thanks: 'உங்கள் உதவிக்கு மிக்க நன்றி.',
      yes: 'ஆம்.',
      no: 'இல்லை.',
      attention: 'தயவுசெய்து எனக்கு உதவுங்கள்.',
    },
  },
  {
    code: 'te-IN',
    label: 'తెలుగు (Telugu)',
    group: 'India',
    phrases: {
      water: 'దయచేసి నాకు కొంచెం నీళ్ళు ఇస్తారా?',
      slowly: 'దయచేసి నెమ్మదిగా మరియు స్పష్టంగా మాట్లాడండి.',
      ramp: 'దగ్గరలో ఉన్న లిఫ్ట్ లేదా ర్యాంప్ ఎక్కడ ఉంది?',
      medical: 'నాకు తక్షణ వైద్య సహాయం అవసరం.',
      thanks: 'మీ సహాయానికి చాలా ధన్యవాదాలు.',
      yes: 'అవును.',
      no: 'కాదు.',
      attention: 'దయచేసి నాకు సహాయం చేయండి.',
    },
  },
  {
    code: 'kn-IN',
    label: 'ಕನ್ನಡ (Kannada)',
    group: 'India',
    phrases: {
      water: 'ದಯವಿಟ್ಟು ನನಗೆ ಸ್ವಲ್ಪ ನೀರು ಕೊಡುತ್ತೀರಾ?',
      slowly: 'ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮತ್ತು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.',
      ramp: 'ಹತ್ತಿರದ ಲಿಫ್ಟ್ ಅಥವಾ ರ‍್ಯಾಂಪ್ ಎಲ್ಲಿದೆ?',
      medical: 'ನನಗೆ ತುರ್ತು ವೈದ್ಯಕೀಯ ಸಹಾಯ ಬೇಕು.',
      thanks: 'ನಿಮ್ಮ ಸಹಾಯಕ್ಕೆ ತುಂಬಾ ಧನ್ಯವಾದಗಳು.',
      yes: 'ಹೌದು.',
      no: 'ಇಲ್ಲ.',
      attention: 'ದಯವಿಟ್ಟು ನನಗೆ ಸಹಾಯ ಮಾಡಿ.',
    },
  },
  {
    code: 'ml-IN',
    label: 'മലയാളം (Malayalam)',
    group: 'India',
    phrases: {
      water: 'ദയവായി എനിക്ക് കുറച്ച് വെള്ളം തരാമോ?',
      slowly: 'ദയവായി പതുക്കെ വ്യക്തമായി സംസാരിക്കൂ.',
      ramp: 'അടുത്തുള്ള ലിഫ്റ്റ് അല്ലെങ്കിൽ റാമ്പ് എവിടെയാണ്?',
      medical: 'എനിക്ക് അടിയന്തര വൈദ്യസഹായം ആവശ്യമാണ്.',
      thanks: 'നിങ്ങളുടെ സഹായത്തിന് വളരെ നന്ദി.',
      yes: 'അതെ.',
      no: 'അല്ല.',
      attention: 'ദയവായി എന്നെ സഹായിക്കൂ.',
    },
  },
  {
    code: 'ur-PK',
    label: 'اردو (Urdu)',
    group: 'India',
    phrases: {
      water: 'براہِ کرم مجھے تھوڑا پانی دے دیں۔',
      slowly: 'براہِ کرم آہستہ اور واضح بولیں۔',
      ramp: 'قریبی لفٹ یا ریمپ کہاں ہے؟',
      medical: 'مجھے فوری طبی امداد کی ضرورت ہے۔',
      thanks: 'آپ کی مدد کا بہت شکریہ۔',
      yes: 'جی ہاں۔',
      no: 'نہیں۔',
      attention: 'براہِ کرم میری مدد کریں۔',
    },
  },
  {
    code: 'es-ES',
    label: 'Español (Spanish)',
    group: 'Global',
    phrases: {
      hello: '¡Hola! Mucho gusto.',
      water: 'Disculpe, ¿podría ayudarme con un vaso de agua?',
      slowly: 'Por favor hable despacio y con claridad.',
      ramp: '¿Dónde está el ascensor o la rampa más cercana?',
      medical: 'Necesito asistencia médica urgente.',
      thanks: 'Muchas gracias por su ayuda.',
      yes: 'Sí.',
      no: 'No.',
      attention: 'Por favor ayúdeme, necesito atención.',
    },
  },
  {
    code: 'fr-FR',
    label: 'Français (French)',
    group: 'Global',
    phrases: {
      water: 'Excusez-moi, pourriez-vous me donner un verre d’eau ?',
      slowly: 'Veuillez parler lentement et clairement.',
      ramp: 'Où se trouve l’ascenseur ou la rampe la plus proche ?',
      medical: 'J’ai besoin d’une assistance médicale urgente.',
      thanks: 'Merci beaucoup pour votre aide.',
      yes: 'Oui.',
      no: 'Non.',
      attention: 'S’il vous plaît, aidez-moi.',
    },
  },
  {
    code: 'de-DE',
    label: 'Deutsch (German)',
    group: 'Global',
    phrases: {
      water: 'Entschuldigung, könnten Sie mir bitte ein Glas Wasser geben?',
      slowly: 'Bitte sprechen Sie langsam und deutlich.',
      ramp: 'Wo ist der nächste Aufzug oder die Rampe?',
      medical: 'Ich brauche dringend medizinische Hilfe.',
      thanks: 'Vielen Dank für Ihre Hilfe.',
      yes: 'Ja.',
      no: 'Nein.',
      attention: 'Bitte helfen Sie mir.',
    },
  },
  {
    code: 'ar-SA',
    label: 'العربية (Arabic)',
    group: 'Global',
    phrases: {
      hello: 'مرحباً! كيف حالك؟',
      water: 'من فضلك، هل يمكنك مساعدتي بكوب من الماء؟',
      slowly: 'يرجى التحدث ببطء ووضوح.',
      ramp: 'أين أقرب مصعد أو منحدر؟',
      medical: 'أحتاج إلى مساعدة طبية عاجلة.',
      thanks: 'شكراً جزيلاً على مساعدتك.',
      yes: 'نعم.',
      no: 'لا.',
      attention: 'من فضلك ساعدني.',
    },
  },
  {
    code: 'pt-BR',
    label: 'Português (Portuguese)',
    group: 'Global',
    phrases: {
      water: 'Com licença, poderia me ajudar com um copo de água?',
      slowly: 'Por favor, fale devagar e com clareza.',
      ramp: 'Onde fica o elevador ou a rampa mais próxima?',
      medical: 'Preciso de ajuda médica urgente.',
      thanks: 'Muito obrigado pela sua ajuda.',
      yes: 'Sim.',
      no: 'Não.',
      attention: 'Por favor, me ajude.',
    },
  },
  {
    code: 'ja-JP',
    label: '日本語 (Japanese)',
    group: 'Global',
    phrases: {
      water: 'すみません、お水をいただけますか？',
      slowly: 'ゆっくり、はっきり話してください。',
      ramp: '一番近いエレベーターやスロープはどこですか？',
      medical: '医療の助けが必要です。',
      thanks: 'ご協力ありがとうございます。',
      yes: 'はい。',
      no: 'いいえ。',
      attention: '助けてください。',
    },
  },
  {
    code: 'zh-CN',
    label: '中文 (Chinese)',
    group: 'Global',
    phrases: {
      water: '请问可以给我一杯水吗？',
      slowly: '请说慢一点、清楚一点。',
      ramp: '最近的电梯或无障碍坡道在哪里？',
      medical: '我需要紧急医疗帮助。',
      thanks: '非常感谢您的帮助。',
      yes: '是的。',
      no: '不是。',
      attention: '请帮帮我。',
    },
  },
  {
    code: 'ko-KR',
    label: '한국어 (Korean)',
    group: 'Global',
    phrases: {
      water: '실례지만 물 한 잔만 주시겠어요?',
      slowly: '천천히 명확하게 말씀해 주세요.',
      ramp: '가장 가까운 엘리베이터나 경사로가 어디에 있나요?',
      medical: '응급 의료 도움이 필요합니다.',
      thanks: '도와주셔서 감사합니다.',
      yes: '네.',
      no: '아니요.',
      attention: '도와주세요.',
    },
  },
  {
    code: 'ru-RU',
    label: 'Русский (Russian)',
    group: 'Global',
    phrases: {
      water: 'Извините, не могли бы вы дать мне стакан воды?',
      slowly: 'Пожалуйста, говорите медленно и четко.',
      ramp: 'Где ближайший лифт или пандус?',
      medical: 'Мне нужна срочная медицинская помощь.',
      thanks: 'Большое спасибо за помощь.',
      yes: 'Да.',
      no: 'Нет.',
      attention: 'Пожалуйста, помогите мне.',
    },
  },
];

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

export interface UiCopyEntry {
  langName: string;
  dir: 'ltr' | 'rtl';
  headerTagline: string;
  ambulanceBtn: string;
  receptionBadge: string;
  receptionTitle: string;
  receptionSubtitle: string;
  listenGuide: string;
  dept1Title: string;
  dept1Sub: string;
  dept2Title: string;
  dept2Sub: string;
  dept3Title: string;
  dept3Sub: string;
  dept4Title: string;
  dept4Sub: string;
  storeTitle: string;
  storeSubtitle: string;
  footerDisclaimer: string;
}

const EN_BASE: UiCopyEntry = {
  langName: 'English',
  dir: 'ltr',
  headerTagline: 'All-in-One Medical & Care Hub',
  ambulanceBtn: '108 Ambulance',
  receptionBadge: 'Patient Reception & Help Desk',
  receptionTitle: 'Everything You Need — In One Simple Care Portal',
  receptionSubtitle:
    'Tap any department below: Speak without voice, read what doctors say, call 108 SOS, or order medical devices.',
  listenGuide: 'Listen to Guide',
  dept1Title: '1. OPD Speak Desk',
  dept1Sub: 'Mouth, Signs & Mic',
  dept2Title: '2. Doctor Captions',
  dept2Sub: 'Read in big letters',
  dept3Title: '3. Emergency Ward',
  dept3Sub: '108 Call & SOS Alarm',
  dept4Title: '4. Medical Store',
  dept4Sub: 'Devices & Insurance',
  storeTitle: 'Global Assistive Instruments Store',
  storeSubtitle:
    'Hard-to-find medical and daily independence hardware curated from global manufacturers for India & worldwide delivery.',
  footerDisclaimer:
    'Digital Medical & Accessibility Directory • Connects verified services; not a substitute for clinical diagnosis',
};

export const UI_COPY: Record<LangCode, UiCopyEntry> = {
  en: EN_BASE,
  hi: {
    langName: 'हिन्दी (Hindi)',
    dir: 'ltr',
    headerTagline: 'ऑल-इन-वन मेडिकल और केयर हब',
    ambulanceBtn: '108 एम्बुलेंस',
    receptionBadge: 'पेशेंट रिसेप्शन और हेल्प डेस्क',
    receptionTitle: 'आपकी हर ज़रूरत — एक आसान केयर पोर्टल में',
    receptionSubtitle:
      'नीचे कोई भी विभाग चुनें: बिना आवाज़ बोलें, डॉक्टर की बात बड़े अक्षरों में पढ़ें, 108 SOS कॉल करें, या मेडिकल उपकरण मंगाएँ।',
    listenGuide: 'गाइड सुनें',
    dept1Title: '1. OPD बोलने का डेस्क',
    dept1Sub: 'मुँह, इशारे और माइक',
    dept2Title: '2. डॉक्टर कैप्शन',
    dept2Sub: 'बड़े अक्षरों में पढ़ें',
    dept3Title: '3. इमरजेंसी वार्ड',
    dept3Sub: '108 कॉल और SOS अलार्म',
    dept4Title: '4. मेडिकल स्टोर',
    dept4Sub: 'मशीनें और बीमा',
    storeTitle: 'ग्लोबल असिस्टिव और मेडिकल उपकरण स्टोर',
    storeSubtitle: 'भारत और दुनिया भर में उपलब्ध विशेष मेडिकल व सहायक उपकरण।',
    footerDisclaimer: 'डिजिटल मेडिकल डायरेक्टरी • सत्यापित सेवाओं को जोड़ती है, यह स्वयं क्लिनिक या अस्पताल नहीं है',
  },
  bn: {
    ...EN_BASE,
    langName: 'বাংলা (Bengali)',
    headerTagline: 'অল-ইন-ওয়ান মেডিকেল ও কেয়ার হাব',
    ambulanceBtn: '108 অ্যাম্বুলেন্স',
    receptionBadge: 'রোগী রিসেপশন ও হেল্প ডেস্ক',
    receptionTitle: 'আপনার সব প্রয়োজন — এক সহজ কেয়ার পোর্টালে',
    listenGuide: 'গাইড শুনুন',
    dept1Title: '1. OPD স্পিক ডেস্ক',
    dept2Title: '2. ডাক্তার ক্যাপশন',
    dept3Title: '3. জরুরি বিভাগ',
    dept4Title: '4. মেডিকেল স্টোর',
    storeTitle: 'গ্লোবাল মেডিকেল ও সহায়ক যন্ত্র স্টোর',
  },
  mr: {
    ...EN_BASE,
    langName: 'मराठी (Marathi)',
    headerTagline: 'ऑल-इन-वन मेडिकल आणि केअर हब',
    ambulanceBtn: '108 रुग्णवाहिका',
    receptionBadge: 'रुग्ण स्वागत व मदत कक्ष',
    receptionTitle: 'तुमची प्रत्येक गरज — एका सोप्या केअर पोर्टलमध्ये',
    listenGuide: 'मार्गदर्शक ऐका',
    dept1Title: '1. OPD बोलण्याचे डेस्क',
    dept2Title: '2. डॉक्टर कॅप्शन',
    dept3Title: '3. आपत्कालीन कक्ष',
    dept4Title: '4. मेडिकल स्टोअर',
    storeTitle: 'ग्लोबल मेडिकल व सहाय्यक उपकरणे स्टोअर',
  },
  ta: {
    ...EN_BASE,
    langName: 'தமிழ் (Tamil)',
    headerTagline: 'அனைத்து மருத்துவ மற்றும் பராமரிப்பு மையம்',
    ambulanceBtn: '108 ஆம்புலன்ஸ்',
    receptionBadge: 'நோயாளர் உதவி மையம்',
    receptionTitle: 'உங்களுக்குத் தேவையான அனைத்தும் — ஒரே எளிய போர்ட்டலில்',
    listenGuide: 'வழிகாட்டியைக் கேளுங்கள்',
    dept1Title: '1. OPD பேச்சு உதவி',
    dept2Title: '2. மருத்துவர் உரை',
    dept3Title: '3. அவசர பிரிவு',
    dept4Title: '4. மருத்துவ கடை',
    storeTitle: 'உலகளாவிய மருத்துவ கருவிகள் அங்காடி',
  },
  te: {
    ...EN_BASE,
    langName: 'తెలుగు (Telugu)',
    headerTagline: 'ఆల్-ఇన్-వన్ మెడికల్ & కేర్ హబ్',
    ambulanceBtn: '108 అంబులెన్స్',
    receptionBadge: 'రోగుల సహాయ కేంద్రం',
    receptionTitle: 'మీకు కావలసినవన్నీ — ఒకే సులభమైన పోర్టల్‌లో',
    listenGuide: 'గైడ్ వినండి',
    dept1Title: '1. OPD స్పీక్ డెస్క్',
    dept2Title: '2. డాక్టర్ క్యాప్షన్స్',
    dept3Title: '3. అత్యవసర విభాగం',
    dept4Title: '4. మెడికల్ స్టోర్',
    storeTitle: 'గ్లోబల్ మెడికల్ & సహాయక పరికరాల స్టోర్',
  },
  gu: {
    ...EN_BASE,
    langName: 'ગુજરાતી (Gujarati)',
    headerTagline: 'ઓલ-ઇન-વન મેડિકલ અને કેર હબ',
    ambulanceBtn: '108 એમ્બ્યુલન્સ',
    receptionBadge: 'દર્દી રિસેપ્શન અને હેલ્પ ડેસ્ક',
    receptionTitle: 'તમારી દરેક જરૂરિયાત — એક સરળ કેર પોર્ટલમાં',
    listenGuide: 'માર્ગદર્શિકા સાંભળો',
    dept1Title: '1. OPD સ્પીક ડેસ્ક',
    dept2Title: '2. ડૉક્ટર કૅપ્શન્સ',
    dept3Title: '3. ઇમરજન્સી વોર્ડ',
    dept4Title: '4. મેડિકલ સ્ટોર',
    storeTitle: 'ગ્લોબલ મેડિકલ અને સહાયક સાધનો સ્ટોર',
  },
  kn: {
    ...EN_BASE,
    langName: 'ಕನ್ನಡ (Kannada)',
    headerTagline: 'ಆಲ್-ಇನ್-ಒನ್ ಮೆಡಿಕಲ್ ಮತ್ತು ಕೇರ್ ಹಬ್',
    ambulanceBtn: '108 ಆಂಬ್ಯುಲೆನ್ಸ್',
    receptionBadge: 'ರೋಗಿಗಳ ಸಹಾಯ ಕೇಂದ್ರ',
    receptionTitle: 'ನಿಮಗೆ ಬೇಕಾದುದೆಲ್ಲವೂ — ಒಂದೇ ಸರಳ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ',
    listenGuide: 'ಮಾರ್ಗದರ್ಶಿ ಕೇಳಿ',
    dept1Title: '1. OPD ಸ್ಪೀಕ್ ಡೆಸ್ಕ್',
    dept2Title: '2. ಡಾಕ್ಟರ್ ಶೀರ್ಷಿಕೆಗಳು',
    dept3Title: '3. ತುರ್ತು ವಿಭಾಗ',
    dept4Title: '4. ಮೆಡಿಕಲ್ ಸ್ಟೋರ್',
    storeTitle: 'ಗ್ಲೋಬಲ್ ವೈದ್ಯಕೀಯ ಉಪಕರಣಗಳ ಮಳಿಗೆ',
  },
  ml: {
    ...EN_BASE,
    langName: 'മലയാളം (Malayalam)',
    headerTagline: 'ഓൾ-ഇൻ-വൺ മെഡിക്കൽ & കെയർ ഹബ്',
    ambulanceBtn: '108 ആംബുലൻസ്',
    receptionBadge: 'രോഗി സഹായ കേന്ദ്രം',
    receptionTitle: 'നിങ്ങൾക്കാവശ്യമുള്ളതെല്ലാം — ഒരൊറ്റ ലളിതമായ പോർട്ടലിൽ',
    listenGuide: 'ഗൈഡ് കേൾക്കുക',
    dept1Title: '1. OPD സ്പീക്ക് ഡെസ്ക്',
    dept2Title: '2. ഡോക്ടർ ക്യാപ്ഷൻ',
    dept3Title: '3. എമർജൻസി വാർഡ്',
    dept4Title: '4. മെഡಿಕൽ സ്റ്റോർ',
    storeTitle: 'ഗ്ലോബൽ മെഡിക്കൽ & സഹായ ഉപകരണ സ്റ്റോർ',
  },
  pa: {
    ...EN_BASE,
    langName: 'ਪੰਜਾਬੀ (Punjabi)',
    headerTagline: 'ਆਲ-ਇਨ-ਵਨ ਮੈਡੀਕਲ ਅਤੇ ਕੇਅਰ ਹੱਬ',
    ambulanceBtn: '108 ਐਂਬੂਲੈਂਸ',
    receptionBadge: 'ਮਰੀਜ਼ ਸਹਾਇਤਾ ਡੈਸਕ',
    receptionTitle: 'ਤੁਹਾਡੀ ਹਰ ਲੋੜ — ਇੱਕ ਆਸਾਨ ਕੇਅਰ ਪੋਰਟਲ ਵਿੱਚ',
    listenGuide: 'ਗਾਈਡ ਸੁਣੋ',
    dept1Title: '1. OPD ਸਪੀਕ ਡੈਸਕ',
    dept2Title: '2. ਡਾਕਟਰ ਕੈਪਸ਼ਨ',
    dept3Title: '3. ਐਮਰਜੈਂਸੀ ਵਾਰਡ',
    dept4Title: '4. ਮੈਡੀਕਲ ਸਟੋਰ',
    storeTitle: 'ਗਲੋਬਲ ਮੈਡੀਕਲ ਅਤੇ ਸਹਾਇਕ ਯੰਤਰ ਸਟੋਰ',
  },
  es: {
    ...EN_BASE,
    langName: 'Español (Spanish)',
    headerTagline: 'Centro Médico y de Cuidado Todo-en-Uno',
    ambulanceBtn: '108 Ambulancia',
    receptionBadge: 'Recepción y Mesa de Ayuda',
    receptionTitle: 'Todo lo que Necesitas — En un Portal Simple',
    listenGuide: 'Escuchar Guía',
    dept1Title: '1. Escritorio de Voz',
    dept2Title: '2. Subtítulos Médicos',
    dept3Title: '3. Sala de Emergencia',
    dept4Title: '4. Tienda Médica',
    storeTitle: 'Tienda Global de Instrumentos Asistivos',
    storeSubtitle:
      'Dispositivos especializados difíciles de conseguir, seleccionados de fabricantes globales.',
  },
  fr: {
    ...EN_BASE,
    langName: 'Français (French)',
    headerTagline: 'Portail Médical et de Soins Tout-en-Un',
    ambulanceBtn: '108 Ambulance',
    receptionBadge: 'Accueil et Assistance Patients',
    receptionTitle: 'Tout ce dont vous avez besoin — En un seul portail',
    listenGuide: 'Écouter le Guide',
    dept1Title: '1. Bureau Parole OPD',
    dept2Title: '2. Sous-titres Médecin',
    dept3Title: '3. Urgences & SOS',
    dept4Title: '4. Magasin Médical',
    storeTitle: 'Boutique Mondiale d’Appareils d’Assistance',
  },
  ar: {
    ...EN_BASE,
    langName: 'العربية (Arabic)',
    dir: 'rtl',
    headerTagline: 'مركز الرعاية الطبية الشامل',
    ambulanceBtn: '108 إسعاف',
    receptionBadge: 'استقبال المرضى ومكتب المساعدة',
    receptionTitle: 'كل ما تحتاجه — في بوابة رعاية واحدة بسيطة',
    listenGuide: 'استمع إلى الدليل',
    dept1Title: '1. مكتب التحدث',
    dept2Title: '2. ترجمة الطبيب',
    dept3Title: '3. قسم الطوارئ',
    dept4Title: '4. المتجر الطبي',
    storeTitle: 'متجر الأجهزة المساعدة العالمي',
    storeSubtitle: 'أجهزة طبية ومساعدة متخصصة يصعب العثور عليها محلياً مع شحن عالمي.',
  },
  de: {
    ...EN_BASE,
    langName: 'Deutsch (German)',
    headerTagline: 'All-in-One Medizin- & Pflege-Portal',
    ambulanceBtn: '108 Notruf',
    receptionBadge: 'Patientenempfang & Hilfe',
    receptionTitle: 'Alles was Sie brauchen — In einem einfachen Portal',
    listenGuide: 'Anleitung anhören',
    dept1Title: '1. OPD Sprach-Desk',
    dept2Title: '2. Arzt-Untertitel',
    dept3Title: '3. Notaufnahme & SOS',
    dept4Title: '4. Sanitätshaus',
    storeTitle: 'Globaler Hilfsmittel- und Medizinstore',
  },
};

export const QUICK_PHRASES: Partial<Record<LangCode, { label: string; text: string }[]>> = {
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
