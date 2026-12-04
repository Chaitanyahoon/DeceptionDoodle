import type { IncomingMessage, ServerResponse } from 'node:http';

// Server-side curated, categorized, visually sketchable word bank for Deception Doodle (550+ unique prompts).
// Kept self-contained inside api/words.ts so Vercel Node ESM never fails on relative imports
// and the full word bank is never bundled into static client assets.

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mix';
export type WordCategory =
    | 'Mix'
    | 'Animals'
    | 'Food & Drink'
    | 'Objects & Tech'
    | 'Places & Nature'
    | 'Fantasy & Action';
export type SpecificWordCategory = Exclude<WordCategory, 'Mix'>;
export type SpecificDifficulty = Exclude<WordDifficulty, 'mix'>;

export interface WordEntry {
    word: string;
    category: SpecificWordCategory;
    difficulty: SpecificDifficulty;
}

const VALID_CATEGORIES = new Set<WordCategory>([
    'Mix',
    'Animals',
    'Food & Drink',
    'Objects & Tech',
    'Places & Nature',
    'Fantasy & Action'
]);

const categorize = (category: SpecificWordCategory, words: string[]): Array<{ word: string; category: SpecificWordCategory }> =>
    words.map(word => ({ word, category }));

const RAW_EASY_GROUPS = [
    ...categorize('Animals', [
        'Cat', 'Dog', 'Fish', 'Bird', 'Duck', 'Frog', 'Cow', 'Pig', 'Sheep', 'Horse',
        'Lion', 'Bear', 'Rabbit', 'Mouse', 'Snake', 'Bee', 'Ant', 'Spider', 'Owl', 'Fox',
        'Crab', 'Whale', 'Shark', 'Turtle', 'Monkey', 'Panda', 'Zebra', 'Deer', 'Chicken', 'Goat',
        'Bat', 'Worm', 'Snail', 'Butterfly', 'Ladybug', 'Starfish', 'Seal', 'Swan', 'Crow', 'Puppy',
        'Kitten', 'Elephant', 'Giraffe', 'Penguin', 'Bone', 'Feather', 'Tooth'
    ]),
    ...categorize('Food & Drink', [
        'Apple', 'Banana', 'Pizza', 'Burger', 'Cake', 'Cookie', 'Donut', 'Egg', 'Bread', 'Cheese',
        'Milk', 'Juice', 'Coffee', 'Tea', 'Ice Cream', 'Pie', 'Candy', 'Lollipop', 'Cherry', 'Orange',
        'Grape', 'Lemon', 'Carrot', 'Corn', 'Tomato', 'Potato', 'Onion', 'Hot Dog', 'Fries', 'Taco',
        'Sushi', 'Noodle', 'Soup', 'Salad', 'Waffle', 'Pancake', 'Muffin', 'Popcorn', 'Honey', 'Watermelon',
        'Pineapple', 'Strawberry', 'Cupcake', 'Pretzel'
    ]),
    ...categorize('Objects & Tech', [
        'Clock', 'Key', 'Book', 'Pen', 'Pencil', 'Cup', 'Mug', 'Plate', 'Spoon', 'Fork',
        'Knife', 'Bottle', 'Backpack', 'Hat', 'Shoe', 'Sock', 'Shirt', 'Pants', 'Coat', 'Glasses',
        'Watch', 'Ring', 'Crown', 'Soccer Ball', 'Bicycle', 'Car', 'Bus', 'Train', 'Boat', 'Airplane',
        'Rocket', 'Flag', 'Map', 'Phone', 'Camera', 'Television', 'Guitar', 'Drum', 'Piano', 'Bell',
        'Gift', 'Balloon', 'Umbrella', 'Mirror', 'Broom', 'Hammer', 'Scissors', 'Ladder', 'Bucket', 'Wheel',
        'Anchor', 'Kite', 'Candle', 'Sword', 'Shield', 'Magnet', 'Diamond', 'Bed', 'Chair', 'Table', 'Lamp'
    ]),
    ...categorize('Places & Nature', [
        'Sun', 'Moon', 'Star', 'Cloud', 'Rain', 'Snow', 'Tree', 'Flower', 'Leaf', 'Cactus',
        'House', 'Door', 'Window', 'Beach', 'Park', 'Farm', 'Bridge', 'River', 'Island', 'Mountain',
        'Rainbow', 'Campfire', 'Tent', 'Castle', 'Mushroom', 'Acorn', 'Volcano', 'Lightning'
    ]),
    ...categorize('Fantasy & Action', [
        'Snowman', 'Ghost', 'Robot', 'Alien', 'Angel', 'Dragon', 'King', 'Queen', 'Pirate',
        'Ninja', 'Clown', 'Witch', 'Wizard', 'Knight', 'Heart', 'Skull'
    ])
];

