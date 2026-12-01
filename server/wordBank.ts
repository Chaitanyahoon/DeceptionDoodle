// Server-side difficulty-tiered word bank for Deception Doodle (600+ words).
// Kept outside src/ so the secret word bank is never bundled into static client assets.

export type WordDifficulty = 'easy' | 'medium' | 'hard' | 'mix';

export const EASY_WORDS = [
    // Animals
    'Cat', 'Dog', 'Fish', 'Bird', 'Duck', 'Frog', 'Cow', 'Pig', 'Sheep', 'Horse',
    'Lion', 'Bear', 'Rabbit', 'Mouse', 'Snake', 'Bee', 'Ant', 'Spider', 'Owl', 'Fox',
    'Crab', 'Whale', 'Shark', 'Turtle', 'Monkey', 'Panda', 'Zebra', 'Deer', 'Chicken', 'Goat',
    'Bat', 'Worm', 'Snail', 'Butterfly', 'Ladybug', 'Starfish', 'Seal', 'Swan', 'Crow', 'Puppy',
    // Food & Drink
    'Apple', 'Banana', 'Pizza', 'Burger', 'Cake', 'Cookie', 'Donut', 'Egg', 'Bread', 'Cheese',
    'Milk', 'Juice', 'Coffee', 'Tea', 'Water', 'Ice Cream', 'Pie', 'Candy', 'Lollipop', 'Cherry',
    'Orange', 'Grape', 'Lemon', 'Carrot', 'Corn', 'Tomato', 'Potato', 'Onion', 'Hot Dog', 'Fries',
    'Taco', 'Sushi', 'Noodle', 'Soup', 'Salad', 'Waffle', 'Pancake', 'Muffin', 'Popcorn', 'Honey',
    // Everyday Objects
    'Sun', 'Moon', 'Star', 'Cloud', 'Rain', 'Snow', 'Tree', 'Flower', 'Leaf', 'Grass',
    'House', 'Door', 'Window', 'Bed', 'Chair', 'Table', 'Lamp', 'Clock', 'Key', 'Book',
    'Pen', 'Pencil', 'Cup', 'Mug', 'Plate', 'Spoon', 'Fork', 'Knife', 'Bottle', 'Bag',
    'Hat', 'Shoe', 'Sock', 'Shirt', 'Pants', 'Coat', 'Glasses', 'Watch', 'Ring', 'Crown',
    'Ball', 'Bike', 'Car', 'Bus', 'Train', 'Boat', 'Plane', 'Rocket', 'Flag', 'Map',
    'Phone', 'Camera', 'TV', 'Guitar', 'Drum', 'Piano', 'Bell', 'Box', 'Gift', 'Balloon',
    'Umbrella', 'Mirror', 'Broom', 'Hammer', 'Scissors', 'Brush', 'Ladder', 'Bucket', 'Wheel', 'Anchor',
    // Simple Actions & Body
    'Run', 'Jump', 'Swim', 'Fly', 'Sleep', 'Eat', 'Drink', 'Smile', 'Cry', 'Laugh',
    'Dance', 'Sing', 'Wave', 'Clap', 'Kick', 'Read', 'Write', 'Draw', 'Cook', 'Fish',
    'Eye', 'Nose', 'Mouth', 'Ear', 'Hand', 'Foot', 'Heart', 'Bone', 'Tooth', 'Brain',
    // Places & Fantasy
    'Beach', 'Park', 'Farm', 'Zoo', 'School', 'Bridge', 'Road', 'River', 'Lake', 'Island',
    'Fire', 'Water', 'Rock', 'Sand', 'Ghost', 'Robot', 'Alien', 'Angel', 'Dragon', 'King',
    'Queen', 'Pirate', 'Ninja', 'Clown', 'Witch', 'Wizard', 'Snowman', 'Castle', 'Tent', 'Swing'
];

