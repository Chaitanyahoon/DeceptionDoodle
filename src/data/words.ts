// Client-side word types, topic taxonomy + emergency offline fallback only.
// The full 550+ word bank lives server-side in api/words.ts.

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mix';

export const WORD_CATEGORIES = [
    'Mix',
    'Animals',
    'Food & Drink',
    'Objects & Tech',
    'Places & Nature',
    'Fantasy & Action'
] as const;

export type WordCategory = (typeof WORD_CATEGORIES)[number];
export type SpecificWordCategory = Exclude<WordCategory, 'Mix'>;

export interface WordChoiceItem {
    word: string;
    category: SpecificWordCategory;
    difficulty: Exclude<WordDifficulty, 'mix'>;
}

export const OFFLINE_FALLBACK_ENTRIES: readonly WordChoiceItem[] = [
    // Animals
    { word: 'Penguin', category: 'Animals', difficulty: 'easy' },
    { word: 'Octopus', category: 'Animals', difficulty: 'medium' },
    { word: 'Butterfly', category: 'Animals', difficulty: 'easy' },
    { word: 'Hedgehog', category: 'Animals', difficulty: 'medium' },
    { word: 'Flamingo', category: 'Animals', difficulty: 'medium' },
    { word: 'Chameleon', category: 'Animals', difficulty: 'medium' },
    { word: 'Platypus', category: 'Animals', difficulty: 'medium' },
    { word: 'Kraken', category: 'Animals', difficulty: 'hard' },
    // Food & Drink
    { word: 'Apple', category: 'Food & Drink', difficulty: 'easy' },
    { word: 'Taco', category: 'Food & Drink', difficulty: 'easy' },
    { word: 'Cupcake', category: 'Food & Drink', difficulty: 'easy' },
    { word: 'Sandwich', category: 'Food & Drink', difficulty: 'medium' },
    { word: 'Pineapple', category: 'Food & Drink', difficulty: 'easy' },
    { word: 'Avocado', category: 'Food & Drink', difficulty: 'medium' },
    { word: 'Croissant', category: 'Food & Drink', difficulty: 'medium' },
    { word: 'Fortune Cookie', category: 'Food & Drink', difficulty: 'hard' },
    // Objects & Tech
    { word: 'Robot', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Guitar', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Rocket', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Bicycle', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Camera', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Compass', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Crown', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Anchor', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Umbrella', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Telescope', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Submarine', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Backpack', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Boomerang', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Surfboard', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Trampoline', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Hourglass', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Helicopter', category: 'Objects & Tech', difficulty: 'medium' },
    { word: 'Diamond', category: 'Objects & Tech', difficulty: 'easy' },
    { word: 'Microscope', category: 'Objects & Tech', difficulty: 'medium' },
    // Places & Nature
    { word: 'House', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Tree', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Volcano', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Cactus', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Rainbow', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Castle', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Lighthouse', category: 'Places & Nature', difficulty: 'medium' },
    { word: 'Windmill', category: 'Places & Nature', difficulty: 'medium' },
    { word: 'Igloo', category: 'Places & Nature', difficulty: 'medium' },
    { word: 'Lightning', category: 'Places & Nature', difficulty: 'easy' },
    { word: 'Eiffel Tower', category: 'Places & Nature', difficulty: 'hard' },
    // Fantasy & Action
    { word: 'Pirate', category: 'Fantasy & Action', difficulty: 'easy' },
    { word: 'Snowman', category: 'Fantasy & Action', difficulty: 'easy' },
    { word: 'Dragon', category: 'Fantasy & Action', difficulty: 'easy' },
    { word: 'Astronaut', category: 'Fantasy & Action', difficulty: 'medium' },
    { word: 'Mermaid', category: 'Fantasy & Action', difficulty: 'medium' },
    { word: 'Scarecrow', category: 'Fantasy & Action', difficulty: 'medium' },
    { word: 'Ghost', category: 'Fantasy & Action', difficulty: 'easy' },
    { word: 'Wizard', category: 'Fantasy & Action', difficulty: 'easy' }
];

export const OFFLINE_FALLBACK_WORDS: string[] = OFFLINE_FALLBACK_ENTRIES.map(entry => entry.word);