const RAW_MEDIUM_GROUPS = [
    ...categorize('Animals', [
        'Kangaroo', 'Octopus', 'Jellyfish', 'Dolphin', 'Flamingo', 'Peacock', 'Hedgehog', 'Squirrel', 'Beaver', 'Otter',
        'Sloth', 'Camel', 'Rhino', 'Hippo', 'Gorilla', 'Koala', 'Raccoon', 'Skunk', 'Toucan', 'Pelican',
        'Ostrich', 'Parrot', 'Seahorse', 'Lobster', 'Scorpion', 'Mosquito', 'Dragonfly', 'Chameleon', 'Crocodile', 'Cobra',
        'Walrus', 'Reindeer', 'Alpaca', 'Meerkat', 'Platypus', 'Pufferfish', 'Stingray', 'Swordfish', 'Cheetah', 'Woodpecker'
    ]),
    ...categorize('Food & Drink', [
        'Avocado', 'Broccoli', 'Garlic', 'Croissant', 'Bagel', 'Brownie', 'Milkshake', 'Smoothie', 'Sandwich', 'Burrito',
        'Nachos', 'Spaghetti', 'Dumpling', 'Ramen', 'Steak', 'Bacon', 'Sausage', 'Omelette', 'Toaster', 'Blender',
        'Kettle', 'Frying Pan', 'Teapot', 'Fortune Cookie', 'Banana Split', 'Waffle Cone', 'Birthday Cake', 'Gingerbread', 'Coconut', 'Popsicle',
        'Cheese Grater', 'Rolling Pin', 'Microwave', 'Refrigerator', 'Picnic Basket', 'Vending Machine', 'Barbecue'
    ]),
    ...categorize('Objects & Tech', [
        'Laptop', 'Keyboard', 'Headphones', 'Microphone', 'Speaker', 'Game Controller', 'Drone', 'Telescope', 'Microscope', 'Compass',
        'Binoculars', 'Flashlight', 'Suitcase', 'Wallet', 'Passport', 'Trophy', 'Gold Medal', 'Hourglass', 'Skateboard', 'Scooter',
        'Surfboard', 'Snowboard', 'Helicopter', 'Submarine', 'Tractor', 'Ambulance', 'Fire Truck', 'Police Car', 'Sailboat', 'Hot Air Balloon',
        'Parachute', 'Ferris Wheel', 'Rollercoaster', 'Trampoline', 'Treadmill', 'Barbell', 'Archery Target', 'Violin', 'Trumpet',
        'Saxophone', 'Accordion', 'Turntable', 'Paint Easel', 'Pinata', 'Treasure Chest', 'Magic Wand', 'Crystal Ball', 'Scarecrow', 'Mailbox',
        'Traffic Light', 'Fire Hydrant', 'Washing Machine', 'Shopping Cart', 'Snow Globe', 'Alarm Clock', 'Bunk Bed', 'Toothbrush',
        'Rubber Duck', 'Paper Airplane', 'Boomerang', 'Megaphone', 'Fishing Rod', 'Hammock'
    ]),
    ...categorize('Places & Nature', [
        'Waterfall', 'Tornado', 'Canyon', 'Desert', 'Jungle', 'Glacier', 'Cave', 'Lighthouse', 'Windmill', 'Pyramid',
        'Igloo', 'Treehouse', 'Skyscraper', 'Museum', 'Hospital', 'Bakery', 'Library', 'Stadium', 'Aquarium', 'Subway',
        'Airport', 'Harbor', 'Greenhouse', 'Observatory', 'Factory', 'Sandcastle', 'Haunted House', 'Doghouse', 'Birdhouse', 'Tree Swing',
        'Fountain', 'Bowling Alley'
    ]),
    ...categorize('Fantasy & Action', [
        'Astronaut', 'Detective', 'Firefighter', 'Chef', 'Doctor', 'Scientist', 'Magician', 'Cowboy', 'Vampire', 'Zombie',
        'Werewolf', 'Mermaid', 'Unicorn', 'Genie', 'Mummy', 'Superhero', 'Scuba Diver', 'Juggling', 'Rock Climbing', 'Surfing',
        'Skiing', 'Camping', 'Hiking', 'Sleepwalking', 'Tug of War', 'Hide and Seek', 'Pillow Fight', 'Taking a Selfie'
    ])
];

