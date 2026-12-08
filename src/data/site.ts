// ─────────────────────────────────────────────────────────────
//  Lasthope — site settings.
//  Everything marked TODO is a placeholder: replace with real values.
// ─────────────────────────────────────────────────────────────

export type Lang = 'en' | 'hi';
export type T = Record<Lang, string>;

export const site = {
  url: 'https://www.dalasthope.com',
  handle: 'lasthope',
  name: { en: 'Tarot & Spellcaster Rajesh', hi: 'टैरो और स्पेलकास्टर राजेश' } as T,
  /** Shown as the big part of the name; the rest is shown smaller above it. */
  shortName: { en: 'Rajesh', hi: 'राजेश' } as T,
  title: { en: 'Tarot & Spellcaster', hi: 'टैरो और स्पेलकास्टर' } as T,
  phone: '+91-7096651852',
  avatar: '', // TODO: e.g. '/images/rajesh.jpg' (square photo, min 400×400)
  whatsapp: '917096651852',
  social: {
    instagram: '', // TODO
    youtube: '', // TODO
    facebook: '', // TODO
  },
  // TODO: replace with your real, verifiable numbers
  stats: { years: '10+', clients: '5K+', reviews: '1.2K' },
};

export type PostType = 'post' | 'video' | 'review';
export type Theme = 'candle' | 'tarot' | 'moon' | 'rose' | 'mantra' | 'review';

export interface Post {
  id: string;
  type: PostType;
  theme: Theme;
  /** Path without extension. Expects `<image>.webp` (full) and `<image>-tile.webp` (grid). */
  image?: string;
  /** Short looping clip (muted, plays in the viewer). */
  video?: string;
  /** Full article for this post, e.g. '/blog/369-manifestation-method/' */
  blog?: string;
  title: T;
  /** For reviews: the client's words, transcribed (readable by Google and screen readers). */
  caption: T;
  /** Only for reviews — describe the client, never their name. */
  author?: T;
  /** Shows a visible "Sample" badge — for placeholder content only. */
  sample?: boolean;
}

const P = (name: string) => `/images/posts/${name}`;
const R = (name: string) => `/images/reviews/review-${name}`;
const V = (name: string) => ({ image: `/videos/${name}`, video: `/videos/${name}.mp4` });

