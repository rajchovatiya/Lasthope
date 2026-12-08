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
  avatar: '/images/profile.webp', // square photo, min 400×400
  whatsapp: '917096651852',
  social: {
    instagram: '', // TODO
    youtube: '', // TODO
    facebook: '', // TODO
  },
  // TODO: replace with your real, verifiable numbers
  stats: { years: '10+', clients: '5K+', reviews: '1.2K+' },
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

// Posts live in posts.json so the admin panel (/admin) can edit them.
// Newest first: the grid shows them in this order.
import postsData from './posts.json';
export const posts = postsData as Post[];
