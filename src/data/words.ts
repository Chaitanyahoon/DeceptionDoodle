// Client-side word types + emergency offline fallback only.
// The full 500+ word bank lives server-side in api/words.ts.

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mix';

export const OFFLINE_FALLBACK_WORDS = [
    'Apple', 'House', 'Tree', 'Robot', 'Guitar', 'Rocket', 'Penguin', 'Castle',
    'Bicycle', 'Camera', 'Volcano', 'Compass', 'Cactus', 'Pirate', 'Rainbow', 'Taco',
    'Octopus', 'Snowman', 'Crown', 'Anchor', 'Dragon', 'Cupcake', 'Umbrella', 'Butterfly',
    'Lighthouse', 'Telescope', 'Submarine', 'Astronaut', 'Sandwich', 'Backpack', 'Boomerang', 'Pineapple',
    'Surfboard', 'Hedgehog', 'Flamingo', 'Windmill', 'Mermaid', 'Trampoline', 'Hourglass', 'Helicopter',
    'Igloo', 'Scarecrow', 'Avocado', 'Diamond', 'Ghost', 'Lightning', 'Microscope', 'Wizard'
];