export const posts: Post[] = [
  {
    id: '369-method',
    type: 'post',
    theme: 'moon',
    image: '/images/blog/369-manifestation-method',
    blog: '/blog/369-manifestation-method/',
    title: { en: 'The 369 manifestation method for love', hi: 'प्यार के लिए 369 मैनिफ़ेस्टेशन तरीका' },
    caption: {
      en: 'Write your intention 3 times in the morning, 6 in the afternoon and 9 at night. Here is exactly what to write for love — with a free 369 tracker.',
      hi: 'अपना संकल्प सुबह 3 बार, दोपहर 6 बार और रात 9 बार लिखिए। प्यार के लिए क्या लिखें — पूरी गाइड और मुफ़्त 369 ट्रैकर के साथ।',
    },
  },
  {
    id: 'switchwords-love',
    type: 'post',
    theme: 'mantra',
    image: '/images/blog/switchwords-for-love',
    blog: '/blog/switchwords-for-love/',
    title: { en: 'Switchwords for love', hi: 'प्यार के लिए स्विचवर्ड्स' },
    caption: {
      en: 'DIVINE MAGIC WOLF BEGIN NOW — their name, your name — COME BACK. What each word means and how to chant it 11 times a day.',
      hi: 'DIVINE MAGIC WOLF BEGIN NOW — उनका नाम, आपका नाम — COME BACK। हर शब्द का अर्थ और इसे रोज़ 11 बार कैसे जपें।',
    },
  },
  {
    id: 'candle-colours',
    type: 'post',
    theme: 'candle',
    image: '/images/blog/candle-colour-meanings',
    blog: '/blog/candle-colour-meanings/',
    title: { en: 'Candle colour meanings', hi: 'मोमबत्ती के रंगों का अर्थ' },
    caption: {
      en: 'Red, pink, white, gold or black? Which candle to light for love, marriage, peace and protection — and a simple ritual you can do tonight.',
      hi: 'लाल, गुलाबी, सफ़ेद, सुनहरी या काली? प्यार, शादी, शांति और सुरक्षा के लिए कौन-सी मोमबत्ती जलाएँ — और आज रात करने लायक आसान अनुष्ठान।',
    },
  },
  {
    id: 'ex-signs',
    type: 'post',
    theme: 'moon',
    image: '/images/blog/signs-your-ex-will-come-back',
    blog: '/blog/signs-your-ex-will-come-back/',
    title: { en: '7 signs your ex will come back', hi: '7 संकेत कि आपका एक्स लौटेगा' },
    caption: {
      en: 'The 7 signs I look for in real life and in the tarot cards — and what to do (and avoid) while you wait.',
      hi: 'वो 7 संकेत जो मैं असल ज़िंदगी और टैरो कार्ड्स में देखता हूँ — और इंतज़ार के समय क्या करें, क्या नहीं।',
    },
  },
  {
    id: 'candle-ritual',
    type: 'post',
    theme: 'candle',
    image: P('lasthope-candle-ritual-1'),
    title: { en: 'A candle ritual for a heart that misses someone', hi: 'किसी की याद में तड़पते दिल के लिए दीया अनुष्ठान' },
    caption: {
      en: 'Every candle on this altar carries one person’s intention. Fire holds a wish steady while your mind finally rests. You can light your own candle tonight in the free Healing Room.',
      hi: 'इस वेदी का हर दीया किसी एक व्यक्ति का संकल्प है। अग्नि इच्छा को थामे रखती है, और आपका मन आख़िरकार आराम पाता है। आज रात मुफ़्त हीलिंग रूम में अपना दीया जलाइए।',
    },
  },
  {
    id: 'review-tarot',
    type: 'review',
    theme: 'review',
    image: R('tarot-reading'),
    author: { en: 'Tarot reading client', hi: 'टैरो रीडिंग क्लाइंट' },
    title: { en: 'Tarot review', hi: 'टैरो रिव्यू' },
    caption: {
      en: '“I recently had a tarot reading with Dr. Rajesh, and it was an incredibly insightful experience. The reading resonated deeply with my current life situation, and the remedies provided were practical and easy to follow. I’m already seeing positive changes. Highly recommend!”',
      hi: '“हाल ही में मैंने राजेश जी से टैरो रीडिंग करवाई, और यह बेहद गहरा अनुभव था। रीडिंग मेरी मौजूदा ज़िंदगी से पूरी तरह मेल खाती थी, और बताए गए उपाय आसान और व्यावहारिक थे। मुझे अभी से अच्छे बदलाव दिख रहे हैं। ज़रूर सलाह दूँगी!”',
    },
  },
  {
    id: 'video-candles',
    type: 'video',
    theme: 'candle',
    ...V('lasthope-candles-ritual'),
    title: { en: 'Inside a Lasthope ritual', hi: 'लास्टहोप अनुष्ठान के अंदर' },
    caption: {
      en: 'No studio, no tricks — just the altar, the candles and the prayer, exactly as the work is done for each client.',
      hi: 'न स्टूडियो, न कोई दिखावा — बस वेदी, दीये और प्रार्थना, ठीक वैसे ही जैसे हर क्लाइंट के लिए काम होता है।',
    },
  },
  {
    id: 'soulmate',
    type: 'post',
    theme: 'candle',
    image: P('soulmate-connection-spell'),
    title: { en: 'Soulmate connection ritual', hi: 'सोलमेट कनेक्शन अनुष्ठान' },
    caption: {
      en: 'Two candles, two colours, one intention: to bring two hearts back into the same rhythm. This ritual is for couples who still love each other but have drifted apart.',
      hi: 'दो दीये, दो रंग, एक संकल्प: दो दिलों को फिर से एक लय में लाना। यह अनुष्ठान उन जोड़ों के लिए है जो अब भी एक-दूसरे से प्यार करते हैं पर दूर हो गए हैं।',
    },
  },
  {
    id: 'ex-back',
    type: 'post',
    theme: 'rose',
    image: P('love-spell-get-ex-back'),
    title: { en: 'Love ritual to reconnect with your ex', hi: 'एक्स से दोबारा जुड़ने का प्रेम अनुष्ठान' },
    caption: {
      en: 'For girlfriends, boyfriends, husbands and wives who were separated by anger, ego or distance. The ritual works on the bond — the healing begins with you.',
      hi: 'गर्लफ्रेंड, बॉयफ्रेंड, पति और पत्नी — जो ग़ुस्से, अहंकार या दूरी से अलग हो गए। अनुष्ठान रिश्ते के बंधन पर काम करता है — और हीलिंग आपसे शुरू होती है।',
    },
  },
  {
    id: 'review-love',
    type: 'review',
    theme: 'review',
    image: R('fall-in-love'),
    author: { en: 'Love ritual client', hi: 'प्रेम अनुष्ठान क्लाइंट' },
    title: { en: 'Love ritual review', hi: 'प्रेम अनुष्ठान रिव्यू' },
    caption: {
      en: '“Hello, thank you, thank you so much, Shruti ji. He called me after two months, and I can’t believe what you did… He’s completely crazy about me, and he has given me so many gifts. Thank you so, so, so much!”',
      hi: '“नमस्ते, बहुत-बहुत धन्यवाद, श्रुति जी। दो महीने बाद उसने मुझे कॉल किया, मुझे यक़ीन नहीं हो रहा… वो अब मुझ पर पूरी तरह फ़िदा है और उसने मुझे बहुत सारे तोहफ़े दिए हैं। बहुत-बहुत शुक्रिया!”',
    },
  },
  {
    id: 'video-binding',
    type: 'video',
    theme: 'rose',
    ...V('binding-reconciliation-spell'),
    title: { en: 'Binding & reconciliation ritual', hi: 'बाइंडिंग और सुलह अनुष्ठान' },
    caption: {
      en: 'A reconciliation ritual for partners who stopped talking. Watch the flame — the way it burns tells us how the energy is moving.',
      hi: 'उन साथियों के लिए सुलह अनुष्ठान जिन्होंने बात करना बंद कर दिया। लौ को देखिए — वह जैसे जलती है, उससे पता चलता है कि ऊर्जा कैसे बह रही है।',
    },
  },
  {
    id: 'come-to-me',
    type: 'post',
    theme: 'candle',
    image: P('come-to-me-spell'),
    title: { en: 'Come-to-me ritual', hi: 'कम-टू-मी अनुष्ठान' },
    caption: {
      en: 'When someone you love has gone silent, this ritual focuses on opening the path between you — so the first step back feels natural for both of you.',
      hi: 'जब आपका प्रिय चुप हो जाए, यह अनुष्ठान आप दोनों के बीच का रास्ता खोलने पर केंद्रित है — ताकि लौटने का पहला कदम दोनों को सहज लगे।',
    },
  },
  {
    id: 'review-third-party',
    type: 'review',
    theme: 'review',
    image: R('third-party-removal'),
    author: { en: 'Third-party removal client', hi: 'थर्ड पार्टी रिमूवल क्लाइंट' },
    title: { en: 'Third-party removal review', hi: 'थर्ड पार्टी रिमूवल रिव्यू' },
    caption: {
      en: '“Rajesh ji’s third-party removal ritual proved to be a blessing for me! My boyfriend’s affair is over and now he is only with me. Thank you, Rajesh ji!”',
      hi: '“राजेशजी का थर्ड पार्टी रिमूवल स्पेल मेरे लिए वरदान साबित हुआ! मेरे बॉयफ्रेंड का अफ़ेयर ख़त्म हो गया और अब वो सिर्फ़ मेरे साथ है। धन्यवाद राजेशजी!”',
    },
  },
  {
    id: 'altar',
    type: 'post',
    theme: 'candle',
    image: P('lasthope-candle-altar'),
    title: { en: 'The Lasthope altar', hi: 'लास्टहोप वेदी' },
    caption: {
      en: 'This is where the work happens, every single day. Each name placed here is prayed for with full attention — never in bulk, never rushed.',
      hi: 'यहीं हर दिन काम होता है। यहाँ रखे हर नाम के लिए पूरे ध्यान से प्रार्थना होती है — कभी जल्दबाज़ी में नहीं, कभी एक साथ थोक में नहीं।',
    },
  },
  {
    id: 'video-cord',
    type: 'video',
    theme: 'moon',
    ...V('cord-cutting-full-moon'),
    title: { en: 'Cord-cutting on the full moon', hi: 'पूर्णिमा पर कॉर्ड-कटिंग' },
    caption: {
      en: 'Cord-cutting releases the energy of a person or a pain that keeps pulling you back. The full moon is the night of completion — the best time to let go.',
      hi: 'कॉर्ड-कटिंग उस व्यक्ति या दर्द की ऊर्जा से मुक्त करती है जो आपको बार-बार पीछे खींचता है। पूर्णिमा पूर्णता की रात है — छोड़ने का सबसे अच्छा समय।',
    },
  },
  {
    id: 'crush',
    type: 'post',
    theme: 'mantra',
    image: P('crush-attraction-spell'),
    title: { en: 'Crush attraction ritual', hi: 'क्रश आकर्षण अनुष्ठान' },
    caption: {
      en: 'For one-sided love: a gentle attraction ritual done under Krishna’s blessing, to help the person you admire truly notice you.',
      hi: 'एकतरफ़ा प्यार के लिए: कृष्ण के आशीर्वाद में किया जाने वाला एक कोमल आकर्षण अनुष्ठान, ताकि जिसे आप चाहते हैं, वो सच में आपको देखे।',
    },
  },
  {
    id: 'review-unblock',
    type: 'review',
    theme: 'review',
    image: R('unblock-communication'),
    author: { en: 'Communication ritual client', hi: 'कम्युनिकेशन अनुष्ठान क्लाइंट' },
    title: { en: 'Unblock communication review', hi: 'अनब्लॉक कम्युनिकेशन रिव्यू' },
    caption: {
      en: '“Hello Rajesh ji, I want to give you some good news! I used your unblock communication ritual and my results are amazing. My partner and I are talking again, and our relationship has new love and understanding!”',
      hi: '“हेलो राजेश जी, मैं आपको एक अच्छी ख़बर देना चाहती हूँ! मैंने आपका अनब्लॉक कम्युनिकेशन स्पेल करवाया और मेरे नतीजे बहुत अच्छे हैं। मेरा पार्टनर और मैं फिर से बात कर रहे हैं, और हमारे रिश्ते में नया प्यार और समझ है!”',
    },
  },
  {
    id: 'cord-cutting',
    type: 'post',
    theme: 'candle',
    image: P('cord-cutting-spell-altar'),
    title: { en: 'Cord-cutting ritual', hi: 'कॉर्ड-कटिंग अनुष्ठान' },
    caption: {
      en: 'When someone keeps interfering in your relationship, the cord between you and that energy is cut — gently, and without harming anyone.',
      hi: 'जब कोई बार-बार आपके रिश्ते में दख़ल दे, तो आपके और उस ऊर्जा के बीच की डोर काटी जाती है — कोमलता से, और किसी को नुक़सान पहुँचाए बिना।',
    },
  },
  {
    id: 'video-karmic',
    type: 'video',
    theme: 'tarot',
    ...V('karmic-connection-binding'),
    title: { en: 'Karmic connection ritual', hi: 'कार्मिक कनेक्शन अनुष्ठान' },
    caption: {
      en: 'Some relationships carry a bond from another life. This ritual honours that karmic connection and strengthens it in this one.',
      hi: 'कुछ रिश्ते पिछले जन्म का बंधन लेकर आते हैं। यह अनुष्ठान उस कार्मिक जुड़ाव का सम्मान करता है और उसे इस जन्म में मज़बूत करता है।',
    },
  },
  {
    id: 'love-magic',
    type: 'post',
    theme: 'rose',
    image: P('love-magic-spell'),
    title: { en: 'Love ritual on the sacred flame', hi: 'पवित्र अग्नि पर प्रेम अनुष्ठान' },
    caption: {
      en: 'A pink candle stands for tenderness and new beginnings. This ritual is for relationships that need softness again after hard words.',
      hi: 'गुलाबी दीया कोमलता और नई शुरुआत का प्रतीक है। यह अनुष्ठान उन रिश्तों के लिए है जिन्हें कड़वी बातों के बाद फिर से नरमी चाहिए।',
    },
  },
  {
    id: 'review-job',
    type: 'review',
    theme: 'review',
    image: R('growth-job-spell'),
    author: { en: 'Career ritual client', hi: 'करियर अनुष्ठान क्लाइंट' },
    title: { en: 'Growth & job ritual review', hi: 'ग्रोथ और जॉब अनुष्ठान रिव्यू' },
    caption: {
      en: '“Thank you so much, Sir. Just today I had my first small training session and I could see everyone was so happy with my session, and I did it very confidently. Thank you once again, Sir. It means a lot.”',
      hi: '“बहुत-बहुत धन्यवाद सर। आज ही मेरा पहला छोटा ट्रेनिंग सेशन था और सब लोग बहुत ख़ुश थे, और मैंने पूरे आत्मविश्वास से किया। एक बार फिर धन्यवाद सर, यह मेरे लिए बहुत मायने रखता है।”',
    },
  },
  {
    id: 'candle-ritual-2',
    type: 'post',
    theme: 'candle',
    image: P('lasthope-candle-ritual-2'),
    title: { en: 'Candles for every heart that wrote to us', hi: 'हमें लिखने वाले हर दिल के लिए दीये' },
    caption: {
      en: 'Each message we receive becomes a flame here. If you are going through something today, you are not alone — tell us on WhatsApp.',
      hi: 'हमें मिलने वाला हर संदेश यहाँ एक लौ बन जाता है। अगर आज आप किसी मुश्किल से गुज़र रहे हैं, तो आप अकेले नहीं हैं — हमें व्हाट्सऐप पर बताइए।',
    },
  },
  {
    id: 'video-butterfly',
    type: 'video',
    theme: 'candle',
    ...V('butterfly-spell-good-energy'),
    title: { en: 'Butterfly ritual for good energy', hi: 'अच्छी ऊर्जा के लिए बटरफ़्लाई अनुष्ठान' },
    caption: {
      en: 'The butterfly is a symbol of transformation. This ritual clears heavy energy so love can move freely again.',
      hi: 'तितली परिवर्तन का प्रतीक है। यह अनुष्ठान भारी ऊर्जा को हटाता है ताकि प्यार फिर से खुलकर बह सके।',
    },
  },
  {
    id: 'third-party',
    type: 'post',
    theme: 'tarot',
    image: P('third-party-removal-skull-candle'),
    title: { en: 'Third-party removal ritual', hi: 'थर्ड पार्टी रिमूवल अनुष्ठान' },
    caption: {
      en: 'When a third person comes between two people who love each other, this ritual works to remove that interference and protect your bond.',
      hi: 'जब प्यार करने वाले दो लोगों के बीच कोई तीसरा आ जाए, यह अनुष्ठान उस दख़ल को हटाने और आपके रिश्ते की रक्षा करने का काम करता है।',
    },
  },
  {
    id: 'review-result',
    type: 'review',
    theme: 'review',
    image: R('result-time'),
    author: { en: 'Love ritual client', hi: 'प्रेम अनुष्ठान क्लाइंट' },
    title: { en: 'Love ritual review', hi: 'प्रेम अनुष्ठान रिव्यू' },
    caption: {
      en: '“Hey Rajesh ji and Shruti ma’am! Thank you so much for the ritual — finally he called… We talked for a full 3 hours after 5 months, I can’t believe it!”',
      hi: '“हे राजेश जी और श्रुति मैम! स्पेल के लिए बहुत-बहुत धन्यवाद — आख़िरकार उसका कॉल आ गया… 5 महीने बाद पूरे 3 घंटे हमारी बात हुई, मुझे यक़ीन नहीं हो रहा!”',
    },
  },
  {
    id: 'commitment',
    type: 'post',
    theme: 'rose',
    image: P('love-obsession-commitment-spell'),
    title: { en: 'Love & commitment ritual', hi: 'प्रेम और प्रतिबद्धता अनुष्ठान' },
    caption: {
      en: 'For relationships that are loving but stuck — when you are ready for commitment and need them to be ready too.',
      hi: 'उन रिश्तों के लिए जिनमें प्यार है पर वे अटके हुए हैं — जब आप प्रतिबद्धता के लिए तैयार हैं और चाहते हैं कि वे भी तैयार हों।',
    },
  },
  {
    id: 'video-healing',
    type: 'video',
    theme: 'rose',
    ...V('love-healing-ritual'),
    title: { en: 'Love healing ritual', hi: 'प्रेम हीलिंग अनुष्ठान' },
    caption: {
      en: 'Healing comes before reunion. This ritual is for the heart that is hurting — so you can love again from a place of strength.',
      hi: 'मिलन से पहले हीलिंग आती है। यह अनुष्ठान दुखते दिल के लिए है — ताकि आप फिर से ताक़त के साथ प्यार कर सकें।',
    },
  },
  {
    id: 'booking',
    type: 'post',
    theme: 'candle',
    image: P('booking-available-candles'),
    title: { en: 'Bookings are open', hi: 'बुकिंग शुरू है' },
    caption: {
      en: 'Personal readings and rituals are done one by one, so slots are limited each week. Message on WhatsApp to share your situation first.',
      hi: 'व्यक्तिगत रीडिंग और अनुष्ठान एक-एक करके होते हैं, इसलिए हर हफ़्ते सीमित स्लॉट होते हैं। पहले व्हाट्सऐप पर अपनी स्थिति बताइए।',
    },
  },
];