export const MEDIUM_WORDS = [
    // Animals
    'Elephant', 'Giraffe', 'Penguin', 'Kangaroo', 'Octopus', 'Jellyfish', 'Dolphin', 'Flamingo', 'Peacock', 'Hedgehog',
    'Squirrel', 'Beaver', 'Otter', 'Sloth', 'Camel', 'Rhino', 'Hippo', 'Gorilla', 'Koala', 'Raccoon',
    'Skunk', 'Toucan', 'Pelican', 'Ostrich', 'Parrot', 'Seahorse', 'Lobster', 'Scorpion', 'Mosquito', 'Dragonfly',
    'Chameleon', 'Crocodile', 'Cobra', 'Walrus', 'Reindeer', 'Alpaca', 'Meerkat', 'Platypus', 'Pufferfish', 'Stingray',
    // Food & Kitchen
    'Watermelon', 'Pineapple', 'Strawberry', 'Avocado', 'Broccoli', 'Mushroom', 'Garlic', 'Pretzel', 'Croissant', 'Bagel',
    'Cupcake', 'Brownie', 'Milkshake', 'Smoothie', 'Sandwich', 'Burrito', 'Nachos', 'Spaghetti', 'Dumpling', 'Ramen',
    'Steak', 'Bacon', 'Sausage', 'Omelette', 'Toast', 'Blender', 'Toaster', 'Kettle', 'Frying Pan', 'Teapot',
    // Objects & Tech
    'Computer', 'Laptop', 'Keyboard', 'Headphones', 'Microphone', 'Speaker', 'Controller', 'Drone', 'Telescope', 'Microscope',
    'Compass', 'Binoculars', 'Flashlight', 'Backpack', 'Suitcase', 'Wallet', 'Passport', 'Trophy', 'Medal', 'Hourglass',
    'Skateboard', 'Scooter', 'Surfboard', 'Snowboard', 'Helicopter', 'Submarine', 'Tractor', 'Ambulance', 'Fire Truck', 'Police Car',
    'Sailboat', 'Hot Air Balloon', 'Parachute', 'Ferris Wheel', 'Rollercoaster', 'Trampoline', 'Treadmill', 'Barbell', 'Bowling', 'Archery',
    'Violin', 'Trumpet', 'Saxophone', 'Accordion', 'Turntable', 'Easel', 'Palette', 'Origami', 'Pinata', 'Kite',
    'Treasure Chest', 'Magic Wand', 'Crystal Ball', 'Hourglass', 'Scarecrow', 'Mailbox', 'Traffic Light', 'Fire Hydrant', 'Fountain', 'Hammock',
    // Nature & Places
    'Volcano', 'Waterfall', 'Tornado', 'Rainbow', 'Lightning', 'Mountain', 'Canyon', 'Desert', 'Jungle', 'Glacier',
    'Cave', 'Campfire', 'Lighthouse', 'Windmill', 'Pyramid', 'Igloo', 'Treehouse', 'Skyscraper', 'Museum', 'Hospital',
    'Bakery', 'Library', 'Stadium', 'Aquarium', 'Subway', 'Airport', 'Harbor', 'Greenhouse', 'Observatory', 'Factory',
    // Characters & Professions
    'Astronaut', 'Detective', 'Firefighter', 'Chef', 'Doctor', 'Scientist', 'Painter', 'Magician', 'Cowboy', 'Knight',
    'Vampire', 'Zombie', 'Werewolf', 'Mermaid', 'Unicorn', 'Genie', 'Mummy', 'Supervillain', 'Superhero', 'Scuba Diver',
    // Actions & Scenes
    'Juggling', 'Climbing', 'Surfing', 'Skiing', 'Bowling', 'Fishing', 'Gardening', 'Painting', 'Camping', 'Hiking',
    'Photobomb', 'Sleepwalk', 'Handshake', 'High Five', 'Tug of War', 'Hide and Seek', 'Pillow Fight', 'Selfie', 'Picnic', 'Barbecue'
];

