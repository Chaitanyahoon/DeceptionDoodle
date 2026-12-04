/* eslint-disable react-refresh/only-export-components */
import React, { useId } from 'react';

/**
 * Canonical chibi proportions anchored to the Default Hero base character.
 * Every helmet, mask, eye style, and torso armor aligns to these bounds.
 */
export const AVATAR_SPEC = {
    head: { x: 27, y: 22, width: 46, height: 42, rx: 18 },
    ear: { leftX: 25.5, rightX: 74.5, y: 44, r: 4.6 },
    eyes: { leftX: 40, rightX: 60, y: 44 },
    mouth: { x: 50, y: 54 },
    neck: { x: 43.5, y: 59, width: 13, height: 10 },
    torso: {
        path: 'M25 99 L21 81 Q19.5 68 35 66 Q50 70 65 66 Q80.5 68 79 81 L75 99 Z',
        leftX: 20,
        rightX: 80,
        topY: 66,
        bottomY: 99
    }
} as const;

const HEAD_ALIGN = 'translate(50, 43) scale(0.92, 0.90) translate(-50, -49.5)';
const TORSO_DETAIL_ALIGN = 'translate(50, 82.5) scale(0.96, 1.24) translate(-50, -86)';

export const AVATAR_COLORS = [
    { id: 'gold', hex: '#FCD34D', label: 'Gold' },
    { id: 'sky', hex: '#60A5FA', label: 'Sky' },
    { id: 'violet', hex: '#A78BFA', label: 'Violet' },
    { id: 'mint', hex: '#34D399', label: 'Mint' },
    { id: 'pink', hex: '#F472B6', label: 'Pink' },
    { id: 'coral', hex: '#F87171', label: 'Coral' },
    { id: 'orange', hex: '#FB923C', label: 'Orange' },
    { id: 'slate', hex: '#CBD5E1', label: 'Slate' },
    { id: 'teal', hex: '#2DD4BF', label: 'Teal' },
    { id: 'lime', hex: '#A3E635', label: 'Lime' },
    { id: 'crimson', hex: '#EF4444', label: 'Crimson' },
    { id: 'cobalt', hex: '#2563EB', label: 'Cobalt' },
    { id: 'gamma', hex: '#22C55E', label: 'Gamma' },
    { id: 'obsidian', hex: '#334155', label: 'Obsidian' }
] as const;

export const AVATAR_HATS = [
    'none',
    'ironhelm',
    'thorwing',
    'caphelm',
    'spideymask',
    'lokihorns',
    'wolvie',
    'opticcowl',
    'magneto',
    'panther',
    'stormcrown',
    'hulkhair',
    'batcowl',
    'supercurl',
    'herohair'
] as const;

export const AVATAR_EYES = [
    'happy',
    'shades',
    'wink',
    'visor',
    'sus',
    'ironlights',
    'spidey',
    'rubyvisor',
    'thunder',
    'eyepatch',
    'mysticglow',
    'heatvision'
] as const;

export const AVATAR_GEAR = [
    'none',
    'mjolnir',
    'vibshield',
    'arcreactor',
    'claws',
    'vibranium',
    'xstrap',
    'cape',
    'spideyweb',
    'gauntlet',
    'mysticring',
    'bow',
    'batarang',
    'batcrest',
    'supercrest'
] as const;

export type AvatarHat = (typeof AVATAR_HATS)[number];
export type AvatarEyes = (typeof AVATAR_EYES)[number];
export type AvatarGear = (typeof AVATAR_GEAR)[number];

export interface AvatarTraits {
    colorIndex: number;
    hat: AvatarHat;
    eyes: AvatarEyes;
    gear: AvatarGear;
}

export interface AvatarPreset {
    id: string;
    name: string;
    color: string;
    traits: AvatarTraits;
    component: React.ReactNode;
}

const PRESET_DEFS: Array<{ id: string; name: string; traits: AvatarTraits }> = [
    // Neutral customizable default base
    { id: 'default-hero', name: 'Default Hero', traits: { colorIndex: 0, hat: 'none', eyes: 'happy', gear: 'none' } },
    // Avengers, X-Men, Batman & Superman Hero presets
    { id: 'iron-hero', name: 'Iron Man', traits: { colorIndex: 10, hat: 'ironhelm', eyes: 'ironlights', gear: 'arcreactor' } },
    { id: 'thunder-god', name: 'Thor', traits: { colorIndex: 13, hat: 'thorwing', eyes: 'thunder', gear: 'mjolnir' } },
    { id: 'star-captain', name: 'Captain America', traits: { colorIndex: 11, hat: 'caphelm', eyes: 'happy', gear: 'vibshield' } },
    { id: 'gamma-smash', name: 'Hulk', traits: { colorIndex: 12, hat: 'hulkhair', eyes: 'sus', gear: 'gauntlet' } },
    { id: 'web-slinger', name: 'Spider-Man', traits: { colorIndex: 10, hat: 'spideymask', eyes: 'spidey', gear: 'spideyweb' } },
    { id: 'feral-x', name: 'Wolverine', traits: { colorIndex: 0, hat: 'wolvie', eyes: 'sus', gear: 'claws' } },
    { id: 'optic-x', name: 'Cyclops', traits: { colorIndex: 11, hat: 'opticcowl', eyes: 'rubyvisor', gear: 'xstrap' } },
    { id: 'panther-king', name: 'Black Panther', traits: { colorIndex: 13, hat: 'panther', eyes: 'spidey', gear: 'vibranium' } },
    { id: 'trickster', name: 'Loki', traits: { colorIndex: 3, hat: 'lokihorns', eyes: 'wink', gear: 'cape' } },
    { id: 'mystic-sorcerer', name: 'Doctor Strange', traits: { colorIndex: 11, hat: 'stormcrown', eyes: 'mysticglow', gear: 'mysticring' } },
    { id: 'magnet-master', name: 'Magneto', traits: { colorIndex: 10, hat: 'magneto', eyes: 'sus', gear: 'cape' } },
    { id: 'arrow-archer', name: 'Hawkeye', traits: { colorIndex: 2, hat: 'herohair', eyes: 'shades', gear: 'bow' } },
    { id: 'bat-knight', name: 'Batman', traits: { colorIndex: 13, hat: 'batcowl', eyes: 'spidey', gear: 'batcrest' } },
    { id: 'super-hero', name: 'Superman', traits: { colorIndex: 11, hat: 'supercurl', eyes: 'heatvision', gear: 'supercrest' } }
];

export interface AvatarCategoryGroup<T extends string> {
    id: string;
    label: string;
    items: readonly T[];
}

export const HAT_CATEGORIES: readonly AvatarCategoryGroup<AvatarHat>[] = [
    { id: 'clean', label: 'Clean', items: ['none'] },
    { id: 'hair', label: 'Hair & Brows', items: ['herohair', 'supercurl', 'stormcrown', 'hulkhair'] },
    {
        id: 'cowl',
        label: 'Cowls & Helms',
        items: ['caphelm', 'thorwing', 'lokihorns', 'wolvie', 'opticcowl', 'magneto', 'batcowl']
    },
    { id: 'mask', label: 'Full Masks', items: ['ironhelm', 'spideymask', 'panther'] }
] as const;

export const EYE_CATEGORIES: readonly AvatarCategoryGroup<AvatarEyes>[] = [
    { id: 'classic', label: 'Classic', items: ['happy', 'wink', 'sus'] },
    { id: 'power', label: 'Power & Glow', items: ['ironlights', 'spidey', 'thunder', 'mysticglow', 'heatvision'] },
    { id: 'visor', label: 'Visors & Gear', items: ['rubyvisor', 'visor', 'shades', 'eyepatch'] }
] as const;

export const GEAR_CATEGORIES: readonly AvatarCategoryGroup<AvatarGear>[] = [
    { id: 'suit', label: 'Suit Only', items: ['none'] },
    { id: 'chest', label: 'Chest & Capes', items: ['arcreactor', 'xstrap', 'cape', 'batcrest', 'supercrest'] },
    {
        id: 'righthand',
        label: 'Right-Hand Gear',
        items: ['mjolnir', 'vibshield', 'claws', 'vibranium', 'spideyweb', 'gauntlet', 'mysticring', 'bow', 'batarang']
    }
] as const;

const FULL_MASK_HATS: ReadonlySet<AvatarHat> = new Set(['ironhelm', 'spideymask', 'panther']);
const COVERED_EAR_HATS: ReadonlySet<AvatarHat> = new Set([
    'ironhelm',
    'spideymask',
    'panther',
    'caphelm',
    'thorwing',
    'batcowl',
    'wolvie',
    'opticcowl',
    'magneto'
]);

const EYEWEAR_BLOCKED_HATS: ReadonlySet<AvatarHat> = new Set([
    'ironhelm',
    'spideymask',
    'panther',
    'caphelm',
    'thorwing',
    'lokihorns',
    'wolvie',
    'opticcowl',
    'magneto',
    'batcowl'
]);
const VISOR_EYES: ReadonlySet<AvatarEyes> = new Set(['visor', 'rubyvisor']);
const IRON_SOCKET_EYES: ReadonlySet<AvatarEyes> = new Set([
    'ironlights',
    'thunder',
    'mysticglow',
    'heatvision',
    'sus',
    'happy',
    'wink'
]);

export const isEyeCompatibleWithHat = (hat: AvatarHat, eyes: AvatarEyes): boolean => {
    if (hat === 'ironhelm') return IRON_SOCKET_EYES.has(eyes);
    if (FULL_MASK_HATS.has(hat)) return !VISOR_EYES.has(eyes) && eyes !== 'shades' && eyes !== 'eyepatch';
    if (EYEWEAR_BLOCKED_HATS.has(hat)) return eyes !== 'shades' && eyes !== 'eyepatch';
    return true;
};

export const getCompatibleEyes = (hat: AvatarHat): readonly AvatarEyes[] =>
    AVATAR_EYES.filter(eye => isEyeCompatibleWithHat(hat, eye));

