import type { IncomingMessage, ServerResponse } from 'node:http';

// Server-side curated, visually sketchable word bank for Deception Doodle (550+ unique prompts).
// Kept self-contained inside api/words.ts so Vercel Node ESM never fails on relative imports
// and the full word bank is never bundled into static client assets.

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mix';

const RAW_EASY_WORDS = [
    // Animals (44)
    'Cat', 'Dog', 'Fish', 'Bird', 'Duck', 'Frog', 'Cow', 'Pig', 'Sheep', 'Horse',
    'Lion', 'Bear', 'Rabbit', 'Mouse', 'Snake', 'Bee', 'Ant', 'Spider', 'Owl', 'Fox',
    'Crab', 'Whale', 'Shark', 'Turtle', 'Monkey', 'Panda', 'Zebra', 'Deer', 'Chicken', 'Goat',
    'Bat', 'Worm', 'Snail', 'Butterfly', 'Ladybug', 'Starfish', 'Seal', 'Swan', 'Crow', 'Puppy',
    'Kitten', 'Elephant', 'Giraffe', 'Penguin',
    // Food & Drink (44)
    'Apple', 'Banana', 'Pizza', 'Burger', 'Cake', 'Cookie', 'Donut', 'Egg', 'Bread', 'Cheese',
    'Milk', 'Juice', 'Coffee', 'Tea', 'Ice Cream', 'Pie', 'Candy', 'Lollipop', 'Cherry', 'Orange',
    'Grape', 'Lemon', 'Carrot', 'Corn', 'Tomato', 'Potato', 'Onion', 'Hot Dog', 'Fries', 'Taco',
    'Sushi', 'Noodle', 'Soup', 'Salad', 'Waffle', 'Pancake', 'Muffin', 'Popcorn', 'Honey', 'Watermelon',
    'Pineapple', 'Strawberry', 'Cupcake', 'Pretzel',
    // Everyday Objects & Icons (64)
    'Sun', 'Moon', 'Star', 'Cloud', 'Rain', 'Snow', 'Tree', 'Flower', 'Leaf', 'Cactus',
    'House', 'Door', 'Window', 'Bed', 'Chair', 'Table', 'Lamp', 'Clock', 'Key', 'Book',
    'Pen', 'Pencil', 'Cup', 'Mug', 'Plate', 'Spoon', 'Fork', 'Knife', 'Bottle', 'Backpack',
    'Hat', 'Shoe', 'Sock', 'Shirt', 'Pants', 'Coat', 'Glasses', 'Watch', 'Ring', 'Crown',
    'Soccer Ball', 'Bicycle', 'Car', 'Bus', 'Train', 'Boat', 'Airplane', 'Rocket', 'Flag', 'Map',
    'Phone', 'Camera', 'Television', 'Guitar', 'Drum', 'Piano', 'Bell', 'Gift', 'Balloon', 'Umbrella',
    'Mirror', 'Broom', 'Hammer', 'Scissors',
    // Places, Nature & Characters (44)
    'Beach', 'Park', 'Farm', 'Bridge', 'River', 'Island', 'Mountain', 'Rainbow', 'Campfire', 'Tent',
    'Castle', 'Snowman', 'Ghost', 'Robot', 'Alien', 'Angel', 'Dragon', 'King', 'Queen', 'Pirate',
    'Ninja', 'Clown', 'Witch', 'Wizard', 'Knight', 'Ladder', 'Bucket', 'Wheel', 'Anchor', 'Kite',
    'Candle', 'Sword', 'Shield', 'Feather', 'Bone', 'Heart', 'Tooth', 'Skull', 'Diamond', 'Magnet',
    'Mushroom', 'Acorn', 'Volcano', 'Lightning'
];

