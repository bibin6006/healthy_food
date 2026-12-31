export const START_FRAME = 1;
export const END_FRAME = 168;
export const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 168 HD frames: frame-001.webp ... frame-168.webp
export const FRAME_WIDTH = 1600;
export const FRAME_HEIGHT = 900;

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');

/**
 * Resolve frame URL for the 1080p-mastered 1600x900 watermark-free WebP sequence.
 * Uses Vite's BASE_URL and a version query to prevent stale browser cache.
 */
export function getFrameUrl(frameIndex) {
  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIndex)));
  const fileNum = START_FRAME + clamped;
  return `${BASE}frames/frame-${String(fileNum).padStart(3, '0')}.webp?v=hd168`;
}

/**
 * Key visual moments for the interactive explorer section below the animation.
 * (The pinned scroll animation itself stays 100% pure with zero overlaid text.)
 */
export const SEQUENCE_CHAPTERS = [
  {
    id: 'tray',
    number: '01',
    label: 'Prep tray',
    frame: 0, // frame-001.webp
    headline: 'Built for clean portions.',
    description:
      'Every meal begins in a matte-black, food-grade prep tray crafted to hold balanced daily macros without waste.',
  },
  {
    id: 'harvest',
    number: '02',
    label: 'Fresh harvest',
    frame: 44, // frame-045.webp
    headline: 'Fresh produce, packed raw.',
    description:
      'Crisp lettuce, vine cherry tomatoes, carrot coins, cucumber rounds, apples, citrus wedges, grapes, and blueberries.',
  },
  {
    id: 'cover',
    number: '03',
    label: 'Clear cover',
    frame: 90, // frame-091.webp
    headline: 'Locked in clarity.',
    description:
      'A crystal-clear snap cover seals peak freshness inside with zero preservatives, zero refined sugars, and zero shortcuts.',
  },
  {
    id: 'ribbon',
    number: '04',
    label: 'FitFuel ribbon',
    frame: 123, // frame-124.webp
    headline: 'Signed by FitFuel.',
    description:
      'Wrapped with our crisp white FitFuel Nutrition sleeve before morning dispatch from our Pala kitchen.',
  },
  {
    id: 'ready',
    number: '05',
    label: 'Ready to deliver',
    frame: 167, // frame-168.webp
    headline: 'At your door, daily.',
    description:
      'Delivered across Pala in three dedicated windows: Breakfast, Lunch, and Dinner, right on your schedule.',
  },
];

export const HERO_FRAME_URL = getFrameUrl(0); // frame-001.webp
export const FINAL_FRAME_URL = getFrameUrl(TOTAL_FRAMES - 1); // frame-168.webp