const RAW_HARD_GROUPS = [
    ...categorize('Places & Nature', [
        'Eiffel Tower', 'Taj Mahal', 'Colosseum', 'Great Wall', 'Stonehenge', 'Machu Picchu', 'Statue of Liberty', 'Golden Gate Bridge',
        'Pyramids of Giza', 'Leaning Tower of Pisa', 'Mount Rushmore', 'Big Ben', 'Sydney Opera House', 'Hollywood Sign', 'Spaceship Earth',
        'Bermuda Triangle', 'Coral Reef', 'Desert Oasis', 'North Pole', 'Grand Canyon', 'Niagara Falls', 'Space Station',
        'Black Hole', 'Supernova', 'Meteor Shower', 'Solar Eclipse', 'Northern Lights', 'Constellation', 'Avalanche', 'Tsunami',
        'Earthquake', 'Whirlpool', 'Geyser', 'Stalactite', 'Quicksand', 'Crystal Cavern', 'Drawbridge', 'Sunken Ship'
    ]),
    ...categorize('Animals', [
        'Loch Ness Monster', 'Bigfoot', 'Griffin', 'Phoenix', 'Pegasus', 'Kraken', 'Minotaur', 'Dinosaur Fossil', 'Bookworm', 'Night Owl', 'Early Bird'
    ]),
    ...categorize('Objects & Tech', [
        'Mars Rover', 'Labyrinth', 'Chandelier', 'Kaleidoscope', 'Metronome', 'Seismograph', 'Stethoscope', 'Typewriter', 'Gramophone', 'Sundial',
        'Abacus', 'Periscope', 'Pendulum', 'Catapult', 'Guillotine', 'Sarcophagus', 'Trebuchet', 'Xylophone', 'Bagpipes', 'Grand Piano',
        'Origami Crane', 'Message in a Bottle', 'Ship in a Bottle', 'Treasure Map', 'Skeleton Key', 'Lockpick', 'Lie Detector', 'Metal Detector',
        'Walkie Talkie', 'Satellite Dish', 'Circuit Board', 'Solar Panel', 'Wind Turbine', 'Lawn Mower', 'Hair Dryer', 'Ironing Board', 'Sewing Machine',
        'Double Decker Bus', 'Cable Car', 'Monorail', 'Hot Tub', 'Rube Goldberg', 'Snowplow', 'Bulldozer', 'Forklift', 'Crane', 'Space Shuttle',
        'Carousel', 'Time Bomb', 'Time Machine', 'Shrink Ray', 'Potion Bottle', 'Voodoo Doll', 'Pogo Stick', 'Hula Hoop'
    ]),
    ...categorize('Food & Drink', [
        'Couch Potato', 'Red Herring', 'Cold Shoulder', 'Break the Ice'
    ]),
    ...categorize('Fantasy & Action', [
        'Moon Landing', 'Centaur', 'Gargoyle', 'Medusa', 'Sphinx', 'Grim Reaper', 'Abominable Snowman', 'Headless Horseman', 'Trojan Horse', 'Magic Carpet',
        'Dragon Egg', 'Wizard Duel', 'Pirate Ship', 'Ghost Ship', 'Brainstorm', 'Cliffhanger', 'Photobomb', 'Blind Spot', 'Silver Lining',
        'Poker Face', 'Smoke Screen', 'Butterfly Effect', 'Domino Effect', 'UFO Abduction', 'Crop Circle', 'Cat Burglar', 'Bank Heist',
        'Secret Passage', 'Trapdoor', 'Panic Room', 'Escape Room', 'Bullseye', 'Shipwreck', 'Castaway', 'Fingerprint',
        'Bumper Cars', 'Zip Line', 'Bungee Jumping', 'Shadow Puppet', 'Puppet Show', 'Karate Chop', 'Sword Fight', 'Rodeo Bull',
        'Checkmate', 'Ant Farm', 'High Five', 'Handshake', 'Snorkeling', 'Tightrope Walker', 'Trapeze Artist', 'Fire Breather',
        'Snake Charmer', 'Ice Skating', 'Figure Eight'
    ])
];