export const resolveCompatibleTraits = (traits: AvatarTraits): AvatarTraits => {
    if (isEyeCompatibleWithHat(traits.hat, traits.eyes)) return traits;

    const fallbackEye: AvatarEyes =
        traits.hat === 'ironhelm'
            ? 'ironlights'
            : traits.hat === 'spideymask' || traits.hat === 'panther'
              ? 'spidey'
              : traits.hat === 'opticcowl'
                ? 'rubyvisor'
                : 'sus';

    return { ...traits, eyes: fallbackEye };
};

const pickRandom = <T,>(items: readonly T[]): T =>
    items[Math.floor(Math.random() * items.length)];

/**
 * Generate a cohesive, non-overlapping random superhero trait combination.
 */
export const randomizeAvatarTraits = (current?: AvatarTraits): AvatarTraits => {
    const hatPool = AVATAR_HATS.filter(h => h !== 'none' && (!current || h !== current.hat));
    const hat = pickRandom(hatPool.length > 0 ? hatPool : AVATAR_HATS.filter(h => h !== 'none'));
    const eyesPool = getCompatibleEyes(hat);
    const gearPool = AVATAR_GEAR.filter(g => g !== 'none' && (!current || g !== current.gear));
    const gear = pickRandom(gearPool.length > 0 ? gearPool : AVATAR_GEAR.filter(g => g !== 'none'));

    return {
        colorIndex: Math.floor(Math.random() * AVATAR_COLORS.length),
        hat,
        eyes: pickRandom(eyesPool),
        gear
    };
};

/**
 * Encode modular avatar traits into a compact string safe for P2P syncing.
 */
export const encodeAvatarTraits = (traits: AvatarTraits): string => {
    return `c:${traits.colorIndex}:${traits.hat}:${traits.eyes}:${traits.gear}`;
};

/**
 * Parse either a preset ID or a custom `c:...` trait string into AvatarTraits.
 */
export const parseAvatarTraits = (avatarId: string): { name: string; traits: AvatarTraits } => {
    const preset = PRESET_DEFS.find(p => p.id === avatarId);
    if (preset) {
        return { name: preset.name, traits: preset.traits };
    }

    if (avatarId.startsWith('c:')) {
        const [, rawColor, rawHat, rawEyes, rawGear] = avatarId.split(':');
        const colorIdx = Number(rawColor);
        const safeColor = Number.isInteger(colorIdx) && colorIdx >= 0 && colorIdx < AVATAR_COLORS.length ? colorIdx : 0;
        const safeHat = AVATAR_HATS.includes(rawHat as AvatarHat) ? (rawHat as AvatarHat) : 'none';
        const safeEyes = AVATAR_EYES.includes(rawEyes as AvatarEyes) ? (rawEyes as AvatarEyes) : 'happy';
        const safeGear = AVATAR_GEAR.includes(rawGear as AvatarGear) ? (rawGear as AvatarGear) : 'none';

        return {
            name: 'Custom',
            traits: { colorIndex: safeColor, hat: safeHat, eyes: safeEyes, gear: safeGear }
        };
    }

    return { name: PRESET_DEFS[0].name, traits: PRESET_DEFS[0].traits };
};

const tintFill = (suitColor: string, canonicalHex: string, canonicalFill: string): string =>
    suitColor === canonicalHex ? canonicalFill : suitColor;

/**
 * Full-head base layer drawn underneath eyes (e.g. Spider-Man web grid, Panther seams).
 */
const renderMaskBase = (hat: AvatarHat, uid: string, suitColor: string) => {
    switch (hat) {
        case 'spideymask':
            return (
                <g stroke={suitColor === '#334155' ? '#E2E8F0' : '#111827'} strokeWidth="1.25" strokeOpacity={suitColor === '#334155' ? '0.62' : '0.78'} fill="none" strokeLinecap="round">
                    {/* Radial web spokes from center nose bridge (50, 49) */}
                    <line x1="50" y1="49" x2="50" y2="26" />
                    <line x1="50" y1="49" x2="36" y2="27.5" />
                    <line x1="50" y1="49" x2="64" y2="27.5" />
                    <line x1="50" y1="49" x2="26" y2="39" />
                    <line x1="50" y1="49" x2="74" y2="39" />
                    <line x1="50" y1="49" x2="26" y2="59" />
                    <line x1="50" y1="49" x2="74" y2="59" />
                    <line x1="50" y1="49" x2="36" y2="71" />
                    <line x1="50" y1="49" x2="64" y2="71" />
                    <line x1="50" y1="49" x2="50" y2="73" />
                    {/* Concave scalloped spider-web rings */}
                    <path d="M50 38 Q45 40 41 37.5 Q37 41 34 40" />
                    <path d="M50 38 Q55 40 59 37.5 Q63 41 66 40" />
                    <path d="M50 31 Q43 34 37.5 31 Q32 35 28.5 34.5" />
                    <path d="M50 31 Q57 34 62.5 31 Q68 35 71.5 34.5" />
                    <path d="M35 55 Q42 53 50 56 Q58 53 65 55" />
                    <path d="M30 62 Q40 58 50 63 Q60 58 70 62" />
                    <path d="M39 68 Q45 66 50 69 Q55 66 61 68" />
                </g>
            );
        case 'panther':
            return (
                <g>
                    {/* Geometric Vibranium weave, cheek armor whisker filigree & glowing kinetic brow seams */}
                    <path
                        d="M27 38 L41 42 L46 47 M73 38 L59 42 L54 47 M30 58 L41 55 L50 64 L59 55 L70 58 M31 62 L40 59.5 M69 62 L60 59.5"
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="1.6"
                        strokeOpacity="0.82"
                        strokeLinecap="round"
                    />
                    <path d="M45 36 L50 42 L55 36 M48.5 47 L50 54 L51.5 47" fill="none" stroke="#E2E8F0" strokeWidth="1.4" strokeOpacity="0.85" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M35 66 Q50 72 65 66" fill="none" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
                    <path d="M32 33 Q50 26.5 68 33" fill="none" stroke={`url(#${uid}-purpleGlow)`} strokeWidth="2.8" strokeLinecap="round" />
                </g>
            );
        default:
            return null;
    }
};