const RAW_MEDIUM_WORDS = [
    // Animals & Creatures (40)
    'Kangaroo', 'Octopus', 'Jellyfish', 'Dolphin', 'Flamingo', 'Peacock', 'Hedgehog', 'Squirrel', 'Beaver', 'Otter',
    'Sloth', 'Camel', 'Rhino', 'Hippo', 'Gorilla', 'Koala', 'Raccoon', 'Skunk', 'Toucan', 'Pelican',
    'Ostrich', 'Parrot', 'Seahorse', 'Lobster', 'Scorpion', 'Mosquito', 'Dragonfly', 'Chameleon', 'Crocodile', 'Cobra',
    'Walrus', 'Reindeer', 'Alpaca', 'Meerkat', 'Platypus', 'Pufferfish', 'Stingray', 'Swordfish', 'Cheetah', 'Woodpecker',
    // Food & Kitchen (36)
    'Avocado', 'Broccoli', 'Garlic', 'Croissant', 'Bagel', 'Brownie', 'Milkshake', 'Smoothie', 'Sandwich', 'Burrito',
    'Nachos', 'Spaghetti', 'Dumpling', 'Ramen', 'Steak', 'Bacon', 'Sausage', 'Omelette', 'Toaster', 'Blender',
    'Kettle', 'Frying Pan', 'Teapot', 'Fortune Cookie', 'Banana Split', 'Waffle Cone', 'Birthday Cake', 'Gingerbread', 'Coconut', 'Popsicle',
    'Cheese Grater', 'Rolling Pin', 'Microwave', 'Refrigerator', 'Picnic Basket', 'Vending Machine',
    // Objects, Sports & Tech (56)
    'Laptop', 'Keyboard', 'Headphones', 'Microphone', 'Speaker', 'Game Controller', 'Drone', 'Telescope', 'Microscope', 'Compass',
    'Binoculars', 'Flashlight', 'Suitcase', 'Wallet', 'Passport', 'Trophy', 'Gold Medal', 'Hourglass', 'Skateboard', 'Scooter',
    'Surfboard', 'Snowboard', 'Helicopter', 'Submarine', 'Tractor', 'Ambulance', 'Fire Truck', 'Police Car', 'Sailboat', 'Hot Air Balloon',
    'Parachute', 'Ferris Wheel', 'Rollercoaster', 'Trampoline', 'Treadmill', 'Barbell', 'Bowling Alley', 'Archery Target', 'Violin', 'Trumpet',
    'Saxophone', 'Accordion', 'Turntable', 'Paint Easel', 'Pinata', 'Treasure Chest', 'Magic Wand', 'Crystal Ball', 'Scarecrow', 'Mailbox',
    'Traffic Light', 'Fire Hydrant', 'Fountain', 'Hammock', 'Washing Machine', 'Shopping Cart',
    // Nature, Places & Scenes (34)
    'Waterfall', 'Tornado', 'Canyon', 'Desert', 'Jungle', 'Glacier', 'Cave', 'Lighthouse', 'Windmill', 'Pyramid',
    'Igloo', 'Treehouse', 'Skyscraper', 'Museum', 'Hospital', 'Bakery', 'Library', 'Stadium', 'Aquarium', 'Subway',
    'Airport', 'Harbor', 'Greenhouse', 'Observatory', 'Factory', 'Sandcastle', 'Haunted House', 'Doghouse', 'Birdhouse', 'Tree Swing',
    'Snow Globe', 'Alarm Clock', 'Bunk Bed', 'Toothbrush',
    // Characters & Visual Actions (34)
    'Astronaut', 'Detective', 'Firefighter', 'Chef', 'Doctor', 'Scientist', 'Magician', 'Cowboy', 'Vampire', 'Zombie',
    'Werewolf', 'Mermaid', 'Unicorn', 'Genie', 'Mummy', 'Superhero', 'Scuba Diver', 'Juggling', 'Rock Climbing', 'Surfing',
    'Skiing', 'Fishing Rod', 'Camping', 'Hiking', 'Sleepwalking', 'Tug of War', 'Hide and Seek', 'Pillow Fight', 'Taking a Selfie', 'Barbecue',
    'Rubber Duck', 'Paper Airplane', 'Boomerang', 'Megaphone'
];