const dedupeTierEntries = (
    items: Array<{ word: string; category: SpecificWordCategory }>,
    difficulty: SpecificDifficulty,
    taken: Set<string>
): WordEntry[] => {
    const unique: WordEntry[] = [];
    for (const raw of items) {
        const clean = raw.word.trim();
        const key = clean.toLowerCase();
        if (!clean || taken.has(key)) continue;
        taken.add(key);
        unique.push({ word: clean, category: raw.category, difficulty });
    }
    return unique;
};

const _seenWords = new Set<string>();
export const EASY_ENTRIES = dedupeTierEntries(RAW_EASY_GROUPS, 'easy', _seenWords);
export const MEDIUM_ENTRIES = dedupeTierEntries(RAW_MEDIUM_GROUPS, 'medium', _seenWords);
export const HARD_ENTRIES = dedupeTierEntries(RAW_HARD_GROUPS, 'hard', _seenWords);

export const ALL_WORD_ENTRIES: WordEntry[] = [...EASY_ENTRIES, ...MEDIUM_ENTRIES, ...HARD_ENTRIES];

export const EASY_WORDS = EASY_ENTRIES.map(e => e.word);
export const MEDIUM_WORDS = MEDIUM_ENTRIES.map(e => e.word);
export const HARD_WORDS = HARD_ENTRIES.map(e => e.word);

export const WORD_BANK = [...EASY_WORDS, ...MEDIUM_WORDS, ...HARD_WORDS];

export const DIFFICULTY_WORDS: Record<SpecificDifficulty, string[]> = {
    easy: EASY_WORDS,
    medium: MEDIUM_WORDS,
    hard: HARD_WORDS
};

export interface PickWordsOptions {
    difficulty?: WordDifficulty;
    category?: WordCategory;
    count?: number;
    exclude?: Iterable<string>;
}