const renderHat = (hat: AvatarHat, uid: string, suitColor: string) => {
    const tint = (canonicalHex: string, canonicalFill: string) => tintFill(suitColor, canonicalHex, canonicalFill);

    switch (hat) {
        case 'ironhelm': {
            const domeFill = tint('#EF4444', `url(#${uid}-imRed)`);
            const faceFill = suitColor === '#334155' ? `url(#${uid}-uruSteel)` : `url(#${uid}-imGold)`;
            const bevelStroke = suitColor === '#334155' ? '#475569' : '#92400E';
            const bevelShade = suitColor === '#334155' ? '#1E293B' : '#B45309';
            return (
                <g stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                    {/* Compact armored ear-caps anchored directly over canonical ear bounds */}
                    <polygon points="20.5,45 25,42 25,57.5 20.5,55" fill={domeFill} />
                    <polygon points="79.5,45 75,42 75,57.5 79.5,55" fill={domeFill} />
                    <line x1="22.6" y1="45.5" x2="22.6" y2="53.5" stroke="#E2E8F0" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="77.4" y1="45.5" x2="77.4" y2="53.5" stroke="#E2E8F0" strokeWidth="1.4" strokeLinecap="round" />

                    {/* Sculpted Mark-85 faceplate proportioned cleanly inside canonical 50x47 chibi head */}
                    <g clipPath={`url(#${uid}-headClip)`}>
                        <path d="M27.5 34.5 L33 32.5 M72.5 34.5 L67 32.5 M50 26 V30.5" fill="none" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
                        <path
                            fill={faceFill}
                            strokeWidth="2.1"
                            d="M32.5 32 Q39 28.5 46.2 30.6 L47.8 35.8 H52.2 L53.8 30.6 Q61 28.5 67.5 32 L71 44.5 L66 54.5 L60.2 58 L58.2 69.5 L53 71.8 H47 L41.8 69.5 L39.8 58 L34 54.5 L29 44.5 Z"
                        />
                        {/* Faceted under-cheek bevel depth & vertical nose highlight */}
                        <polygon points="30,45 39.8,58 34.6,54.2" fill={bevelShade} fillOpacity="0.26" stroke="none" />
                        <polygon points="70,45 60.2,58 65.4,54.2" fill={bevelShade} fillOpacity="0.26" stroke="none" />
                        <path d="M48.4 42 H51.6 L51 55.5 H49 Z" fill="#FFFFFF" fillOpacity="0.46" stroke="none" />

                        {/* Recessed dark eye sockets aligned cleanly to canonical eyes (y=49.5) */}
                        <polygon points="33.5,45.2 46,48 44.8,52.4 35,50.4" fill="#0F172A" stroke="#111827" strokeWidth="1.7" />
                        <polygon points="66.5,45.2 54,48 55.2,52.4 65,50.4" fill="#0F172A" stroke="#111827" strokeWidth="1.7" />

                        {/* Brow seams, clean jaw mouth vent & chin detail */}
                        <path d="M33 43.4 L46.2 46.4 M67 43.4 L53.8 46.4" fill="none" stroke={bevelStroke} strokeWidth="1.5" strokeLinecap="round" />
                        <line x1="44" y1="63.5" x2="56" y2="63.5" stroke="#111827" strokeWidth="2.3" strokeLinecap="round" />
                        <line x1="46.5" y1="67.8" x2="53.5" y2="67.8" stroke={bevelStroke} strokeWidth="1.35" strokeLinecap="round" />
                    </g>
                    {/* Re-stroke canonical chibi head outline cleanly so jaw seams tuck seamlessly */}
                    <rect
                        x={25}
                        y={26}
                        width={50}
                        height={47}
                        rx={22}
                        fill="none"
                        stroke="#111827"
                        strokeWidth="4"
                    />
                </g>
            );
        }
        case 'thorwing':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Flowing golden Asgardian hair locks tucked cleanly along jawline */}
                    <path d="M25 39 Q18.5 51 23 61 L27.5 59 Q25 50 28 40 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M75 39 Q81.5 51 77 61 L72.5 59 Q75 50 72 40 Z" fill={`url(#${uid}-imGold)`} />
                    {/* Brushed steel Asgardian dome with beveled brow trim */}
                    <path d="M23.5 41 C24.5 16, 75.5 16, 76.5 41 Q50 35 23.5 41 Z" fill={`url(#${uid}-uruSteel)`} />
                    <path d="M25 37 Q50 31.5 75 37" fill="none" stroke="#64748B" strokeWidth="1.4" />
                    {/* Sculpted Nordic nose-crest & winged brow band */}
                    <path d="M46.5 19.5 L53.5 19.5 L52.5 38 L47.5 38 Z" fill="#F1F5F9" strokeWidth="2.1" />
                    <path d="M23.5 38 Q50 32.5 76.5 38" fill="none" stroke="#E2E8F0" strokeWidth="2.4" />
                    {/* Layered feathered Asgardian silver wings with crisp quill detail */}
                    <path d="M24 37 L6 13 L18 21 L9 24 L20 29 L11 33 L25 40 Z" fill="#F8FAFC" />
                    <path d="M76 37 L94 13 L82 21 L91 24 L80 29 L89 33 L75 40 Z" fill="#F8FAFC" />
                    <path d="M12 20 L21 31 M88 20 L79 31 M14 27 L22 34 M86 27 L78 34" fill="none" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
                    <path d="M32 25 Q39 21.5 44 22.5" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeOpacity="0.7" strokeLinecap="round" />
                </g>
            );
        case 'caphelm':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Sculpted tactical helmet with contoured brow peak & temple cheek guards */}
                    <path
                        d="M23.5 56 C22.5 16, 77.5 16, 76.5 56 L71 54 L67 42 Q58 37 50 40 Q42 37 33 42 L29 54 Z"
                        fill={tint('#2563EB', `url(#${uid}-capBlue)`)}
                    />
                    <path d="M29.5 41 L32.5 52 M70.5 41 L67.5 52" fill="none" stroke="#1E3A8A" strokeWidth="1.5" strokeLinecap="round" />
                    {/* Sleek slate-navy chin strap with center buckle */}
                    <path d="M27.5 56 Q33 70.5 44.5 72" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M72.5 56 Q67 70.5 55.5 72" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
                    <rect x="46.5" y="70.2" width="7" height="3.2" rx="1" fill="#475569" strokeWidth="1.2" />
                    {/* Compact feathered silver-white relief wings hugging helmet temples */}
                    <path d="M23.5 34 Q17 28 15 25 Q18 31 23 35 Q16 32 16 36 Q19 39 23.5 41 Z" fill="#F8FAFC" strokeWidth="1.9" />
                    <path d="M76.5 34 Q83 28 85 25 Q82 31 77 35 Q84 32 84 36 Q81 39 76.5 41 Z" fill="#F8FAFC" strokeWidth="1.9" />
                    {/* Crisp centered solid white 'A' emblem & subtle helmet gloss */}
                    <polygon points="50,23.5 55.5,35.5 52.6,35.5 51.4,32.5 48.6,32.5 47.4,35.5 44.5,35.5" fill="#FFFFFF" stroke="#111827" strokeWidth="1.1" />
                    <polygon points="50,27 49,30.2 51,30.2" fill="#1D4ED8" stroke="none" />
                    <path d="M33 26 Q39 22.5 44 23.5" fill="none" stroke="#93C5FD" strokeWidth="1.8" strokeOpacity="0.6" strokeLinecap="round" />
                </g>
            );
        case 'spideymask':
            return (
                <path
                    d="M34 30 Q46 25 60 28"
                    fill="none"
                    stroke={suitColor === '#EF4444' ? '#FCA5A5' : '#FFFFFF'}
                    strokeWidth="2.2"
                    strokeOpacity={suitColor === '#EF4444' ? '0.55' : '0.45'}
                    strokeLinecap="round"
                />
            );
        case 'hulkhair':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    <path
                        d="M23.5 40 L23 26 L33 27 L38 19 L49 23 L57 18 L66 25 L75 24 L76.5 40 Q62 33 50 37 Q38 33 23.5 40 Z"
                        fill="#1F2937"
                    />
                    <path d="M35 27 L41 29 M55 24 L61 28" fill="none" stroke="#4B5563" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M36.5 42.5 L46 44.5 M63.5 42.5 L54 44.5" fill="none" stroke="#14532D" strokeWidth="2.6" strokeLinecap="round" />
                </g>
            );
        case 'lokihorns':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Flowing Asgardian raven hair tucked cleanly above collar line */}
                    <path d="M23.5 43 Q19 52 24 61 L27 57 L27 41 Z" fill="#0F172A" />
                    <path d="M76.5 43 Q81 52 76 61 L73 57 L73 41 Z" fill="#0F172A" />
                    <path d="M25 40 Q38 33 50 38 Q62 33 75 40 L74 33 Q50 26 26 33 Z" fill="#0F172A" />
                    {/* Sculpted bronze-gold Asgardian helmet crown, emerald gem & towering beveled horns */}
                    <path d="M25 36 Q50 27.5 75 36 L75 41 Q58 34.5 50 41.5 Q42 34.5 25 41 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M35 33 C24 22, 18 4, 33 3 C26 13, 34 25, 42 32 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M65 33 C76 22, 82 4, 67 3 C74 13, 66 25, 58 32 Z" fill={`url(#${uid}-imGold)`} />
                    <polygon points="50,33.5 52.3,36.8 50,39.5 47.7,36.8" fill="#10B981" stroke="#111827" strokeWidth="1.1" />
                    <path d="M30 8 Q27 19 36 28 M70 8 Q73 19 64 28" fill="none" stroke="#FEF9C3" strokeWidth="1.6" strokeOpacity="0.7" strokeLinecap="round" />
                </g>
            );
        case 'wolvie':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Canary-yellow cowl with brow panel seams & beveled sweeping black wing-fins */}
                    <path d="M24 44 C24 18, 76 18, 76 44 L71 43 L62 39 L50 43 L38 39 L29 43 Z" fill={tint('#FCD34D', `url(#${uid}-imGold)`)} />
                    <path d="M35 28 L39 39 M65 28 L61 39 M45 40 L50 42.5 L55 40" fill="none" stroke="#B45309" strokeWidth="1.25" strokeOpacity="0.72" strokeLinecap="round" />
                    <path d="M26 42 Q12 31 8 11 Q21 21 35 36 L38 45 L30 56 L24 44 Z" fill="#111827" />
                    <path d="M74 42 Q88 31 92 11 Q79 21 65 36 L62 45 L70 56 L76 44 Z" fill="#111827" />
                    <path d="M13 17 Q22 25 32 37 M87 17 Q78 25 68 37" fill="none" stroke="#475569" strokeWidth="1.4" strokeOpacity="0.85" strokeLinecap="round" />
                    <path d="M34 25 Q45 21 56 23" fill="none" stroke="#FEF9C3" strokeWidth="1.8" strokeOpacity="0.7" strokeLinecap="round" />
                </g>
            );
        case 'opticcowl':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* 90s X-Men cowl framing jaw/temples with textured windswept chestnut hair */}
                    <path d="M23 58 C22.5 28, 77.5 28, 77 58 L71 57 L68 43 Q50 38 32 43 L29 57 Z" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} />
                    <path d="M30 56 Q33 49 32 43 M70 56 Q67 49 68 43" fill="none" stroke="#60A5FA" strokeWidth="1.35" strokeOpacity="0.65" strokeLinecap="round" />
                    <path d="M29 36 C27 19, 43 15, 53 20 C62 17, 72 22, 71 36 Q50 31 29 36 Z" fill="#78350F" />
                    <path d="M35 28 Q43 24 49 28 M55 24 Q63 26 68 30" fill="none" stroke="#451A03" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M37 24 Q47 20 58 24" fill="none" stroke="#D97706" strokeWidth="1.9" strokeLinecap="round" />
                </g>
            );
        case 'magneto':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Shimmering magnetic arcs confined to head zone + sculpted crimson/violet helmet */}
                    <path d="M17 31.5 Q13.5 40.5 17.5 49.5 M83 31.5 Q86.5 40.5 82.5 49.5" fill="none" stroke="#C084FC" strokeWidth="1.6" strokeOpacity="0.88" strokeLinecap="round" />
                    <path d="M24 52 Q19.5 58.5 24.5 64 L28.5 60 Z" fill="#E2E8F0" />
                    <path d="M76 52 Q80.5 58.5 75.5 64 L71.5 60 Z" fill="#E2E8F0" />
                    <path
                        d="M22.5 59 C21.5 16, 78.5 16, 77.5 59 L70 58 L65 44 L54 39 L50 47 L46 39 L35 44 L30 58 Z"
                        fill={tint('#EF4444', `url(#${uid}-imRed)`)}
                    />
                    <path d="M29 57 L35 44 L45 41 M71 57 L65 44 L55 41" fill="none" stroke="#7F1D1D" strokeWidth="1.4" strokeOpacity="0.7" strokeLinecap="round" />
                    <path d="M25.5 39.5 L44 33 L50 40.5 L56 33 L74.5 39.5" fill="none" stroke="#9333EA" strokeWidth="3.8" strokeLinecap="round" />
                    <path d="M27.5 38.8 L44 33.2 L50 39.5 L56 33.2 L72.5 38.8" fill="none" stroke="#D8B4FE" strokeWidth="1.2" strokeOpacity="0.78" strokeLinecap="round" />
                    <circle cx="23.5" cy="49" r="3.8" fill="#7E22CE" />
                    <circle cx="76.5" cy="49" r="3.8" fill="#7E22CE" />
                    <circle cx="22.4" cy="47.8" r="1.1" fill="#E9D5FF" stroke="none" />
                    <circle cx="75.4" cy="47.8" r="1.1" fill="#E9D5FF" stroke="none" />
                    <path d="M35 26 Q45 23 56 25" fill="none" stroke="#FCA5A5" strokeWidth="1.8" strokeOpacity="0.55" strokeLinecap="round" />
                </g>
            );
        case 'panther':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    <polygon points="27,34 27.5,12 42,27" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                    <polygon points="73,34 72.5,12 58,27" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                    <polygon points="30,30 30,19 37,27" fill="#334155" stroke="none" />
                    <polygon points="70,30 70,19 63,27" fill="#334155" stroke="none" />
                    <path d="M28 31 Q50 25 72 31" fill="none" stroke="#C084FC" strokeWidth="2.2" strokeOpacity="0.85" />
                </g>
            );
        case 'stormcrown':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Doctor Strange swept dark hair with bold brushed-silver temple wings */}
                    <path d="M23 42 C22.5 17, 77.5 17, 77 42 Q63 30 50 34 Q37 30 23 42 Z" fill="#1E293B" />
                    <path d="M23 42 C23 30, 31 26, 37 33 L31 41 Z" fill="#F1F5F9" strokeWidth="1.8" />
                    <path d="M77 42 C77 30, 69 26, 63 33 L69 41 Z" fill="#F1F5F9" strokeWidth="1.8" />
                    <path d="M36 25 Q48 21 60 25" fill="none" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
                </g>
            );
        case 'batcowl':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Razor-faceted bat ears + scowling tactical carbon cowl */}
                    <polygon points="26.5,35 25.5,5 39,26" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                    <polygon points="73.5,35 74.5,5 61,26" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                    <path d="M28 32 L27 10 M72 32 L73 10" fill="none" stroke="#64748B" strokeWidth="1.25" strokeOpacity="0.65" strokeLinecap="round" />
                    <path
                        d="M23.5 59 C22.5 16, 77.5 16, 76.5 59 L69 57 L66 44 L53 48 L50 56 L47 48 L34 44 L31 57 Z"
                        fill={tint('#334155', `url(#${uid}-batDark)`)}
                    />
                    <path d="M33 43 L47 48 M67 43 L53 48 M34 55 L37 45 M66 55 L63 45" fill="none" stroke="#020617" strokeWidth="2" strokeLinecap="round" />
                    <path d="M35 26 Q50 22 65 26 M38 33 Q50 30 62 33" fill="none" stroke="#64748B" strokeWidth="1.7" strokeOpacity="0.68" strokeLinecap="round" />
                </g>
            );
        case 'supercurl':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Volumetric heroic parted black hair & iconic bold Kryptonian S-curl */}
                    <path d="M23 42 C21 14, 79 14, 77 42 Q64 28 52 32 L57 25 Q42 27 23 42 Z" fill="#0F172A" />
                    <path d="M48 30 C56.5 34.5, 50 43.5, 41.5 39.5" fill="none" stroke="#0F172A" strokeWidth="3.9" strokeLinecap="round" />
                    <path d="M48.5 31.5 Q52.5 35.5 47 38.5" fill="none" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
                    <path d="M34 25 Q43 22.5 52 24.5" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeOpacity="0.5" strokeLinecap="round" />
                    <path d="M58 24.5 Q65 26 70 31" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
                </g>
            );
        case 'herohair':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Windswept textured archer hair + subtle comic pointed brow headband + violet comms earpiece */}
                    <path d="M23 41 C22 17, 78 17, 77 41 L70 33 L60 36 L55 29 L45 36 L36 31 Z" fill="#78350F" />
                    <path d="M24 39 L37 34 L50 37.5 L63 34 L76 39" fill="none" stroke="#6D28D9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    <rect x="74" y="45" width="4.5" height="7.5" rx="1.6" fill="#7C3AED" strokeWidth="1.6" />
                    <circle cx="76.2" cy="48.5" r="1.1" fill="#38BDF8" stroke="none" />
                    <path d="M35 25 Q48 21 61 25" fill="none" stroke="#B45309" strokeWidth="1.9" strokeLinecap="round" />
                </g>
            );
        default:
            return null;
    }
};

