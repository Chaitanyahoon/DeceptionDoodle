// Client-side word types + emergency offline fallback only.
// The full 600+ word bank lives server-side in server/wordBank.ts behind /api/words.

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mix';

export const OFFLINE_FALLBACK_WORDS = [
    'Apple',
    'House',
    'Tree',
    'Robot',
    'Guitar',
    'Rocket',
    'Penguin',
    'Castle',
    'Bicycle',
    'Camera',
    'Volcano',
    'Compass'
];
