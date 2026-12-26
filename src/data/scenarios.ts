export interface ScenarioItem {
  id: string;
  category: 'daily' | 'health' | 'mobility' | 'social';
  label: string;
  en: string;
  hi: string;
}

export const ASSISTIVE_SCENARIOS: ScenarioItem[] = [
  // Daily Needs
  { id: 'water', category: 'daily', label: 'Water', en: 'Excuse me, could I please have a glass of water?', hi: 'कृपया क्या मुझे थोड़ा पानी मिल सकता है?' },
  { id: 'food', category: 'daily', label: 'Hungry / Food', en: 'I am feeling hungry, could I have something to eat?', hi: 'मुझे भूख लगी है, कृपया थोड़ा खाना दें।' },
  { id: 'washroom', category: 'daily', label: 'Washroom', en: 'I need to use the washroom, please help me.', hi: 'मुझे वॉशरूम जाना है, कृपया मदद करें।' },
  { id: 'rest', category: 'daily', label: 'Need Rest', en: 'I am feeling tired and need to sit or rest.', hi: 'मैं थक गया हूँ, मुझे थोड़ा आराम करना है।' },
  { id: 'temp', category: 'daily', label: 'Too Hot / Cold', en: 'Could you please adjust the fan or air conditioning?', hi: 'कृपया पंखा या एसी थोड़ा ठीक कर दें।' },
  { id: 'music', category: 'daily', label: 'Music / Calm', en: 'I would like to listen to some calm music.', hi: 'मेरा शांत गाने सुनने का मन कर रहा है।' },

  // Health & Emergency
  { id: 'medical', category: 'health', label: 'Medical Help', en: 'I need medical assistance right away. Please check my emergency card.', hi: 'मुझे तुरंत मेडिकल मदद की ज़रूरत है। कृपया मेरा इमरजेंसी कार्ड देखें।' },
  { id: 'pain', category: 'health', label: 'I Have Pain', en: 'I am in pain. Could you please help me or call a doctor?', hi: 'मुझे दर्द हो रहा है। कृपया डॉक्टर या परिवार को बुलाएं।' },
  { id: 'medicine', category: 'health', label: 'Medicine', en: 'It is time for my medicine. Please help me take it.', hi: 'मेरी दवाई का समय हो गया है, कृपया मदद करें।' },
  { id: 'breathe', category: 'health', label: 'Hard to Breathe', en: 'I am having trouble breathing. Please open a window and call for help.', hi: 'मुझे सांस लेने में दिक्कत हो रही है, कृपया तुरंत मदद बुलाएं।' },

  // Mobility & Travel
  { id: 'ramp', category: 'mobility', label: 'Lift / Ramp', en: 'Could you guide me to the nearest lift or wheelchair ramp?', hi: 'कृपया मुझे नज़दीकी लिफ्ट या रैंप का रास्ता बताएं।' },
  { id: 'stairs', category: 'mobility', label: 'Stair Support', en: 'Could you please hold my hand or support me on the stairs?', hi: 'कृपया सीढ़ियाँ चढ़ने में मेरा हाथ पकड़कर मदद करें।' },
  { id: 'slow', category: 'mobility', label: 'Slow Down', en: 'Please walk a little slower so I can keep up safely.', hi: 'कृपया थोड़ा धीरे चलें ताकि मैं सुरक्षित साथ चल सकूँ।' },

  // Social & Conversation
  { id: 'hello', category: 'social', label: 'Hello', en: 'Hello! Nice to meet you.', hi: 'नमस्ते! आपसे मिलकर अच्छा लगा।' },
  { id: 'yes', category: 'social', label: 'Yes', en: 'Yes, please.', hi: 'हाँ, कृपया।' },
  { id: 'no', category: 'social', label: 'No', en: 'No, thank you.', hi: 'नहीं, धन्यवाद।' },
  { id: 'thanks', category: 'social', label: 'Thank You', en: 'Thank you very much for your patience and help.', hi: 'आपके धैर्य और मदद के लिए बहुत-बहुत धन्यवाद।' },
  { id: 'call', category: 'social', label: 'Call Family', en: 'Could you please call my family member or caregiver?', hi: 'कृपया मेरे परिवार या केयरगिवर को कॉल कर दें।' },
  { id: 'wait', category: 'social', label: 'Wait / Repeat', en: 'Please wait a moment and speak slowly so I can understand.', hi: 'कृपया एक मिनट रुकें और धीरे बोलें।' },
];