const renderEyes = (eyes: AvatarEyes) => {
    switch (eyes) {
        case 'shades':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <rect x="30" y="44" width="17" height="11" rx="3" fill="#111827" />
                    <rect x="53" y="44" width="17" height="11" rx="3" fill="#111827" />
                    <line x1="47" y1="48" x2="53" y2="48" />
                    <line x1="33" y1="47" x2="38" y2="52" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="56" y1="47" x2="61" y2="52" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                </g>
            );
        case 'wink':
            return (
                <g>
                    <circle cx="39" cy="50" r="4.2" fill="#111827" />
                    <circle cx="40.4" cy="48.6" r="1.4" fill="#FFFFFF" />
                    <path d="M55 50 Q61 45 67 50" fill="none" stroke="#111827" strokeWidth="3.2" strokeLinecap="round" />
                </g>
            );
        case 'visor':
            return (
                <g stroke="#111827" strokeWidth="2.8">
                    <rect x="29" y="44" width="42" height="12" rx="5.5" fill="#06B6D4" />
                    <line x1="35" y1="49" x2="65" y2="49" stroke="#ECFEFF" strokeWidth="2.2" strokeLinecap="round" />
                </g>
            );
        case 'sus':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinecap="round">
                    <line x1="33" y1="46" x2="44" y2="48" />
                    <circle cx="39" cy="51.5" r="2.8" fill="#111827" stroke="none" />
                    <line x1="56" y1="48" x2="67" y2="46" />
                    <circle cx="61" cy="51.5" r="2.8" fill="#111827" stroke="none" />
                </g>
            );
        case 'ironlights':
            return (
                <g strokeLinejoin="round">
                    <polygon points="34.4,46 45.2,48.4 44.2,51.4 35.5,49.7" fill="#0EA5E9" stroke="#38BDF8" strokeWidth="1.3" />
                    <polygon points="65.6,46 54.8,48.4 55.8,51.4 64.5,49.7" fill="#0EA5E9" stroke="#38BDF8" strokeWidth="1.3" />
                    <polygon points="35.7,47 43.9,48.9 43.3,50.5 36.3,49.2" fill="#FFFFFF" stroke="none" />
                    <polygon points="64.3,47 56.1,48.9 56.7,50.5 63.7,49.2" fill="#FFFFFF" stroke="none" />
                </g>
            );
        case 'spidey':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M28 42 Q39 42 47 51.5 Q37.5 57.5 29.5 50.5 Z" fill="#FFFFFF" />
                    <path d="M72 42 Q61 42 53 51.5 Q62.5 57.5 70.5 50.5 Z" fill="#FFFFFF" />
                </g>
            );
        case 'rubyvisor':
            return (
                <g stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                    {/* Gold/quartz wrap-around ruby optic visor fitted cleanly to brow/temple width */}
                    <rect x="26" y="42.5" width="48" height="14" rx="5.5" fill="#EF4444" fillOpacity="0.28" stroke="none" />
                    <circle cx="27.5" cy="49.5" r="3" fill="#FACC15" />
                    <circle cx="72.5" cy="49.5" r="3" fill="#FACC15" />
                    <circle cx="27.5" cy="49.5" r="1.1" fill="#FEF08A" stroke="none" />
                    <circle cx="72.5" cy="49.5" r="1.1" fill="#FEF08A" stroke="none" />
                    <rect x="27.5" y="43.5" width="45" height="12" rx="4" fill="#FACC15" />
                    <line x1="30.5" y1="44.8" x2="69.5" y2="44.8" stroke="#FEF9C3" strokeWidth="1.3" strokeLinecap="round" />
                    <rect x="29.8" y="45.8" width="40.4" height="7.5" rx="2.5" fill="#B91C1C" strokeWidth="1.6" />
                    <rect x="30.8" y="47.2" width="38.4" height="4.4" rx="1.5" fill="#EF4444" stroke="none" />
                    <line x1="32.5" y1="49.1" x2="67.5" y2="49.1" stroke="#FFFFFF" strokeOpacity="0.92" strokeWidth="1.9" strokeLinecap="round" />
                </g>
            );
        case 'thunder':
            return (
                <g stroke="#0284C7" strokeWidth="1.8" strokeLinejoin="round">
                    <circle cx="39" cy="50" r="4.6" fill="#38BDF8" />
                    <circle cx="61" cy="50" r="4.6" fill="#38BDF8" />
                    <circle cx="39" cy="50" r="2.2" fill="#F0F9FF" stroke="none" />
                    <circle cx="61" cy="50" r="2.2" fill="#F0F9FF" stroke="none" />
                </g>
            );
        case 'eyepatch':
            return (
                <g>
                    <line x1="27" y1="43" x2="47" y2="56" stroke="#111827" strokeWidth="2.6" />
                    <ellipse cx="39" cy="49.5" rx="7" ry="5.5" fill="#111827" stroke="#111827" strokeWidth="2" />
                    <circle cx="61" cy="50" r="4.2" fill="#111827" />
                    <circle cx="62.4" cy="48.6" r="1.4" fill="#FFFFFF" />
                </g>
            );
        case 'mysticglow':
            return (
                <g stroke="#B45309" strokeWidth="1.8" strokeLinejoin="round">
                    <ellipse cx="39" cy="50" rx="5.2" ry="3.8" fill="#FACC15" />
                    <ellipse cx="61" cy="50" rx="5.2" ry="3.8" fill="#FACC15" />
                    <circle cx="39" cy="50" r="1.8" fill="#FEF9C3" stroke="none" />
                    <circle cx="61" cy="50" r="1.8" fill="#FEF9C3" stroke="none" />
                </g>
            );
        case 'heatvision':
            return (
                <g stroke="#991B1B" strokeWidth="1.6" strokeLinejoin="round">
                    <ellipse cx="39" cy="50.5" rx="6.2" ry="4.4" fill="#EF4444" fillOpacity="0.36" stroke="none" />
                    <ellipse cx="61" cy="50.5" rx="6.2" ry="4.4" fill="#EF4444" fillOpacity="0.36" stroke="none" />
                    <path d="M33 44.5 L44.5 46.5 M67 44.5 L55.5 46.5" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                    <ellipse cx="39" cy="50.5" rx="4.5" ry="3.5" fill="#EF4444" />
                    <ellipse cx="61" cy="50.5" rx="4.5" ry="3.5" fill="#EF4444" />
                    <circle cx="39" cy="50.5" r="1.9" fill="#FFFFFF" stroke="none" />
                    <circle cx="61" cy="50.5" r="1.9" fill="#FFFFFF" stroke="none" />
                    <line x1="35.5" y1="50.5" x2="42.5" y2="50.5" stroke="#FEF08A" strokeWidth="1.15" strokeLinecap="round" />
                    <line x1="57.5" y1="50.5" x2="64.5" y2="50.5" stroke="#FEF08A" strokeWidth="1.15" strokeLinecap="round" />
                </g>
            );
        default:
            return (
                <g>
                    <circle cx="39" cy="50" r="4.2" fill="#111827" />
                    <circle cx="61" cy="50" r="4.2" fill="#111827" />
                    <circle cx="40.4" cy="48.6" r="1.4" fill="#FFFFFF" />
                    <circle cx="62.4" cy="48.6" r="1.4" fill="#FFFFFF" />
                </g>
            );
    }
};

