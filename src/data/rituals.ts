// ─────────────────────────────────────────────────────────────
//  Healing Room rituals — one per problem.
//  {you} = client's name, {partner} = partner's name.
//  These are the values a future admin panel will edit.
// ─────────────────────────────────────────────────────────────
import type { T } from './site';

export interface Ritual {
  key: string;
  label: T;
  /** Candle wax colours: [light, mid, dark] */
  wax: [string, string, string];
  /** Switchwords, chanted on the mala counter. */
  switchwords: string;
  chants: number;
  /** One line in the angel prayer that is specific to this problem. */
  intent: T;
}

const DEFAULT_SWITCHWORDS = 'DIVINE MAGIC WOLF BEGIN NOW {partner} {you} COME BACK';

export const rituals: Ritual[] = [
  {
    key: 'left',
    label: { en: 'My partner left me', hi: 'मेरा साथी मुझे छोड़ गया' },
    wax: ['#ff9a9a', '#d92b3a', '#7d0f1d'],
    switchwords: DEFAULT_SWITCHWORDS,
    chants: 11,
    intent: {
      en: 'Soften the distance between {partner} and me, and guide {partner} back home to my heart.',
      hi: '{partner} और मेरे बीच की दूरी को कोमल कीजिए, और {partner} को मेरे दिल के घर तक वापस लाइए।',
    },
  },
  {
    key: 'ex',
    label: { en: 'I want my ex back', hi: 'मुझे मेरा प्यार वापस चाहिए' },
    wax: ['#ff9a9a', '#d92b3a', '#7d0f1d'],
    switchwords: DEFAULT_SWITCHWORDS,
    chants: 11,
    intent: {
      en: 'Let {partner} remember every beautiful moment we shared, and let our love find its way back.',
      hi: '{partner} को हमारे साथ बिताए हर ख़ूबसूरत पल की याद दिलाइए, और हमारे प्यार को लौटने का रास्ता दीजिए।',
    },
  },
  {
    key: 'marriage',
    label: { en: 'My marriage is falling apart', hi: 'मेरी शादी टूट रही है' },
    wax: ['#fff6e4', '#efd9b0', '#b8955c'],
    switchwords: DEFAULT_SWITCHWORDS,
    chants: 11,
    intent: {
      en: 'Bless the sacred bond of our marriage. Remove anger and ego from our home and fill it with patience and respect.',
      hi: 'हमारे विवाह के पवित्र बंधन को आशीर्वाद दीजिए। हमारे घर से ग़ुस्सा और अहंकार हटाकर उसे धैर्य और सम्मान से भर दीजिए।',
    },
  },
  {
    key: 'onesided',
    label: { en: 'One-sided love', hi: 'एकतरफ़ा प्यार' },
    wax: ['#ffd0e2', '#f07aa8', '#a3365f'],
    switchwords: DEFAULT_SWITCHWORDS,
    chants: 11,
    intent: {
      en: 'Open {partner}’s eyes to the love I carry, and let {partner} truly see me.',
      hi: '{partner} की आँखें मेरे प्यार के लिए खोल दीजिए, ताकि {partner} मुझे सच में देख सके।',
    },
  },
  {
    key: 'family',
    label: { en: 'Family is against us', hi: 'परिवार हमारे ख़िलाफ़ है' },
    wax: ['#fff6e4', '#efd9b0', '#b8955c'],
    switchwords: DEFAULT_SWITCHWORDS,
    chants: 11,
    intent: {
      en: 'Soften the hearts of our families, and let them bless the love between {partner} and me.',
      hi: 'हमारे परिवारों के दिल नरम कीजिए, और उन्हें {partner} और मेरे प्यार को आशीर्वाद देने दीजिए।',
    },
  },
  {
    key: 'empty',
    label: { en: 'I feel empty inside', hi: 'अंदर से ख़ालीपन लगता है' },
    wax: ['#e9dcff', '#a98be6', '#5b3f99'],
    switchwords: DEFAULT_SWITCHWORDS,
    chants: 11,
    intent: {
      en: 'Fill the empty places in my heart with your light, and heal what {partner}’s absence has left behind.',
      hi: 'मेरे दिल के ख़ाली कोनों को अपने प्रकाश से भर दीजिए, और {partner} की कमी से हुए हर घाव को भर दीजिए।',
    },
  },
];

/** The angel prayer. {intent} is replaced with the ritual's intent line. */
export const angelPrayer: Record<'en' | 'hi', string[]> = {
  en: [
    'Dear Angels of Love, Archangel Chamuel, and all my guardian angels —',
    'I, {you}, call upon you now with an open heart.',
    'Surround {partner} and me with your soft, golden light.',
    'Heal every hurt, every misunderstanding and every word that came between us.',
    '{intent}',
    'I release my fear. I trust your timing. I receive only what is for our highest good.',
    'Thank you, thank you, thank you. And so it is.',
  ],
  hi: [
    'प्रिय प्रेम के देवदूतों, आर्कएंजल शमूएल, और मेरे सभी रक्षक देवदूतों —',
    '{you} की यह पुकार सुनिए — खुले दिल से, पूरे विश्वास से।',
    '{partner} और मुझे अपने कोमल, सुनहरे प्रकाश से घेर लीजिए।',
    'हमारे बीच आए हर दर्द, हर ग़लतफ़हमी और हर कड़वे शब्द को ठीक कर दीजिए।',
    '{intent}',
    'मेरा हर डर दूर हो। मुझे आपके समय पर पूरा भरोसा है। हमें वही मिले जो हमारे सर्वोच्च हित में हो।',
    'धन्यवाद, धन्यवाद, धन्यवाद। तथास्तु।',
  ],
};