const shuffleCopy = <T,>(items: readonly T[]): T[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

const extractRootTokens = (word: string): string[] =>
    word
        .toLowerCase()
        .split(/\s+/)
        .filter(tok => tok.length >= 4);

const sharesStemWithChosen = (candidate: WordEntry, chosen: WordEntry[]): boolean => {
    const candTokens = extractRootTokens(candidate.word);
    if (candTokens.length === 0) return false;
    return chosen.some(item => {
        const otherTokens = extractRootTokens(item.word);
        return candTokens.some(tok => otherTokens.includes(tok));
    });
};

const pickEntriesFromPool = (
    basePool: WordEntry[],
    count: number,
    excludeOrder: Map<string, number>,
    alreadyChosen: WordEntry[],
    preferDistinctCategories: boolean
): WordEntry[] => {
    if (basePool.length === 0 || count <= 0) return [];

    const fresh: WordEntry[] = [];
    const stale: WordEntry[] = [];

    for (const entry of basePool) {
        const key = entry.word.toLowerCase();
        if (alreadyChosen.some(c => c.word.toLowerCase() === key)) continue;
        if (excludeOrder.has(key)) {
            stale.push(entry);
        } else {
            fresh.push(entry);
        }
    }

    // Prioritize completely unused shuffled entries, then oldest-seen entries when exhausted
    stale.sort((a, b) => (excludeOrder.get(a.word.toLowerCase()) ?? 0) - (excludeOrder.get(b.word.toLowerCase()) ?? 0));
    const orderedCandidates = [...shuffleCopy(fresh), ...stale];

    const picked: WordEntry[] = [];
    const trySelect = (enforceDiversity: boolean) => {
        for (const candidate of orderedCandidates) {
            if (picked.length >= count) break;
            if (picked.some(p => p.word.toLowerCase() === candidate.word.toLowerCase())) continue;
            if (enforceDiversity) {
                const combined = [...alreadyChosen, ...picked];
                if (sharesStemWithChosen(candidate, combined)) continue;
                if (preferDistinctCategories && combined.some(c => c.category === candidate.category)) continue;
            }
            picked.push(candidate);
        }
    };

    trySelect(true);
    if (picked.length < count) {
        trySelect(false);
    }

    return picked;
};

/**
 * Sample unique secret word entries by difficulty and category while preventing repeats
 * and keeping a single 3-card hand diverse across stems and topics.
 */
export const pickWordEntries = ({
    difficulty = 'mix',
    category = 'Mix',
    count = 3,
    exclude = []
}: PickWordsOptions = {}): WordEntry[] => {
    const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
    const safeCategory: WordCategory = VALID_CATEGORIES.has(category) ? category : 'Mix';
    const excludeOrder = new Map<string, number>();
    let orderIdx = 0;
    for (const raw of exclude) {
        const clean = raw.trim().toLowerCase();
        if (clean && !excludeOrder.has(clean)) {
            excludeOrder.set(clean, orderIdx++);
        }
    }

    const filterByCategory = (entries: WordEntry[]): WordEntry[] => {
        if (safeCategory === 'Mix') return entries;
        const filtered = entries.filter(e => e.category === safeCategory);
        return filtered.length > 0 ? filtered : entries;
    };

    const preferDistinctCats = safeCategory === 'Mix';

    if (difficulty === 'mix' && safeCount === 3) {
        const chosen: WordEntry[] = [];
        for (const tier of [EASY_ENTRIES, MEDIUM_ENTRIES, HARD_ENTRIES]) {
            const tierPick = pickEntriesFromPool(
                filterByCategory(tier),
                1,
                excludeOrder,
                chosen,
                preferDistinctCats
            );
            chosen.push(...tierPick);
        }
        if (chosen.length === 3) {
            return chosen;
        }
    }

    const tierEntries =
        difficulty === 'easy'
            ? EASY_ENTRIES
            : difficulty === 'medium'
              ? MEDIUM_ENTRIES
              : difficulty === 'hard'
                ? HARD_ENTRIES
                : ALL_WORD_ENTRIES;

    const categoryPool = filterByCategory(tierEntries);
    const chosen = pickEntriesFromPool(categoryPool, safeCount, excludeOrder, [], preferDistinctCats);
    if (chosen.length < safeCount && safeCategory !== 'Mix') {
        const fallback = pickEntriesFromPool(
            ALL_WORD_ENTRIES.filter(e => e.category === safeCategory),
            safeCount - chosen.length,
            excludeOrder,
            chosen,
            false
        );
        chosen.push(...fallback);
    }
    return chosen;
};

/**
 * Sample unique secret words by difficulty tier and optional category.
 * When difficulty is 'mix' and count === 3, deals 1 Easy + 1 Medium + 1 Hard choice.
 */
export const pickWords = (options: PickWordsOptions = {}): string[] =>
    pickWordEntries(options).map(entry => entry.word);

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

        const rawCategory = typeof body.category === 'string'
            ? body.category
            : url.searchParams.get('category') || 'Mix';
        const category: WordCategory = VALID_CATEGORIES.has(rawCategory as WordCategory)
            ? (rawCategory as WordCategory)
            : 'Mix';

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

        const items = pickWordEntries({ difficulty, category, count, exclude });
        const words = items.map(item => item.word);
        sendJson(res, 200, { words, items });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Bad request';
        sendJson(res, 400, { error: message });
    }
}