const renderGear = (gear: AvatarGear, uid: string, suitColor: string) => {
    const tint = (canonicalHex: string, canonicalFill: string) => tintFill(suitColor, canonicalHex, canonicalFill);
    const torsoClip = `url(#${uid}-torsoClip)`;
    const wrapTorso = (details: React.ReactNode) => (
        <g clipPath={torsoClip}>
            <g transform={TORSO_DETAIL_ALIGN}>{details}</g>
        </g>
    );
    const torsoOutline = (
        <path
            d={AVATAR_SPEC.torso.path}
            fill="none"
            stroke="#111827"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    );

    switch (gear) {
        case 'mjolnir':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#334155', `url(#${uid}-batDark)`)} stroke="none" />
                            <path d="M16 99 L18 73 H28.5 L24 99 Z" fill={`url(#${uid}-imRed)`} />
                            <path d="M84 99 L82 73 H71.5 L76 99 Z" fill={`url(#${uid}-imRed)`} />
                            <path d="M32 77 L50 88 L68 77 M36 86 L50 96 L64 86" fill="none" stroke="#64748B" strokeWidth="1.7" strokeLinecap="round" />
                            <circle cx="31.5" cy="79.5" r="4.1" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.8" />
                            <circle cx="68.5" cy="79.5" r="4.1" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.8" />
                            <circle cx="39" cy="88" r="3.4" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.6" />
                            <circle cx="61" cy="88" r="3.4" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.6" />
                            <circle cx="42" cy="96" r="2.9" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                            <circle cx="58" cy="96" r="2.9" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                            <circle cx="31.5" cy="79.5" r="1.2" fill="#E2E8F0" stroke="none" />
                            <circle cx="68.5" cy="79.5" r="1.2" fill="#E2E8F0" stroke="none" />
                        </g>
                    )}
                    {torsoOutline}
                    <g transform="translate(86, 70) scale(0.76) rotate(-8)" stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                        <path d="M0 32 Q-5 39 1 39 Q6 39 2 32" fill="none" stroke="#78350F" strokeWidth="2.3" />
                        <rect x="-3" y="13" width="6.5" height="20" rx="2" fill="#78350F" />
                        <line x1="-3" y1="19" x2="3.5" y2="19" stroke="#451A03" strokeWidth="1.8" />
                        <line x1="-3" y1="25" x2="3.5" y2="25" stroke="#451A03" strokeWidth="1.8" />
                        <rect x="-4" y="31" width="8.5" height="3.5" rx="1.5" fill="#94A3B8" strokeWidth="1.8" />
                        <polygon points="-13,-3 13,-3 16,1 16,12 13,16 -13,16 -16,12 -16,1" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="-11,-1 11,-1 13,2 -13,2" fill="#F1F5F9" stroke="none" opacity="0.88" />
                        <path d="M-5 8 L5 8 M0 3.5 L0 12.5 M-3.5 5.5 L3.5 10.5 M3.5 5.5 L-3.5 10.5" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
                        <path d="M9 -5 L13.5 -10 L10.5 -5 L14.5 -7.5 M-8 -5 L-11.5 -10 L-6 -6.5 L-8.5 -11" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M9.5 -5 L13.5 -10 M-8 -5 L-11 -9.5" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
                    </g>
                </g>
            );
        case 'vibshield':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} stroke="none" />
                            {/* Classic sculpted comic scale mail + navy/red tactical shoulder piping */}
                            <path d="M18 78 Q26 73 34 75 M82 78 Q74 73 66 75" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
                            <path d="M35 81 L40 84 L45 81 M55 81 L60 84 L65 81 M37 86 L42 89 L47 86 M53 86 L58 89 L63 86" fill="none" stroke="#111827" strokeOpacity="0.34" strokeWidth="1.5" strokeLinecap="round" />
                            <path d="M35 90.5 H65 V99 H35 Z" fill="#FFFFFF" strokeWidth="1.6" />
                            <rect x="40" y="90.5" width="5" height="8.5" fill="#DC2626" stroke="none" />
                            <rect x="55" y="90.5" width="5" height="8.5" fill="#DC2626" stroke="none" />
                            <rect x="47.5" y="90.5" width="5" height="8.5" fill="#DC2626" stroke="none" />
                            <path d="M35 90.5 H65 V99 H35 Z" fill="none" stroke="#111827" strokeWidth="1.8" />
                            <rect x="33" y="94.5" width="34" height="3.2" fill="#78350F" strokeWidth="1.3" />
                            <rect x="47" y="94" width="6" height="4.2" rx="0.8" fill="#E2E8F0" strokeWidth="1.1" />
                            <line x1="33" y1="74" x2="36" y2="95" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
                            <line x1="67" y1="74" x2="64" y2="95" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
                            <rect x="31" y="77.5" width="4.2" height="2.4" fill={`url(#${uid}-imGold)`} strokeWidth="0.9" />
                            <rect x="64.8" y="77.5" width="4.2" height="2.4" fill={`url(#${uid}-imGold)`} strokeWidth="0.9" />
                            <polygon points="50,77.5 51.8,81.5 56,81.9 52.8,84.5 53.7,88.5 50,86.3 46.3,88.5 47.2,84.5 44,81.9 48.2,81.5" fill="#FFFFFF" stroke="#111827" strokeWidth="1.4" />
                        </g>
                    )}
                    {torsoOutline}
                    <g transform="translate(84, 79) scale(0.84)" stroke="#111827" strokeWidth="2.4">
                        <circle cx="0" cy="0" r="17" fill="#DC2626" />
                        <circle cx="0" cy="0" r="12.5" fill="#F8FAFC" strokeWidth="1.4" />
                        <circle cx="0" cy="0" r="8.5" fill="#DC2626" strokeWidth="1.4" />
                        <circle cx="0" cy="0" r="5" fill="#1D4ED8" strokeWidth="1.4" />
                        <polygon points="0,-3.8 1.1,-1.2 3.8,-1.2 1.6,0.5 2.4,3.2 0,1.6 -2.4,3.2 -1.6,0.5 -3.8,-1.2 -1.1,-1.2" fill="#FFFFFF" stroke="none" />
                        <path d="M-11 -9 Q0 -15 11 -9 M-8 10 Q0 14 9 9" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.48" strokeLinecap="round" />
                    </g>
                </g>
            );
        case 'arcreactor': {
            const chestFill = tint('#EF4444', `url(#${uid}-imRed)`);
            const accentPlate = suitColor === '#334155' ? `url(#${uid}-uruSteel)` : `url(#${uid}-imGold)`;
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={chestFill} stroke="none" />
                            <path d="M17 83 Q23 74 33 76 L29 85 L17 87 Z" fill={accentPlate} strokeWidth="1.7" />
                            <path d="M83 83 Q77 74 67 76 L71 85 L83 87 Z" fill={accentPlate} strokeWidth="1.7" />
                            <polygon points="34,77.5 42,81 40,84.8 32,81.5" fill={accentPlate} strokeWidth="1.6" />
                            <polygon points="66,77.5 58,81 60,84.8 68,81.5" fill={accentPlate} strokeWidth="1.6" />
                            <path d="M29 87 L39.5 91 L41.5 98 M71 87 L60.5 91 L58.5 98" fill="none" stroke="#111827" strokeOpacity="0.42" strokeWidth="1.8" strokeLinecap="round" />
                            <circle cx="50" cy="87.5" r="11" fill="#38BDF8" fillOpacity="0.24" stroke="none" />
                            <circle cx="50" cy="87.5" r="8.8" fill="#1E293B" />
                            <path d="M50 79.2 V81.6 M50 93.4 V95.8 M41.6 87.5 H44 M56 87.5 H58.4" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
                            <circle cx="50" cy="87.5" r="6.3" fill={`url(#${uid}-arcGlow)`} stroke="#38BDF8" strokeWidth="1.4" />
                            <polygon points="45.5,85 54.5,85 50,92" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1" />
                        </g>
                    )}
                    {torsoOutline}
                </g>
            );
        }
        case 'claws':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#FCD34D', `url(#${uid}-imGold)`)} stroke="none" />
                            <path d="M16 99 L18 73 H29 L26 99 Z" fill={`url(#${uid}-capBlue)`} />
                            <path d="M84 99 L82 73 H71 L74 99 Z" fill={`url(#${uid}-capBlue)`} />
                            <path d="M27.5 74 L25 97 M72.5 74 L75 97" fill="none" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.65" strokeLinecap="round" />
                            <path d="M36 74 L50 78 L64 74" fill="none" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" />
                            <polygon points="28,78.5 40.5,81.5 27.5,83" fill="#111827" stroke="none" />
                            <polygon points="72,78.5 59.5,81.5 72.5,83" fill="#111827" stroke="none" />
                            <polygon points="27,85 38.5,87.8 26.5,89.8" fill="#111827" stroke="none" />
                            <polygon points="73,85 61.5,87.8 73.5,89.8" fill="#111827" stroke="none" />
                            <rect x="35" y="94.5" width="30" height="4.5" fill="#DC2626" strokeWidth="1.6" />
                            <circle cx="50" cy="96.6" r="3.4" fill="#FACC15" stroke="#111827" strokeWidth="1.4" />
                            <path d="M48.2 94.8 L51.8 98.4 M51.8 94.8 L48.2 98.4" stroke="#111827" strokeWidth="1.35" strokeLinecap="round" />
                        </g>
                    )}
                    {torsoOutline}
                    <g transform="translate(0, 4)" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M89.5 56 Q93.5 60 94.5 65 M87 60.5 Q90.5 64 91.5 68" fill="none" stroke="#E2E8F0" strokeWidth="1.35" strokeOpacity="0.82" />
                        <polygon points="75,69 92.5,57.5 81,72" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="78,74 95,63.5 83,77" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="80,79 95,71 84,82" fill={`url(#${uid}-uruSteel)`} />
                        <line x1="79" y1="66.5" x2="90.5" y2="59.5" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.85" />
                        <line x1="82" y1="71.5" x2="93.2" y2="64.5" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.85" />
                        <line x1="84" y1="76.5" x2="93.2" y2="71.8" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.85" />
                        <rect x="73" y="69" width="10.5" height="13.5" rx="3.8" fill="#1D4ED8" strokeWidth="2.2" />
                        <rect x="74.2" y="69.8" width="2.2" height="3" rx="0.8" fill="#CBD5E1" stroke="#0F172A" strokeWidth="0.9" />
                        <rect x="77.2" y="70.2" width="2.2" height="3" rx="0.8" fill="#CBD5E1" stroke="#0F172A" strokeWidth="0.9" />
                        <rect x="80.2" y="71" width="2.2" height="3" rx="0.8" fill="#CBD5E1" stroke="#0F172A" strokeWidth="0.9" />
                    </g>
                </g>
            );
        case 'vibranium':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#334155', `url(#${uid}-batDark)`)} stroke="none" />
                            <path d="M30 76 Q50 85 70 76" fill="none" stroke="#C084FC" strokeWidth="2.4" strokeOpacity="0.95" />
                            <path d="M31 87 L43 92 L50 88.5 L57 92 L69 87 M36 93 L50 97 L64 93" fill="none" stroke="#A855F7" strokeWidth="1.6" strokeOpacity="0.88" strokeLinecap="round" />
                            <polygon points="34,75 37.5,83.5 41,76.5" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                            <polygon points="41.5,77.5 44.5,86 47.5,78.5" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                            <polygon points="48,79 50,88 52,79" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                            <polygon points="52.5,78.5 55.5,86 58.5,77.5" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                            <polygon points="59,76.5 62.5,83.5 66,75" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                        </g>
                    )}
                    {torsoOutline}
                    <g transform="translate(0, 4)" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="75,69 92.5,57.5 81,72" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="78,74 95,63.5 83,77" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="80,79 95,71 84,82" fill={`url(#${uid}-uruSteel)`} />
                        <line x1="79" y1="66" x2="91" y2="59" stroke="#E9D5FF" strokeWidth="1.5" strokeOpacity="0.95" />
                        <line x1="82" y1="71" x2="93.5" y2="64.5" stroke="#C084FC" strokeWidth="1.4" strokeOpacity="0.95" />
                        <line x1="84" y1="76.5" x2="93.5" y2="71.8" stroke="#C084FC" strokeWidth="1.4" strokeOpacity="0.95" />
                        <rect x="73" y="69" width="10.5" height="13" rx="3.8" fill={tint('#334155', '#1E293B')} strokeWidth="2.1" />
                        <path d="M74.5 72.5 H82 M74.5 76 H82" fill="none" stroke="#C084FC" strokeWidth="1.35" strokeOpacity="0.9" />
                    </g>
                </g>
            );
        case 'xstrap':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} stroke="none" />
                            <path d="M35 74 L50 79.5 L65 74" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeLinecap="round" />
                            <path d="M28 79 Q38 82.5 46 80 M72 79 Q62 82.5 54 80" fill="none" stroke="#1E3A8A" strokeWidth="1.6" strokeLinecap="round" />
                            <path d="M24 76 L58 99 H69 L32 74 Z" fill={`url(#${uid}-imGold)`} strokeWidth="1.8" />
                            <line x1="28.5" y1="75.5" x2="63.5" y2="99" stroke="#FEF08A" strokeWidth="1.15" strokeOpacity="0.7" />
                            <rect x="33" y="79" width="5" height="3.5" rx="0.8" transform="rotate(34 35.5 80.7)" fill="#E2E8F0" stroke="#111827" strokeWidth="1.1" />
                            <rect x="28" y="94" width="44" height="5" fill={`url(#${uid}-imGold)`} strokeWidth="1.8" />
                            <path d="M35 94.5 V99 M41 94.5 V99 M59 94.5 V99 M65 94.5 V99" stroke="#B45309" strokeWidth="1.3" />
                            <circle cx="50" cy="87" r="6.6" fill="#DC2626" stroke="#FACC15" strokeWidth="2.1" />
                            <path d="M46.5 83.5 L53.5 90.5 M53.5 83.5 L46.5 90.5" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
                        </g>
                    )}
                    {torsoOutline}
                </g>
            );
        case 'cape': {
            const capePalette =
                suitColor === '#EF4444'
                    ? {
                          chest: '#6B21A8',
                          collarFill: `url(#${uid}-imRed)`,
                          gemFill: '#E9D5FF',
                          trimStroke: '#C084FC',
                          claspFill: '#E2E8F0'
                      }
                    : {
                          chest: suitColor === '#34D399' ? '#047857' : suitColor,
                          collarFill: `url(#${uid}-imGold)`,
                          gemFill: '#FEF08A',
                          trimStroke: '#FACC15',
                          claspFill: `url(#${uid}-imGold)`
                      };
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={capePalette.chest} stroke="none" />
                            <path d="M30 80 Q39 83.5 47 80.5 M70 80 Q61 83.5 53 80.5" fill="none" stroke="#111827" strokeOpacity="0.32" strokeWidth="1.6" strokeLinecap="round" />
                            <path d="M33 88 L50 96 L67 88" fill="none" stroke={capePalette.trimStroke} strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
                            <path d="M35 74 L50 85 L65 74 L59 88 L50 93 L41 88 Z" fill={capePalette.collarFill} strokeWidth="1.7" />
                            <polygon points="50,79 52.5,83 50,86.5 47.5,83" fill={capePalette.gemFill} stroke="#111827" strokeWidth="1" />
                            <path d="M16 99 L18 73 H35 L25 99 Z" fill={`url(#${uid}-imRed)`} />
                            <path d="M84 99 L82 73 H65 L75 99 Z" fill={`url(#${uid}-imRed)`} />
                            <path d="M28 74 L22 98 M72 74 L78 98" fill="none" stroke="#FCA5A5" strokeOpacity="0.48" strokeWidth="1.25" strokeLinecap="round" />
                            <circle cx="30" cy="78" r="3.6" fill={capePalette.claspFill} />
                            <circle cx="70" cy="78" r="3.6" fill={capePalette.claspFill} />
                        </g>
                    )}
                    {torsoOutline}
                </g>
            );
        }
        case 'spideyweb':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={suitColor === '#334155' ? '#1E293B' : `url(#${uid}-capBlue)`} stroke="none" />
                            <polygon points="33,74 50,76 67,74 61,99 39,99" fill={tint('#EF4444', `url(#${uid}-imRed)`)} />
                            <path d="M22 76 L33 78 M78 76 L67 78" fill="none" stroke="#93C5FD" strokeWidth="1.4" strokeOpacity="0.45" strokeLinecap="round" />
                            <path d="M37 82 Q50 79 63 82 M40 91 Q50 88 60 91" fill="none" stroke={suitColor === '#334155' ? '#E2E8F0' : '#111827'} strokeWidth="1.15" strokeOpacity="0.5" />
                            <ellipse cx="50" cy="86.5" rx="3.2" ry="4.5" fill={suitColor === '#334155' ? '#F8FAFC' : '#111827'} stroke="none" />
                            <path d="M43 79.5 L47.5 84.5 M40.5 84.5 L47 86 M41.5 89.5 L47.5 87.5 M44 93.5 L48 89 M57 79.5 L52.5 84.5 M59.5 84.5 L53 86 M58.5 89.5 L52.5 87.5 M56 93.5 L52 89" stroke={suitColor === '#334155' ? '#F8FAFC' : '#111827'} strokeWidth="1.8" strokeLinecap="round" />
                        </g>
                    )}
                    {torsoOutline}
                    <g transform="translate(1, 5)" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M82 69 L94.5 57 M82 69 L96.5 64 M82 69 L95.5 72" fill="none" stroke="#111827" strokeWidth="3.4" />
                        <path d="M82 69 L94.5 57 M82 69 L96.5 64 M82 69 L95.5 72" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                        <path d="M85.5 65 Q89.5 66.5 90 70 M89.5 61 Q93.5 63 94 67.5 M92.5 57.5 Q95.5 60.5 95.5 64" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
                        <path
                            d="M75 76 L75 70 L78 63.5 L80 68.5 L83 68.5 L85 63.5 L87 70 L84 77 Z"
                            fill={tint('#EF4444', `url(#${uid}-imRed)`)}
                            stroke="#111827"
                            strokeWidth="2"
                        />
                        <rect x="75.2" y="75.5" width="8.6" height="3" rx="1" fill="#94A3B8" stroke="#111827" strokeWidth="1.4" />
                    </g>
                </g>
            );
        case 'gauntlet':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={suitColor} stroke="none" />
                            <path d="M21 76 Q28 73 35 75 M79 76 Q72 73 65 75" fill="none" stroke="#4ADE80" strokeOpacity="0.65" strokeWidth="1.8" strokeLinecap="round" />
                            <path d="M32 76 Q41 81 49 77 M68 76 Q59 81 51 77" fill="none" stroke="#111827" strokeOpacity="0.34" strokeWidth="1.8" strokeLinecap="round" />
                            <path d="M35 84 Q43 88.5 50 84 Q57 88.5 65 84" fill="none" stroke="#111827" strokeOpacity="0.44" strokeWidth="2.2" strokeLinecap="round" />
                            <polygon points="24,99 30,93 38,99 45,94 55,94 62,99 70,93 76,99" fill="#7E22CE" strokeWidth="1.8" />
                        </g>
                    )}
                    {torsoOutline}
                    <g transform="translate(74.5, 67) scale(0.88)" stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                        <path d="M21 3 L26 -1 M23 12 L27 12 M21 21 L26 24.5" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M20 7 Q23.5 12 20 17" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                        <rect x="-2" y="16" width="11" height="11" rx="3" fill={suitColor} strokeWidth="2" />
                        <rect x="-1" y="6" width="20" height="16" rx="5.5" fill={suitColor} />
                        <path d="M4.5 6 V13.5 M9.5 6 V13.5 M14.5 6 V13.5" stroke="#111827" strokeOpacity="0.55" strokeWidth="1.9" strokeLinecap="round" />
                        <rect x="-3" y="12.5" width="9.5" height="7" rx="3" fill={suitColor} strokeWidth="2" />
                    </g>
                </g>
            );
        case 'mysticring':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#2563EB', '#1E3A8A')} stroke="none" />
                            <path d="M34 74 L50 83 L66 74" fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
                            <rect x="33" y="95.5" width="34" height="3.5" fill="#CA8A04" strokeWidth="1.3" />
                            <path
                                d="M16 99 L18 73 H38 L50 78 L62 73 H82 L84 99 H75 L71 79 L50 83 L29 79 L25 99 Z"
                                fill={`url(#${uid}-imRed)`}
                            />
                            <circle cx="36" cy="77.5" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                            <circle cx="64" cy="77.5" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                            <circle cx="50" cy="87.5" r="6" fill={`url(#${uid}-imGold)`} strokeWidth="2" />
                            <ellipse cx="50" cy="87.5" rx="2.9" ry="1.7" fill="#22C55E" strokeWidth="1" />
                            <circle cx="50" cy="87.5" r="1.1" fill="#86EFAC" stroke="none" />
                        </g>
                    )}
                    {/* Raised Cloak of Levitation collar flaps aligned cleanly to y=66 shoulders */}
                    <path d="M21 71 Q27 60 37 67" fill={`url(#${uid}-imRed)`} stroke="#111827" strokeWidth="2.2" strokeLinejoin="round" />
                    <path d="M79 71 Q73 60 63 67" fill={`url(#${uid}-imRed)`} stroke="#111827" strokeWidth="2.2" strokeLinejoin="round" />
                    <path d="M23 68 Q28 62 36 67 M77 68 Q72 62 64 67" fill="none" stroke={`url(#${uid}-imGold)`} strokeWidth="1.8" strokeLinecap="round" />
                    {torsoOutline}
                    <g transform="translate(86.5, 75) scale(0.82)">
                        <circle cx="0" cy="0" r="12.5" fill="#EA580C" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="1.4" strokeDasharray="2.2 1.8" />
                        <circle cx="0" cy="0" r="9.8" fill="#FACC15" fillOpacity="0.26" stroke="#F59E0B" strokeWidth="1.8" />
                        <rect x="-6.5" y="-6.5" width="13" height="13" fill="none" stroke="#FEF08A" strokeWidth="1.7" />
                        <rect x="-6.5" y="-6.5" width="13" height="13" transform="rotate(45)" fill="none" stroke="#FB923C" strokeWidth="1.7" />
                        <circle cx="0" cy="0" r="2.8" fill="#FFFFFF" />
                    </g>
                </g>
            );
        case 'bow':
            return (
                <g>
                    <g transform="translate(2, -5)">
                        <polygon points="14,77 10,67 18,70" fill="#EF4444" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
                        <polygon points="20,76 18,66 25,69" fill="#38BDF8" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
                        <polygon points="26,75 26,67 31,71" fill="#A855F7" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round" />
                    </g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#A78BFA', '#312E81')} stroke="none" />
                            {/* Classic Hawkeye arrowhead chest "V" chevron + asymmetric quiver harness */}
                            <path d="M33 74 L50 86 L67 74 L58 89 L50 93 L42 89 Z" fill="#6D28D9" strokeWidth="1.4" />
                            <path d="M34 74 L50 84 L66 74" fill="none" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" />
                            <line x1="28" y1="74" x2="66" y2="99" stroke="#7C3AED" strokeWidth="4.6" strokeLinecap="round" />
                            <polygon points="47,83 54,86.5 47,90" fill="#F1F5F9" stroke="#111827" strokeWidth="1.5" />
                        </g>
                    )}
                    {torsoOutline}
                    <g stroke="#111827" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M80 62 Q96 77 80 92" fill="none" stroke="#7C3AED" strokeWidth="4.1" />
                        <circle cx="80" cy="62" r="2" fill="#CBD5E1" strokeWidth="1.3" />
                        <circle cx="80" cy="92" r="2" fill="#CBD5E1" strokeWidth="1.3" />
                        <line x1="80" y1="62" x2="80" y2="92" stroke="#E5E7EB" strokeWidth="1.4" />
                        <line x1="73" y1="77" x2="94" y2="77" stroke="#CBD5E1" strokeWidth="2.4" />
                        <polygon points="90.5,73.8 97.5,77 90.5,80.2" fill="#A855F7" />
                    </g>
                </g>
            );
        case 'batarang':
            return (
                <g transform="translate(85.5, 76) scale(0.82) rotate(-15)" stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                    <path d="M-19,3.5 Q-9,8.5 1,4" fill="none" stroke="#CBD5E1" strokeWidth="1.4" strokeOpacity="0.58" strokeLinecap="round" />
                    <path d="M-14,8 Q-8,11 -2,9" fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M-16,-3 Q-7,-9 0,-2 Q7,-9 16,-3 Q10,2 3.5,0.5 L0,6.5 L-3.5,0.5 Q-10,2 -16,-3 Z" fill={`url(#${uid}-batDark)`} />
                    <path d="M-11,-3.5 Q-5,-5.5 0,-1.5 Q5,-5.5 11,-3.5" fill="none" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
                </g>
            );
        case 'batcrest':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#334155', '#475569')} stroke="none" />
                            <path d="M16 99 L18 73 H30 L25 99 Z" fill="#0F172A" />
                            <path d="M84 99 L82 73 H70 L75 99 Z" fill="#0F172A" />
                            <path d="M27.5 74 L24 98 M72.5 74 L76 98" fill="none" stroke="#64748B" strokeWidth="1.25" strokeOpacity="0.65" strokeLinecap="round" />
                            <path d="M35 76 L50 81 L65 76 M32 79 Q40.5 83 48.5 79.5 M68 79 Q59.5 83 51.5 79.5" fill="none" stroke="#0F172A" strokeWidth="2.1" strokeLinecap="round" />
                            <line x1="50" y1="76" x2="50" y2="80" stroke="#0F172A" strokeWidth="1.7" />
                            <rect x="31" y="94.5" width="38" height="4.5" fill={`url(#${uid}-imGold)`} strokeWidth="1.7" />
                            <rect x="33.5" y="95.2" width="4.5" height="3.1" rx="0.8" fill="#CA8A04" strokeWidth="1.1" />
                            <rect x="62" y="95.2" width="4.5" height="3.1" rx="0.8" fill="#CA8A04" strokeWidth="1.1" />
                            <rect x="46.8" y="94" width="6.4" height="5.2" rx="1" fill="#FEF08A" strokeWidth="1.3" />
                            <ellipse cx="50" cy="85.5" rx="12" ry="6.8" fill={`url(#${uid}-imGold)`} strokeWidth="2" />
                            <path d="M40 84.5 Q44 81 47 84 L50 80.5 L53 84 Q56 81 60 84.5 Q55.5 87 52 85.5 L50 90 L48 85.5 Q44.5 87 40 84.5 Z" fill="#111827" strokeWidth="1.1" />
                        </g>
                    )}
                    {torsoOutline}
                </g>
            );
        case 'supercrest':
            return (
                <g>
                    {wrapTorso(
                        <g stroke="#111827" strokeWidth="2.1" strokeLinejoin="round">
                            <rect x="15" y="65" width="70" height="35" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} stroke="none" />
                            <path d="M34 74 Q50 77.5 66 74" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" />
                            <path d="M29 80 Q35 83 41 80.5 M71 80 Q65 83 59 80.5" fill="none" stroke="#1E3A8A" strokeWidth="1.6" strokeLinecap="round" />
                            <path d="M16 99 L18 73 H33 L24 99 Z" fill={`url(#${uid}-imRed)`} />
                            <path d="M84 99 L82 73 H67 L76 99 Z" fill={`url(#${uid}-imRed)`} />
                            <path d="M29 74 L23 98 M71 74 L77 98" fill="none" stroke="#FCA5A5" strokeWidth="1.25" strokeOpacity="0.48" strokeLinecap="round" />
                            <circle cx="31" cy="77" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                            <circle cx="69" cy="77" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                            <rect x="33" y="95.5" width="34" height="3.5" fill="#DC2626" strokeWidth="1.5" />
                            <rect x="38" y="95" width="2.5" height="4.2" fill={`url(#${uid}-imGold)`} strokeWidth="1" />
                            <rect x="59.5" y="95" width="2.5" height="4.2" fill={`url(#${uid}-imGold)`} strokeWidth="1" />
                            <polygon points="46,95 54,95 52.5,99 47.5,99" fill={`url(#${uid}-imGold)`} strokeWidth="1.25" />
                            <g stroke="#DC2626" strokeWidth="2.4" strokeLinejoin="round">
                                <polygon points="39.5,79 60.5,79 63.5,85 50,94.5 36.5,85" fill={`url(#${uid}-imGold)`} />
                                <line x1="41.5" y1="81" x2="49.5" y2="81" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
                                <path d="M54.5 82 C48 81, 44.5 84.5, 50 86 C55.5 87.5, 52 90.5, 45.5 89" fill="none" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
                            </g>
                        </g>
                    )}
                    {torsoOutline}
                </g>
            );
        default:
            return null;
    }
};

