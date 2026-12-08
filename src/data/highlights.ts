// ─────────────────────────────────────────────────────────────
//  Story highlights (the circles under the bio).
//  Each highlight holds stories — 9:16 images (.webp) or short videos (.mp4).
//  This is the list the admin panel will manage.
// ─────────────────────────────────────────────────────────────
import type { T } from './site';

export interface Story {
  type: 'image' | 'video';
  src: string;
  /** Poster frame for videos */
  poster?: string;
  /** Optional caption shown at the bottom of the story */
  caption?: T;
}
export interface Highlight {
  key: string;
  label: T;
  icon: string;
  stories: Story[];
}

const img = (src: string, caption?: T): Story => ({ type: 'image', src, caption });
const vid = (name: string, caption?: T): Story => ({
  type: 'video',
  src: `/videos/${name}.mp4`,
  poster: `/videos/${name}.webp`,
  caption,
});

export const highlights: Highlight[] = [
  {
    key: 'love',
    label: { en: 'Love', hi: 'प्यार' },
    icon: 'heart',
    stories: [
      img('/images/posts/love-spell-get-ex-back.webp'),
      img('/images/posts/soulmate-connection-spell.webp'),
      img('/images/posts/come-to-me-spell.webp'),
      vid('binding-reconciliation-spell'),
      img('/images/posts/love-obsession-commitment-spell.webp'),
    ],
  },
  {
    key: 'reviews',
    label: { en: 'Reviews', hi: 'रिव्यू' },
    icon: 'quote',
    stories: [
      img('/images/reviews/review-tarot-reading.webp'),
      img('/images/reviews/review-result-time.webp'),
      img('/images/reviews/review-third-party-removal.webp'),
      img('/images/reviews/review-unblock-communication.webp'),
      img('/images/reviews/review-fall-in-love.webp'),
      img('/images/reviews/review-growth-job-spell.webp'),
    ],
  },
  {
    key: 'rituals',
    label: { en: 'Rituals', hi: 'अनुष्ठान' },
    icon: 'candle',
    stories: [
      vid('lasthope-candles-ritual'),
      vid('cord-cutting-full-moon'),
      vid('karmic-connection-binding'),
      vid('butterfly-spell-good-energy'),
      vid('love-healing-ritual'),
      img('/images/stories/third-party-removal-spell.webp'),
      img('/images/stories/job-growth-promotion-spell.webp'),
    ],
  },
  {
    key: 'tarot',
    label: { en: 'Tarot', hi: 'टैरो' },
    icon: 'tarot',
    stories: [
      img('/images/stories/tarot-reading-love-question.webp'),
      img('/images/stories/tarot-session-ask-question.webp'),
      img('/images/reviews/review-tarot-reading.webp'),
    ],
  },
  {
    key: 'about',
    label: { en: 'About', hi: 'परिचय' },
    icon: 'user',
    stories: [
      img('/images/posts/lasthope-candle-altar.webp', {
        en: 'Namaste, I’m Rajesh — tarot reader and spellcaster. For more than 10 years I have helped people heal love, marriage and relationships.',
        hi: 'नमस्ते, मैं राजेश हूँ — टैरो रीडर और स्पेलकास्टर। 10 से ज़्यादा वर्षों से मैं प्यार, शादी और रिश्तों को ठीक करने में लोगों की मदद कर रहा हूँ।',
      }),
      img('/images/stories/live-session-candles-roses.webp', {
        en: 'Every ritual is done personally, on my altar, with your name and your intention.',
        hi: 'हर अनुष्ठान मैं ख़ुद, अपनी वेदी पर, आपके नाम और आपके संकल्प के साथ करता हूँ।',
      }),
      img('/images/posts/booking-available-candles.webp', {
        en: 'Share your situation on WhatsApp: +91-7096651852',
        hi: 'अपनी स्थिति व्हाट्सऐप पर बताइए: +91-7096651852',
      }),
    ],
  },
];