const RAW_HARD_WORDS = [
    // Iconic Landmarks & Wonders (24)
    'Eiffel Tower', 'Taj Mahal', 'Colosseum', 'Great Wall', 'Stonehenge', 'Machu Picchu', 'Statue of Liberty', 'Golden Gate Bridge',
    'Pyramids of Giza', 'Leaning Tower of Pisa', 'Mount Rushmore', 'Big Ben', 'Sydney Opera House', 'Hollywood Sign', 'Spaceship Earth',
    'Bermuda Triangle', 'Coral Reef', 'Desert Oasis', 'North Pole', 'Grand Canyon', 'Niagara Falls', 'Space Station', 'Mars Rover', 'Moon Landing',
    // Fantasy, Mythology & Monsters (24)
    'Loch Ness Monster', 'Bigfoot', 'Centaur', 'Phoenix', 'Griffin', 'Gargoyle', 'Medusa', 'Sphinx', 'Minotaur', 'Kraken',
    'Pegasus', 'Grim Reaper', 'Abominable Snowman', 'Headless Horseman', 'Trojan Horse', 'Magic Carpet', 'Potion Bottle', 'Voodoo Doll', 'Crystal Cavern',
    'Dragon Egg', 'Wizard Duel', 'Sunken Ship', 'Pirate Ship', 'Ghost Ship',
    // Visual Idioms & Playful Puns (28)
    'Bookworm', 'Night Owl', 'Couch Potato', 'Early Bird', 'Brainstorm', 'Cliffhanger', 'Photobomb', 'Blind Spot',
    'Silver Lining', 'Cold Shoulder', 'Break the Ice', 'Poker Face', 'Red Herring', 'Smoke Screen', 'Butterfly Effect', 'Domino Effect',
    'Time Bomb', 'Time Machine', 'Shrink Ray', 'UFO Abduction', 'Crop Circle', 'Cat Burglar', 'Bank Heist', 'Secret Passage',
    'Trapdoor', 'Panic Room', 'Escape Room', 'Bullseye',
    // Complex Mechanisms, Instruments & Phenomena (54)
    'Labyrinth', 'Chandelier', 'Kaleidoscope', 'Metronome', 'Seismograph', 'Stethoscope', 'Typewriter', 'Gramophone', 'Sundial', 'Abacus',
    'Periscope', 'Pendulum', 'Catapult', 'Drawbridge', 'Guillotine', 'Sarcophagus', 'Trebuchet', 'Xylophone', 'Bagpipes', 'Grand Piano',
    'Origami Crane', 'Message in a Bottle', 'Ship in a Bottle', 'Shipwreck', 'Castaway', 'Treasure Map', 'Skeleton Key', 'Lockpick', 'Fingerprint',
    'Lie Detector', 'Metal Detector', 'Walkie Talkie', 'Satellite Dish', 'Circuit Board', 'Solar Panel', 'Wind Turbine', 'Black Hole', 'Supernova',
    'Meteor Shower', 'Solar Eclipse', 'Northern Lights', 'Constellation', 'Avalanche', 'Tsunami', 'Earthquake', 'Whirlpool', 'Geyser', 'Stalactite',
    'Quicksand', 'Dinosaur Fossil', 'Lawn Mower', 'Hair Dryer', 'Ironing Board', 'Sewing Machine',
    // Dynamic Scenes & Multi-Part Drawings (32)
    'Bumper Cars', 'Zip Line', 'Bungee Jumping', 'Shadow Puppet', 'Puppet Show', 'Karate Chop', 'Sword Fight', 'Rodeo Bull',
    'Checkmate', 'Double Decker Bus', 'Cable Car', 'Monorail', 'Hot Tub', 'Ant Farm', 'Rube Goldberg', 'Snowplow',
    'Bulldozer', 'Forklift', 'Crane', 'Space Shuttle', 'Carousel', 'High Five', 'Handshake', 'Snorkeling',
    'Tightrope Walker', 'Trapeze Artist', 'Fire Breather', 'Snake Charmer', 'Ice Skating', 'Figure Eight', 'Hula Hoop', 'Pogo Stick'
];

const dedupeTier = (words: string[], taken: Set<string>): string[] => {
    const unique: string[] = [];
    for (const raw of words) {
        const clean = raw.trim();
        const key = clean.toLowerCase();
        if (!clean || taken.has(key)) continue;
        taken.add(key);
        unique.push(clean);
    }
    return unique;
};

const _seenWords = new Set<string>();
export const EASY_WORDS = dedupeTier(RAW_EASY_WORDS, _seenWords);
export const MEDIUM_WORDS = dedupeTier(RAW_MEDIUM_WORDS, _seenWords);
export const HARD_WORDS = dedupeTier(RAW_HARD_WORDS, _seenWords);

export const WORD_BANK = [...EASY_WORDS, ...MEDIUM_WORDS, ...HARD_WORDS];