const renderMouth = (hat: AvatarHat) => {
    if (FULL_MASK_HATS.has(hat)) return null;

    if (hat === 'stormcrown') {
        return (
            <g stroke="#111827" strokeLinecap="round" strokeLinejoin="round">
                <path d="M42 61 Q46 58.5 50 60.5 Q54 58.5 58 61" fill="none" strokeWidth="2.3" />
                <path d="M44 63 Q50 65.5 56 63" fill="none" strokeWidth="2" />
                <polygon points="47,66.5 53,66.5 50,72.5" fill="#1E293B" strokeWidth="1.6" />
            </g>
        );
    }

    if (hat === 'hulkhair' || hat === 'wolvie') {
        return (
            <g stroke="#111827" strokeLinejoin="round">
                <rect x="42" y="59.5" width="16" height="5.5" rx="2.2" fill="#FFFFFF" strokeWidth="2" />
                <line x1="46" y1="60" x2="46" y2="64.5" strokeWidth="1.3" />
                <line x1="50" y1="60" x2="50" y2="64.5" strokeWidth="1.3" />
                <line x1="54" y1="60" x2="54" y2="64.5" strokeWidth="1.3" />
            </g>
        );
    }

    if (hat === 'batcowl' || hat === 'magneto' || hat === 'opticcowl') {
        return <path d="M44 63 Q50 61.5 56 62.5" fill="none" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />;
    }

    return (
        <g>
            {hat === 'thorwing' && (
                <polygon points="45.5,67 54.5,67 50,72.5" fill="#CA8A04" stroke="#111827" strokeWidth="1.4" strokeLinejoin="round" />
            )}
            <path d="M43 61 Q50 66 57 61" fill="none" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
        </g>
    );
};

