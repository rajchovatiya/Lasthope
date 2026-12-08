// ─────────────────────────────────────────────────────────────
//  Story highlights (the circles under the bio).
//  Each highlight holds stories — 9:16 images (.webp) or short videos (.mp4).
//  The data lives in highlights.json and is edited from the admin panel (/admin).
// ─────────────────────────────────────────────────────────────
import type { T } from './site';
import highlightsData from './highlights.json';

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
  /** Round cover photo shown in the circle */
  cover: string;
  stories: Story[];
}

export const highlights = highlightsData as Highlight[];