export const HARD_WORDS = [
    // Abstract & Concepts
    'Gravity', 'Mirage', 'Nostalgia', 'Deja Vu', 'Illusion', 'Paradox', 'Silence', 'Echo', 'Shadow', 'Reflection',
    'Nightmare', 'Daydream', 'Curiosity', 'Patience', 'Courage', 'Jealousy', 'Surprise', 'Confusion', 'Freedom', 'Justice',
    'Democracy', 'Strategy', 'Balance', 'Momentum', 'Velocity', 'Friction', 'Magnetism', 'Electricity', 'Radiation', 'Evolution',
    'Photosynthesis', 'Metamorphosis', 'Hibernation', 'Migration', 'Camouflage', 'Constellation', 'Eclipse', 'Aurora', 'Supernova', 'Black Hole',
    'Time Travel', 'Teleportation', 'Invisibility', 'Mind Reading', 'Parallel Universe', 'Zero Gravity', 'Butterfly Effect', 'Domino Effect',
    // Idioms & Tricky Phrases
    'Brainstorm', 'Cliffhanger', 'Photobomb', 'Plot Twist', 'Blind Spot', 'Silver Lining', 'Cold Shoulder', 'Break the Ice',
    'Couch Potato', 'Night Owl', 'Early Bird', 'Bookworm', 'Wildcard', 'Poker Face', 'Double Agent', 'Undercover',
    'Alibi', 'Conspiracy', 'Sabotage', 'Decoy', 'Red Herring', 'Smoke Screen', 'Trojan Horse', 'Escape Room',
    // Complex Objects, Landmarks & Phenomena
    'Labyrinth', 'Chandelier', 'Kaleidoscope', 'Metronome', 'Seismograph', 'Stethoscope', 'Typewriter', 'Gramophone', 'Sundial', 'Abacus',
    'Periscope', 'Pendulum', 'Catapult', 'Drawbridge', 'Guillotines', 'Sarcophagus', 'Colosseum', 'Eiffel Tower', 'Taj Mahal', 'Great Wall',
    'Stonehenge', 'Machu Picchu', 'Bermuda Triangle', 'Coral Reef', 'Oasis', 'Quicksand', 'Avalanche', 'Tsunami', 'Earthquake', 'Whirlpool',
    'Geyser', 'Stalactite', 'Fossil', 'Skeleton Key', 'Lockpick', 'Fingerprint', 'Lie Detector', 'Hologram', 'Virtual Reality', 'Cybersecurity',
    'Firewall', 'Algorithm', 'Encryption', 'Binary Code', 'Circuit Board', 'Solar Panel', 'Wind Turbine', 'Hydroelectric', 'Satellite', 'Space Station',
    // Tricky Actions & Scenarios
    'Procrastinate', 'Eavesdrop', 'Improvise', 'Negotiate', 'Hypnotize', 'Levitating', 'Vanishing', 'Disguise', 'Interrogation', 'Stakeout',
    'Heist', 'Getaway', 'Counterfeit', 'Smuggling', 'Espionage', 'Whistleblower', 'Mastermind', 'Phantom', 'Doppelganger', 'Poltergeist',
    'Origami Crane', 'Message in a Bottle', 'Shipwreck', 'Castaway', 'Treasure Map', 'Secret Passage', 'Trapdoor', 'Panic Room', 'Time Capsule', 'Solar Eclipse'
];

export const WORD_BANK = Array.from(new Set([...EASY_WORDS, ...MEDIUM_WORDS, ...HARD_WORDS]));

export const DIFFICULTY_WORDS: Record<Exclude<WordDifficulty, 'mix'>, string[]> = {
    easy: Array.from(new Set(EASY_WORDS)),
    medium: Array.from(new Set(MEDIUM_WORDS)),
    hard: Array.from(new Set(HARD_WORDS))
};

export interface PickWordsOptions {
    difficulty?: WordDifficulty;
    count?: number;
    exclude?: Iterable<string>;
}

/**
 * Sample unique secret words by difficulty tier while skipping previously used words when possible.
 */
export const pickWords = ({ difficulty = 'mix', count = 3, exclude = [] }: PickWordsOptions = {}): string[] => {
    const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
    const basePool =
        difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard'
            ? DIFFICULTY_WORDS[difficulty]
            : WORD_BANK;

    const excludeSet = new Set(Array.from(exclude, w => w.trim().toLowerCase()).filter(Boolean));
    let pool = excludeSet.size > 0 ? basePool.filter(w => !excludeSet.has(w.toLowerCase())) : basePool;

    if (pool.length < safeCount) {
        pool = basePool;
    }

    const chosen: string[] = [];
    const chosenIndices = new Set<number>();
    const target = Math.min(safeCount, pool.length);

    while (chosen.length < target) {
        const idx = Math.floor(Math.random() * pool.length);
        if (!chosenIndices.has(idx)) {
            chosenIndices.add(idx);
            chosen.push(pool[idx]);
        }
    }

    return chosen;
};