export const DoodleAvatar: React.FC<{ traits: AvatarTraits }> = ({ traits }) => {
    const uid = useId().replace(/:/g, '');
    const suitColor = AVATAR_COLORS[traits.colorIndex]?.hex || AVATAR_COLORS[0].hex;

    const getHeadFill = (): string => {
        if (traits.hat === 'ironhelm') return tintFill(suitColor, '#EF4444', `url(#${uid}-imRed)`);
        if (traits.hat === 'spideymask') return tintFill(suitColor, '#EF4444', `url(#${uid}-imRed)`);
        if (traits.hat === 'panther') return tintFill(suitColor, '#334155', `url(#${uid}-batDark)`);
        if (traits.hat === 'hulkhair' || traits.colorIndex === 12) return '#22C55E';
        return '#FAD6B8';
    };

    const getNeckFill = (): string => {
        if (traits.hat === 'ironhelm') return '#1E293B';
        if (FULL_MASK_HATS.has(traits.hat)) return getHeadFill();
        if (traits.hat === 'hulkhair' || traits.colorIndex === 12) return '#16A34A';
        return '#E5B896';
    };

    const headFill = getHeadFill();
    const neckFill = getNeckFill();
    const showEars = !COVERED_EAR_HATS.has(traits.hat);
    const showCheeks = traits.hat === 'none';
    const eyesOverHat =
        traits.hat === 'ironhelm' ||
        (!FULL_MASK_HATS.has(traits.hat) && VISOR_EYES.has(traits.eyes));
    const renderedEyes =
        traits.hat === 'ironhelm' && traits.eyes !== 'ironlights' ? (
            <g clipPath={`url(#${uid}-ironSocketClip)`}>{renderEyes(traits.eyes)}</g>
        ) : (
            renderEyes(traits.eyes)
        );

    return (
        <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
            <defs>
                <linearGradient id={`${uid}-imRed`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F87171" />
                    <stop offset="45%" stopColor="#DC2626" />
                    <stop offset="100%" stopColor="#7F1D1D" />
                </linearGradient>
                <radialGradient id={`${uid}-arcGlow`} cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="45%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#0369A1" />
                </radialGradient>
                <linearGradient id={`${uid}-imGold`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="55%" stopColor="#FACC15" />
                    <stop offset="100%" stopColor="#CA8A04" />
                </linearGradient>
                <linearGradient id={`${uid}-uruSteel`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F8FAFC" />
                    <stop offset="55%" stopColor="#94A3B8" />
                    <stop offset="100%" stopColor="#475569" />
                </linearGradient>
                <linearGradient id={`${uid}-capBlue`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                </linearGradient>
                <linearGradient id={`${uid}-batDark`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
                <linearGradient id={`${uid}-purpleGlow`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#A855F7" stopOpacity="0.2" />
                    <stop offset="50%" stopColor="#C084FC" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#A855F7" stopOpacity="0.2" />
                </linearGradient>
                <clipPath id={`${uid}-headClip`}>
                    <rect x={25} y={26} width={50} height={47} rx={22} />
                </clipPath>
                <clipPath id={`${uid}-torsoClip`}>
                    <path d={AVATAR_SPEC.torso.path} />
                </clipPath>
                <clipPath id={`${uid}-ironSocketClip`}>
                    <polygon points="33.5,45.2 46,48 44.8,52.4 35,50.4" />
                    <polygon points="66.5,45.2 54,48 55.2,52.4 65,50.4" />
                </clipPath>
            </defs>

            {/* Canonical V-Taper Hero Bust (shoulders 20..80 tapering cleanly to 25..75) */}
            <g clipPath={`url(#${uid}-torsoClip)`}>
                <path d={AVATAR_SPEC.torso.path} fill={suitColor} />
                {/* Default Hero athletic V-collar, pectoral contour & utility belt */}
                <path d="M34 66 L50 76.5 L66 66" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M29 80 Q39 83.5 47 80.5 M71 80 Q61 83.5 53 80.5" fill="none" stroke="#111827" strokeWidth="1.9" strokeOpacity="0.26" strokeLinecap="round" />
                {traits.gear === 'none' && (
                    <>
                        <rect x="24" y="92" width="52" height="5" fill="#1E293B" />
                        <rect x="45.5" y="91" width="9" height="7" rx="1.4" fill="#E2E8F0" stroke="#111827" strokeWidth="1.6" />
                    </>
                )}
            </g>
            <path
                d={AVATAR_SPEC.torso.path}
                fill="none"
                stroke="#111827"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Anatomical Neck Collar Join */}
            <rect
                x={AVATAR_SPEC.neck.x}
                y={AVATAR_SPEC.neck.y}
                width={AVATAR_SPEC.neck.width}
                height={AVATAR_SPEC.neck.height}
                rx="4"
                fill={neckFill}
                stroke="#111827"
                strokeWidth="2.6"
            />

            {/* Canonical Hero Head & Facial Features aligned cleanly onto AVATAR_SPEC */}
            <g transform={HEAD_ALIGN}>
                {showEars && (
                    <>
                        <circle cx={24} cy={50} r={5.4} fill={headFill} stroke="#111827" strokeWidth="3.4" />
                        <circle cx={76} cy={50} r={5.4} fill={headFill} stroke="#111827" strokeWidth="3.4" />
                    </>
                )}

                <rect
                    x={25}
                    y={26}
                    width={50}
                    height={47}
                    rx={22}
                    fill={headFill}
                    stroke="#111827"
                    strokeWidth="4"
                />

                {!FULL_MASK_HATS.has(traits.hat) && (
                    <path
                        d="M35 33 Q45 29 57 32"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.55"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                    />
                )}

                {showCheeks && (
                    <>
                        <ellipse cx="33" cy="58" rx="4" ry="2.2" fill="#FB7185" fillOpacity="0.45" />
                        <ellipse cx="67" cy="58" rx="4" ry="2.2" fill="#FB7185" fillOpacity="0.45" />
                    </>
                )}

                {renderMouth(traits.hat)}

                {renderMaskBase(traits.hat, uid, suitColor)}
                {eyesOverHat ? (
                    <>
                        {renderHat(traits.hat, uid, suitColor)}
                        {renderedEyes}
                    </>
                ) : (
                    <>
                        {renderedEyes}
                        {renderHat(traits.hat, uid, suitColor)}
                    </>
                )}
            </g>

            {renderGear(traits.gear, uid, suitColor)}
        </svg>
    );
};

export const AVATARS: AvatarPreset[] = PRESET_DEFS.map(def => ({
    id: def.id,
    name: def.name,
    color: AVATAR_COLORS[def.traits.colorIndex].hex,
    traits: def.traits,
    component: <DoodleAvatar traits={def.traits} />
}));

export const getAvatarById = (id: string): AvatarPreset => {
    const preset = AVATARS.find(a => a.id === id);
    if (preset) return preset;

    const { name, traits } = parseAvatarTraits(id);
    return {
        id,
        name,
        color: AVATAR_COLORS[traits.colorIndex].hex,
        traits,
        component: <DoodleAvatar traits={traits} />
    };
};