export const DIFFICULTY_WORDS: Record<Exclude<WordDifficulty, 'mix'>, string[]> = {
    easy: EASY_WORDS,
    medium: MEDIUM_WORDS,
    hard: HARD_WORDS
};

export interface PickWordsOptions {
    difficulty?: WordDifficulty;
    count?: number;
    exclude?: Iterable<string>;
}

const pickFromPool = (basePool: string[], count: number, excludeSet: Set<string>): string[] => {
    let pool = excludeSet.size > 0 ? basePool.filter(w => !excludeSet.has(w.toLowerCase())) : basePool;
    if (pool.length < count) {
        pool = basePool;
    }

    const chosen: string[] = [];
    const chosenIndices = new Set<number>();
    const target = Math.min(count, pool.length);

    while (chosen.length < target) {
        const idx = Math.floor(Math.random() * pool.length);
        if (!chosenIndices.has(idx)) {
            chosenIndices.add(idx);
            chosen.push(pool[idx]);
        }
    }

    return chosen;
};

/**
 * Sample unique secret words by difficulty tier while skipping previously used words when possible.
 * When difficulty is 'mix' and count === 3, deals 1 Easy + 1 Medium + 1 Hard choice.
 */
export const pickWords = ({ difficulty = 'mix', count = 3, exclude = [] }: PickWordsOptions = {}): string[] => {
    const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
    const excludeSet = new Set(Array.from(exclude, w => w.trim().toLowerCase()).filter(Boolean));

    if (difficulty === 'mix' && safeCount === 3) {
        const balanced = [
            ...pickFromPool(EASY_WORDS, 1, excludeSet),
            ...pickFromPool(MEDIUM_WORDS, 1, excludeSet),
            ...pickFromPool(HARD_WORDS, 1, excludeSet)
        ];
        if (balanced.length === 3) {
            return balanced;
        }
    }

    const basePool =
        difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard'
            ? DIFFICULTY_WORDS[difficulty]
            : WORD_BANK;

    return pickFromPool(basePool, safeCount, excludeSet);
};

const VALID_DIFFICULTIES = new Set<WordDifficulty>(['easy', 'medium', 'hard', 'mix']);
const MAX_BODY_BYTES = 32 * 1024;
const MAX_EXCLUDE = 1000;

const readJsonBody = async (req: IncomingMessage): Promise<Record<string, unknown>> => {
    const maybeBody = (req as IncomingMessage & { body?: unknown }).body;
    if (maybeBody && typeof maybeBody === 'object') {
        return maybeBody as Record<string, unknown>;
    }

    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks: Buffer[] = [];

        req.on('data', (chunk: Buffer) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                reject(new Error('Payload too large'));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            if (chunks.length === 0) {
                resolve({});
                return;
            }
            try {
                const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
                resolve(typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {});
            } catch {
                reject(new Error('Invalid JSON body'));
            }
        });
        req.on('error', reject);
    });
};

const sendJson = (res: ServerResponse, status: number, data: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(data));
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (req.method !== 'GET' && req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
    }

    try {
        const url = new URL(req.url || '/api/words', 'http://localhost');
        const body = req.method === 'POST' ? await readJsonBody(req) : {};

        const rawDifficulty = typeof body.difficulty === 'string'
            ? body.difficulty
            : url.searchParams.get('difficulty') || 'mix';
        const difficulty: WordDifficulty = VALID_DIFFICULTIES.has(rawDifficulty as WordDifficulty)
            ? (rawDifficulty as WordDifficulty)
            : 'mix';

        const rawCount = typeof body.count === 'number'
            ? body.count
            : Number(url.searchParams.get('count') || 3);
        const count = Number.isFinite(rawCount) ? Math.max(1, Math.min(10, Math.floor(rawCount))) : 3;

        const rawExclude = Array.isArray(body.exclude)
            ? body.exclude
            : (url.searchParams.get('exclude') || '').split(',').filter(Boolean);
        const exclude = rawExclude
            .filter((item): item is string => typeof item === 'string')
            .slice(0, MAX_EXCLUDE);

        const words = pickWords({ difficulty, count, exclude });
        sendJson(res, 200, { words });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Bad request';
        sendJson(res, 400, { error: message });
    }
}
