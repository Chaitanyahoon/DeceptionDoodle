/* eslint-disable react-refresh/only-export-components */
import React, { useId } from 'react';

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
    { id: 'panther-king', name: 'Black Panther', traits: { colorIndex: 13, hat: 'panther', eyes: 'ironlights', gear: 'vibranium' } },
    { id: 'trickster', name: 'Loki', traits: { colorIndex: 3, hat: 'lokihorns', eyes: 'wink', gear: 'cape' } },
    { id: 'mystic-sorcerer', name: 'Doctor Strange', traits: { colorIndex: 11, hat: 'stormcrown', eyes: 'mysticglow', gear: 'mysticring' } },
    { id: 'magnet-master', name: 'Magneto', traits: { colorIndex: 10, hat: 'magneto', eyes: 'sus', gear: 'cape' } },
    { id: 'arrow-archer', name: 'Hawkeye', traits: { colorIndex: 2, hat: 'herohair', eyes: 'shades', gear: 'bow' } },
    { id: 'bat-knight', name: 'Batman', traits: { colorIndex: 13, hat: 'batcowl', eyes: 'spidey', gear: 'batcrest' } },
    { id: 'super-hero', name: 'Superman', traits: { colorIndex: 11, hat: 'supercurl', eyes: 'heatvision', gear: 'supercrest' } }
];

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

const CHEEK_COWL_HATS: ReadonlySet<AvatarHat> = new Set([
    'batcowl',
    'opticcowl',
    'magneto',
    'caphelm',
    'spideymask',
    'panther'
]);
const HELMET_SOCKET_EYES: readonly AvatarEyes[] = [
    'happy',
    'wink',
    'sus',
    'ironlights',
    'spidey',
    'thunder',
    'mysticglow',
    'heatvision'
];

const pickRandom = <T,>(items: readonly T[]): T =>
    items[Math.floor(Math.random() * items.length)];

/**
 * Generate a cohesive, non-overlapping random superhero trait combination.
 */
export const randomizeAvatarTraits = (current?: AvatarTraits): AvatarTraits => {
    const hatPool = AVATAR_HATS.filter(h => h !== 'none' && (!current || h !== current.hat));
    const hat = pickRandom(hatPool.length > 0 ? hatPool : AVATAR_HATS.filter(h => h !== 'none'));
    const eyesPool =
        hat === 'ironhelm'
            ? HELMET_SOCKET_EYES
            : CHEEK_COWL_HATS.has(hat)
              ? AVATAR_EYES.filter(e => e !== 'shades' && e !== 'eyepatch')
              : AVATAR_EYES;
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
                    {/* Geometric Vibranium weave & metallic chrome brow/cheek armor filigree */}
                    <path
                        d="M27 38 L41 42 L46 47 M73 38 L59 42 L54 47 M30 58 L41 55 L50 64 L59 55 L70 58"
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="1.7"
                        strokeOpacity="0.78"
                        strokeLinecap="round"
                    />
                    <path d="M45 36 L50 42 L55 36 M48.5 47 L50 54 L51.5 47" fill="none" stroke="#E2E8F0" strokeWidth="1.4" strokeOpacity="0.82" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M35 66 Q50 72 65 66" fill="none" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
                    <path d="M33 33 Q50 27 67 33" fill="none" stroke={`url(#${uid}-purpleGlow)`} strokeWidth="2.6" strokeLinecap="round" />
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
                <g stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                    {/* Articulated dark titanium neck gorget with twin armor pistons */}
                    <path d="M35 69 Q50 75 65 69 L64 78 Q50 82 36 78 Z" fill={tint('#EF4444', '#7F1D1D')} strokeWidth="2.2" />
                    <path d="M40 73 V79 M60 73 V79" fill="none" stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" />

                    {/* Sculpted temple ear-pods with metallic silver thruster/sensor vents */}
                    <polygon points="19,43 24,37 25.5,60 20,56" fill={domeFill} />
                    <polygon points="81,43 76,37 74.5,60 80,56" fill={domeFill} />
                    <circle cx="22.3" cy="49" r="2.2" fill={faceFill} strokeWidth="1.2" />
                    <circle cx="77.7" cy="49" r="2.2" fill={faceFill} strokeWidth="1.2" />

                    {/* Anodized Mark-85 helmet dome with temple panel seams */}
                    <path
                        fill={domeFill}
                        d="M23 48 C23 10.5, 77 10.5, 77 48 L74 63 C71 71, 61 74.5, 50 74.5 C39 74.5, 29 71, 26 63 Z"
                    />
                    <path d="M27.5 31 L34.5 29 M72.5 31 L65.5 29" fill="none" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />

                    {/* Sculpted angular diamond-tapered faceplate with 3D cheek plane bevels */}
                    <path
                        fill={faceFill}
                        strokeWidth="2.1"
                        d="M35 28 Q40 24.2 45.5 27 L47.5 33.5 L52.5 33.5 L54.5 27 Q60 24.2 65 28 L69.5 43 L65 53.5 L59 58 L57 68 L52.5 71.8 L47.5 71.8 L43 68 L41 58 L35 53.5 L30.5 43 Z"
                    />
                    {/* Faceted under-cheek shadow planes for geometric armor depth */}
                    <polygon points="31.5,43.5 41,57.5 35.5,53.5" fill={bevelShade} fillOpacity="0.28" stroke="none" />
                    <polygon points="68.5,43.5 59,57.5 64.5,53.5" fill={bevelShade} fillOpacity="0.28" stroke="none" />

                    {/* Recessed dark titanium eye sockets cleanly behind Arc Eyes */}
                    <polygon points="32.5,44.2 46.5,48 45,54.2 33.5,51.5" fill="#0F172A" stroke="#111827" strokeWidth="1.8" />
                    <polygon points="67.5,44.2 53.5,48 55,54.2 66.5,51.5" fill="#0F172A" stroke="#111827" strokeWidth="1.8" />

                    {/* Crisp brow ridges, nose bridge plate, jaw-step & mechanical mouth vent */}
                    <path d="M32.2 42.5 L46.5 46.6 M67.8 42.5 L53.5 46.6" fill="none" stroke={bevelStroke} strokeWidth="1.6" strokeLinecap="round" />
                    <path d="M46.5 36.5 L50 38.5 L53.5 36.5" fill="none" stroke={bevelStroke} strokeWidth="1.3" strokeLinecap="round" />
                    <path d="M40.5 58 L44 61.5 L56 61.5 L59.5 58" fill="none" stroke={bevelShade} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="42.5" y1="64.8" x2="57.5" y2="64.8" stroke="#111827" strokeWidth="2.3" strokeLinecap="round" />
                    <line x1="45.5" y1="69" x2="54.5" y2="69" stroke={bevelStroke} strokeWidth="1.4" strokeLinecap="round" />

                    {/* Anodized dome gleam cleanly inside upper-left curve + vertical faceplate nose highlight */}
                    <path d="M31 28.5 Q37 22 46 21.8" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.48" strokeLinecap="round" />
                    <path d="M48.2 44.5 L51.8 44.5 L51 55 L49 55 Z" fill="#FFFFFF" fillOpacity="0.45" stroke="none" />
                </g>
            );
        }
        case 'thorwing':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Layered golden Asgardian hair locks tucked cleanly along jawline */}
                    <path d="M25 39 Q19 51 23 61 L27 59 Q25 50 28 40 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M75 39 Q81 51 77 61 L73 59 Q75 50 72 40 Z" fill={`url(#${uid}-imGold)`} />
                    {/* Brushed steel Asgardian dome */}
                    <path d="M23.5 41 C24.5 16, 75.5 16, 76.5 41 Q50 35 23.5 41 Z" fill={`url(#${uid}-uruSteel)`} />
                    {/* Sculpted Nordic nose-crest & winged brow band */}
                    <path d="M46.5 19.5 L53.5 19.5 L52.5 38 L47.5 38 Z" fill="#F1F5F9" strokeWidth="2.1" />
                    <path d="M23.5 38 Q50 32.5 76.5 38" fill="none" stroke="#E2E8F0" strokeWidth="2.6" />
                    {/* Feathered multi-blade Asgardian silver wings */}
                    <path d="M24 37 L6 13 L18 21 L9 24 L20 29 L11 33 L25 40 Z" fill="#F8FAFC" />
                    <path d="M76 37 L94 13 L82 21 L91 24 L80 29 L89 33 L75 40 Z" fill="#F8FAFC" />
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
                    {/* Sleek slate-navy chin strap (avoids beard look) */}
                    <path d="M27.5 56 Q33 70.5 44.5 72" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M72.5 56 Q67 70.5 55.5 72" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
                    {/* Compact feathered silver-white relief wings hugging helmet temples */}
                    <path d="M23.5 34 Q17 28 15 25 Q18 31 23 35 Q16 32 16 36 Q19 39 23.5 41 Z" fill="#F8FAFC" strokeWidth="1.9" />
                    <path d="M76.5 34 Q83 28 85 25 Q82 31 77 35 Q84 32 84 36 Q81 39 76.5 41 Z" fill="#F8FAFC" strokeWidth="1.9" />
                    {/* Crisp centered solid white 'A' emblem & subtle helmet gloss */}
                    <polygon points="50,23.5 55.5,35.5 52.6,35.5 51.4,32.5 48.6,32.5 47.4,35.5 44.5,35.5" fill="#FFFFFF" stroke="none" />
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
                    <path d="M37 42 L46 44 M63 42 L54 44" fill="none" stroke="#14532D" strokeWidth="2.4" strokeLinecap="round" />
                </g>
            );
        case 'lokihorns':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Flowing Asgardian raven hair tucked cleanly above collar line */}
                    <path d="M23.5 43 Q19 52 24 61 L27 57 L27 41 Z" fill="#0F172A" />
                    <path d="M76.5 43 Q81 52 76 61 L73 57 L73 41 Z" fill="#0F172A" />
                    <path d="M25 40 Q38 33 50 38 Q62 33 75 40 L74 33 Q50 26 26 33 Z" fill="#0F172A" />
                    {/* Sculpted bronze-gold Asgardian helmet crown & towering beveled horns */}
                    <path d="M25 36 Q50 27.5 75 36 L75 41 Q58 34.5 50 41.5 Q42 34.5 25 41 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M35 33 C24 22, 18 4, 33 3 C26 13, 34 25, 42 32 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M65 33 C76 22, 82 4, 67 3 C74 13, 66 25, 58 32 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M30 8 Q27 19 36 28 M70 8 Q73 19 64 28" fill="none" stroke="#FEF9C3" strokeWidth="1.6" strokeOpacity="0.7" strokeLinecap="round" />
                </g>
            );
        case 'wolvie':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Canary-yellow (or custom-tinted) cowl with wide curved black wing-fins framing exposed jaw */}
                    <path d="M24 44 C24 18, 76 18, 76 44 L71 43 L62 39 L50 43 L38 39 L29 43 Z" fill={tint('#FCD34D', `url(#${uid}-imGold)`)} />
                    <path d="M26 42 Q12 31 8 11 Q21 21 35 36 L38 45 L30 56 L24 44 Z" fill="#111827" />
                    <path d="M74 42 Q88 31 92 11 Q79 21 65 36 L62 45 L70 56 L76 44 Z" fill="#111827" />
                    <path d="M34 25 Q45 21 56 23" fill="none" stroke="#FEF9C3" strokeWidth="1.8" strokeOpacity="0.6" strokeLinecap="round" />
                </g>
            );
        case 'opticcowl':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* 90s X-Men cowl framing jaw/temples with fuller swept chestnut crest */}
                    <path d="M23 58 C22.5 28, 77.5 28, 77 58 L71 57 L68 43 Q50 38 32 43 L29 57 Z" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} />
                    <path d="M29 36 C27 19, 43 15, 53 20 C62 17, 72 22, 71 36 Q50 31 29 36 Z" fill="#78350F" />
                    <path d="M37 24 Q47 20 58 24" fill="none" stroke="#B45309" strokeWidth="1.9" strokeLinecap="round" />
                </g>
            );
        case 'magneto':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Silver-white temple locks tucked cleanly beneath helmet + sculpted Magneto helmet */}
                    <path d="M24 52 Q19.5 58.5 24.5 64 L28.5 60 Z" fill="#E2E8F0" />
                    <path d="M76 52 Q80.5 58.5 75.5 64 L71.5 60 Z" fill="#E2E8F0" />
                    <path
                        d="M22.5 59 C21.5 16, 78.5 16, 77.5 59 L70 58 L65 44 L54 39 L50 47 L46 39 L35 44 L30 58 Z"
                        fill={tint('#EF4444', `url(#${uid}-imRed)`)}
                    />
                    <path d="M25.5 39.5 L44 33 L50 40.5 L56 33 L74.5 39.5" fill="none" stroke="#9333EA" strokeWidth="3.8" strokeLinecap="round" />
                    <circle cx="23.5" cy="49" r="3.8" fill="#7E22CE" />
                    <circle cx="76.5" cy="49" r="3.8" fill="#7E22CE" />
                    <circle cx="22.4" cy="47.8" r="1.1" fill="#E9D5FF" stroke="none" />
                    <circle cx="75.4" cy="47.8" r="1.1" fill="#E9D5FF" stroke="none" />
                    <path d="M35 26 Q45 23 56 25" fill="none" stroke="#FCA5A5" strokeWidth="1.8" strokeOpacity="0.45" strokeLinecap="round" />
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
                    {/* Sleek tall razor-sharp bat ears + scowling tactical carbon cowl */}
                    <polygon points="26.5,35 25.5,5 39,26" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                    <polygon points="73.5,35 74.5,5 61,26" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                    <path
                        d="M23.5 59 C22.5 16, 77.5 16, 76.5 59 L69 57 L66 44 L53 48 L50 56 L47 48 L34 44 L31 57 Z"
                        fill={tint('#334155', `url(#${uid}-batDark)`)}
                    />
                    <path d="M33 43 L47 48 M67 43 L53 48" fill="none" stroke="#020617" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M35 26 Q50 22 65 26" fill="none" stroke="#64748B" strokeWidth="1.9" strokeOpacity="0.65" strokeLinecap="round" />
                </g>
            );
        case 'supercurl':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Volumetric heroic parted black hair & iconic bold Kryptonian S-curl */}
                    <path d="M23 42 C21 14, 79 14, 77 42 Q64 28 52 32 L57 25 Q42 27 23 42 Z" fill="#0F172A" />
                    <path d="M48 30 C56.5 34.5, 50 43.5, 41.5 39.5" fill="none" stroke="#0F172A" strokeWidth="3.9" strokeLinecap="round" />
                    <path d="M34 25 Q43 22.5 52 24.5" fill="none" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
                </g>
            );
        case 'herohair':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Windswept textured archer hair + compact violet tactical earpiece */}
                    <path d="M23 41 C22 17, 78 17, 77 41 L70 33 L60 36 L55 29 L45 36 L36 31 Z" fill="#78350F" />
                    <rect x="74" y="45" width="4.2" height="7" rx="1.6" fill="#7C3AED" strokeWidth="1.6" />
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
                    <polygon points="32.5,44.2 46.5,48 45,54.2 33.5,51.5" fill="#0EA5E9" stroke="#38BDF8" strokeWidth="1.8" />
                    <polygon points="67.5,44.2 53.5,48 55,54.2 66.5,51.5" fill="#0EA5E9" stroke="#38BDF8" strokeWidth="1.8" />
                    <polygon points="34,45.8 45,48.8 44,52.6 34.8,50.5" fill="#E0F2FE" stroke="none" />
                    <polygon points="66,45.8 55,48.8 56,52.6 65.2,50.5" fill="#E0F2FE" stroke="none" />
                    <polygon points="35.5,47.2 43.2,49.4 42.7,51.3 36,49.8" fill="#FFFFFF" stroke="none" />
                    <polygon points="64.5,47.2 56.8,49.4 57.3,51.3 64,49.8" fill="#FFFFFF" stroke="none" />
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
                <g stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                    {/* Gold/steel Cyclops wrap-around ruby-quartz visor with side temple ports */}
                    <circle cx="25.5" cy="49.5" r="3.5" fill="#FACC15" />
                    <circle cx="74.5" cy="49.5" r="3.5" fill="#FACC15" />
                    <rect x="26" y="43.5" width="48" height="12" rx="4" fill="#FACC15" />
                    <rect x="28.5" y="45.8" width="43" height="7.5" rx="2.5" fill="#DC2626" strokeWidth="1.6" />
                    <line x1="31.5" y1="48.5" x2="68.5" y2="48.5" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.9" strokeLinecap="round" />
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
                    <path d="M33 44.5 L44.5 46.5 M67 44.5 L55.5 46.5" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
                    <ellipse cx="39" cy="50.5" rx="4.5" ry="3.5" fill="#EF4444" />
                    <ellipse cx="61" cy="50.5" rx="4.5" ry="3.5" fill="#EF4444" />
                    <circle cx="39" cy="50.5" r="1.9" fill="#FFFFFF" stroke="none" />
                    <circle cx="61" cy="50.5" r="1.9" fill="#FFFFFF" stroke="none" />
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

    switch (gear) {
        case 'mjolnir':
            return (
                <g>
                    {/* Broad Asgardian crimson cape & chest armor with 6 silver discs */}
                    <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                        <path d="M13 99 L17 78 L34 73 L50 76 L66 73 L83 78 L87 99 Z" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                        <path d="M13 99 L15 79 L27 75 L23 99 Z" fill={`url(#${uid}-imRed)`} />
                        <path d="M87 99 L85 79 L73 75 L77 99 Z" fill={`url(#${uid}-imRed)`} />
                        <circle cx="31" cy="79" r="4.2" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.8" />
                        <circle cx="69" cy="79" r="4.2" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.8" />
                        <circle cx="39" cy="88" r="3.4" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.6" />
                        <circle cx="61" cy="88" r="3.4" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.6" />
                        <circle cx="42" cy="96" r="3" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                        <circle cx="58" cy="96" r="3" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                    </g>
                    {/* Chunky beveled Mjolnir + external electric spark clear of helmet wings */}
                    <g transform="translate(82, 66) rotate(-12)" stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                        <path d="M0 32 Q-5 39 1 39 Q6 39 2 32" fill="none" stroke="#78350F" strokeWidth="2.3" />
                        <rect x="-3" y="13" width="6.5" height="20" rx="2" fill="#78350F" />
                        <line x1="-3" y1="19" x2="3.5" y2="19" stroke="#451A03" strokeWidth="1.8" />
                        <line x1="-3" y1="25" x2="3.5" y2="25" stroke="#451A03" strokeWidth="1.8" />
                        <rect x="-4" y="31" width="8.5" height="3.5" rx="1.5" fill="#94A3B8" strokeWidth="1.8" />
                        <polygon points="-13,-3 13,-3 16,1 16,12 13,16 -13,16 -16,12 -16,1" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="-11,-1 11,-1 13,2 -13,2" fill="#F1F5F9" stroke="none" opacity="0.85" />
                        <path d="M-5 8 L5 8 M0 4 L0 12" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M12 -6 L17 -10 L14 -4 L19 -6" fill="none" stroke="#38BDF8" strokeWidth="1.7" strokeLinecap="round" />
                    </g>
                </g>
            );
        case 'vibshield':
            return (
                <g>
                    {/* Tactical chest armor, subtle scale detail, white star & stripes */}
                    <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                        <path d="M14 99 L18 78 L35 73 L50 76 L65 73 L82 78 L86 99 Z" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} />
                        <path d="M37 81 L42 84 L47 81 M53 81 L58 84 L63 81" fill="none" stroke="#111827" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
                        {/* Patriotic red & white abdominal stripes */}
                        <path d="M35 91 H65 V99 H35 Z" fill="#FFFFFF" strokeWidth="1.6" />
                        <rect x="40" y="91" width="5" height="8" fill="#DC2626" stroke="none" />
                        <rect x="55" y="91" width="5" height="8" fill="#DC2626" stroke="none" />
                        <rect x="47.5" y="91" width="5" height="8" fill="#DC2626" stroke="none" />
                        <path d="M35 91 H65 V99 H35 Z" fill="none" stroke="#111827" strokeWidth="1.8" />
                        {/* Tactical brown shoulder harness straps */}
                        <line x1="33" y1="74" x2="36" y2="98" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
                        <line x1="67" y1="74" x2="64" y2="98" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
                        {/* Centered white 5-point chest star */}
                        <polygon points="50,78 51.8,82 56,82.4 52.8,85 53.7,89 50,86.8 46.3,89 47.2,85 44,82.4 48.2,82" fill="#FFFFFF" stroke="#111827" strokeWidth="1.4" />
                    </g>
                    {/* Concentric glossy Vibranium shield */}
                    <g transform="translate(80, 77)" stroke="#111827" strokeWidth="2.4">
                        <circle cx="0" cy="0" r="17" fill="#DC2626" />
                        <circle cx="0" cy="0" r="12.5" fill="#F8FAFC" strokeWidth="1.4" />
                        <circle cx="0" cy="0" r="8.5" fill="#DC2626" strokeWidth="1.4" />
                        <circle cx="0" cy="0" r="5" fill="#1D4ED8" strokeWidth="1.4" />
                        <polygon points="0,-3.8 1.1,-1.2 3.8,-1.2 1.6,0.5 2.4,3.2 0,1.6 -2.4,3.2 -1.6,0.5 -3.8,-1.2 -1.1,-1.2" fill="#FFFFFF" stroke="none" />
                        <path d="M-11 -9 Q0 -15 11 -9" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.5" strokeLinecap="round" />
                    </g>
                </g>
            );
        case 'arcreactor': {
            const chestFill = tint('#EF4444', `url(#${uid}-imRed)`);
            const accentPlate = suitColor === '#334155' ? `url(#${uid}-uruSteel)` : `url(#${uid}-imGold)`;
            return (
                <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                    {/* Heroic broad Mark-85 armored torso & segmented shoulder pauldrons */}
                    <path d="M12 99 L15.5 78 Q22 72 34 73 L50 77 L66 73 Q78 72 84.5 78 L88 99 Z" fill={chestFill} />
                    {/* Articulated shoulder pauldrons & pectoral accent plates */}
                    <path d="M15 80 Q24 72 35 74 L33 81 L17 85 Z" fill={accentPlate} strokeWidth="1.7" />
                    <path d="M85 80 Q76 72 65 74 L67 81 L83 85 Z" fill={accentPlate} strokeWidth="1.7" />
                    <polygon points="21,82 39,81.5 36.5,89.5 18.5,89" fill={accentPlate} strokeWidth="1.8" />
                    <polygon points="79,82 61,81.5 63.5,89.5 81.5,89" fill={accentPlate} strokeWidth="1.8" />
                    {/* Ribbed Stark torso paneling */}
                    <path d="M35 89.5 L40.5 98 M65 89.5 L59.5 98 M42 96 H58" fill="none" stroke="#111827" strokeOpacity="0.45" strokeWidth="1.9" strokeLinecap="round" />
                    {/* Titanium bezel with radial stator notches & glowing Arc Reactor */}
                    <circle cx="50" cy="86.5" r="9.8" fill="#1E293B" />
                    <path d="M50 77 V80 M50 93 V96 M40.5 86.5 H43.5 M56.5 86.5 H59.5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="50" cy="86.5" r="7.1" fill={`url(#${uid}-arcGlow)`} stroke="#38BDF8" strokeWidth="1.5" />
                    <polygon points="44.8,83.8 55.2,83.8 50,92" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.1" />
                </g>
            );
        }
        case 'claws':
            return (
                <g>
                    {/* Wolverine-style armored chest, blue pauldrons & bold black comic tiger stripes */}
                    <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                        <path d="M13 99 L17 78 L34 73 L50 76 L66 73 L83 78 L87 99 Z" fill={tint('#FCD34D', `url(#${uid}-imGold)`)} />
                        <path d="M13 99 L17 78 L28 74 L25 99 Z" fill={`url(#${uid}-capBlue)`} />
                        <path d="M87 99 L83 78 L72 74 L75 99 Z" fill={`url(#${uid}-capBlue)`} />
                        <polygon points="27,82 40,86 26,88" fill="#111827" stroke="none" />
                        <polygon points="73,82 60,86 74,88" fill="#111827" stroke="none" />
                        <rect x="35" y="95" width="30" height="4" fill="#DC2626" strokeWidth="1.6" />
                    </g>
                    {/* Clenched glove fist & gleaming 3-blade Adamantium claws strictly clear of face/wings */}
                    <g stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="73,68 94,54 79,71" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="76,74 97,61 81,77" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="78,79 97,69 82,82" fill={`url(#${uid}-uruSteel)`} />
                        <line x1="77" y1="65" x2="92" y2="56" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.85" />
                        <line x1="80" y1="71" x2="95" y2="62" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.85" />
                        <line x1="82" y1="76" x2="95" y2="70" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.85" />
                        <rect x="70" y="68" width="11" height="14" rx="4" fill="#1D4ED8" strokeWidth="2.2" />
                        <line x1="73" y1="69" x2="73" y2="74" stroke="#0F172A" strokeWidth="1.5" />
                        <line x1="77" y1="69" x2="77" y2="74" stroke="#0F172A" strokeWidth="1.5" />
                    </g>
                </g>
            );
        case 'vibranium':
            return (
                <g>
                    {/* Black Panther Vibranium armor + bold chrome claw-tooth necklace + kinetic claws */}
                    <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                        <path d="M13 99 L17 78 L34 73 L50 76 L66 73 L83 78 L87 99 Z" fill={tint('#334155', `url(#${uid}-batDark)`)} />
                        <path d="M30 76 Q50 85 70 76" fill="none" stroke="#C084FC" strokeWidth="2.2" strokeOpacity="0.9" />
                        <polygon points="34,75 37.5,83.5 41,76.5" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                        <polygon points="41.5,77.5 44.5,86 47.5,78.5" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                        <polygon points="48,79 50,88 52,79" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                        <polygon points="52.5,78.5 55.5,86 58.5,77.5" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                        <polygon points="59,76.5 62.5,83.5 66,75" fill={`url(#${uid}-uruSteel)`} strokeWidth="1.5" />
                    </g>
                    <g stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="73,68 94,54 79,71" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="76,74 97,61 81,77" fill={`url(#${uid}-uruSteel)`} />
                        <polygon points="78,79 97,69 82,82" fill={`url(#${uid}-uruSteel)`} />
                        <line x1="78" y1="65" x2="92" y2="56" stroke="#C084FC" strokeWidth="1.1" strokeOpacity="0.9" />
                        <line x1="81" y1="71" x2="95" y2="62" stroke="#C084FC" strokeWidth="1.1" strokeOpacity="0.9" />
                    </g>
                </g>
            );
        case 'xstrap':
            return (
                <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                    {/* X-suit chest armor with bold double-bordered gold bandolier, pouch belt & (X) badge */}
                    <path d="M14 99 L18 78 L34 73 L50 76 L66 73 L82 78 L86 99 Z" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} />
                    <path d="M24 76 L58 99 H69 L32 74 Z" fill={`url(#${uid}-imGold)`} strokeWidth="1.8" />
                    <rect x="28" y="94" width="44" height="5" fill={`url(#${uid}-imGold)`} strokeWidth="1.8" />
                    <circle cx="50" cy="87" r="6.5" fill="#DC2626" stroke="#FACC15" strokeWidth="2.1" />
                    <path d="M46.5 83.5 L53.5 90.5 M53.5 83.5 L46.5 90.5" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
                </g>
            );
        case 'cape':
            return (
                <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                    {/* Regal armored hero tunic (royal plum for Crimson Magneto preset contrast) + gold V-plates + cape */}
                    <path d="M12 99 L15 78 L34 73 L50 76 L66 73 L85 78 L88 99 Z" fill={tint('#EF4444', '#6B21A8')} />
                    <path d="M35 74 L50 85 L65 74 L59 88 L50 93 L41 88 Z" fill={`url(#${uid}-imGold)`} strokeWidth="1.7" />
                    <path d="M11 99 L14 73 Q25 66 35 73 L24 99 Z" fill={`url(#${uid}-imRed)`} />
                    <path d="M89 99 L86 73 Q75 66 65 73 L76 99 Z" fill={`url(#${uid}-imRed)`} />
                    <circle cx="30" cy="77.5" r="3.8" fill={`url(#${uid}-imGold)`} />
                    <circle cx="70" cy="77.5" r="3.8" fill={`url(#${uid}-imGold)`} />
                </g>
            );
        case 'spideyweb':
            return (
                <g>
                    {/* Spider-suit chest armor with dynamic suit-colored center yoke & bold spider */}
                    <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                        <path d="M14 99 L18 78 L34 73 L50 76 L66 73 L82 78 L86 99 Z" fill={suitColor === '#334155' ? '#1E293B' : `url(#${uid}-capBlue)`} />
                        <polygon points="33,74 50,76 67,74 61,99 39,99" fill={tint('#EF4444', `url(#${uid}-imRed)`)} />
                        <path d="M37 82 Q50 79 63 82 M40 91 Q50 88 60 91" fill="none" stroke={suitColor === '#334155' ? '#E2E8F0' : '#111827'} strokeWidth="1.1" strokeOpacity="0.45" />
                        <ellipse cx="50" cy="86.5" rx="3.2" ry="4.5" fill={suitColor === '#334155' ? '#F8FAFC' : '#111827'} stroke="none" />
                        <path d="M43 80 L47.5 84.5 M41 84.5 L47 86 M42 89 L47.5 87.5 M44 93 L48 89 M57 80 L52.5 84.5 M59 84.5 L53 86 M58 89 L52.5 87.5 M56 93 L52 89" stroke={suitColor === '#334155' ? '#F8FAFC' : '#111827'} strokeWidth="1.7" strokeLinecap="round" />
                    </g>
                    {/* Thwipping gloved hand & fanned radial spider-web spray strictly clear of head/wings */}
                    <g strokeLinecap="round" strokeLinejoin="round">
                        <path d="M82 69 L96 55 M82 69 L98 63 M82 69 L97 71" fill="none" stroke="#111827" strokeWidth="3.6" />
                        <path d="M82 69 L96 55 M82 69 L98 63 M82 69 L97 71" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                        <path d="M87 63 Q91 64.5 91.5 69.5 M91 59 Q95 61 95.5 67 M94 56 Q97 59 97 63" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
                        <path
                            d="M75 76 L75 70 L78 63.5 L80 68.5 L83 68.5 L85 63.5 L87 70 L84 77 Z"
                            fill={tint('#EF4444', `url(#${uid}-imRed)`)}
                            stroke="#111827"
                            strokeWidth="2"
                        />
                    </g>
                </g>
            );
        case 'gauntlet':
            return (
                <g>
                    {/* Massive muscular shoulders + torn purple trim */}
                    <g stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                        <path d="M12 99 L16 77 L33 72 L50 75 L67 72 L84 77 L88 99 Z" fill={suitColor} />
                        <path d="M35 84 Q43 88 50 84 Q57 88 65 84" fill="none" stroke="#111827" strokeOpacity="0.4" strokeWidth="2.2" strokeLinecap="round" />
                        <polygon points="24,99 30,93 38,99 45,94 55,94 62,99 70,93 76,99" fill="#7E22CE" strokeWidth="1.8" />
                    </g>
                    {/* Big Hero Smash Fist punching forward with forearm & impact burst lines */}
                    <g transform="translate(72, 64)" stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                        <path d="M22 4 L27 1 M23 12 L28 12 M21 20 L26 23" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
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
                    {/* Sanctum tunic, gold-bordered Cloak collar strictly clear of hair & Eye of Agamotto */}
                    <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                        <path d="M14 99 L18 78 L34 73 L50 76 L66 73 L82 78 L86 99 Z" fill={tint('#2563EB', '#1E3A8A')} />
                        <path d="M34 74 L50 83 L66 74" fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
                        <path
                            d="M12 99 L14 70 Q26 63 38 72 L50 78 L62 72 Q74 63 86 70 L88 99 L77 99 L73 79 L50 83 L27 79 L23 99 Z"
                            fill={`url(#${uid}-imRed)`}
                        />
                        <path d="M14 70 Q26 63 38 72 M86 70 Q74 63 62 72" fill="none" stroke={`url(#${uid}-imGold)`} strokeWidth="2" strokeLinecap="round" />
                        <circle cx="36" cy="77" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                        <circle cx="64" cy="77" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                        <circle cx="50" cy="87.5" r="6" fill={`url(#${uid}-imGold)`} strokeWidth="2" />
                        <ellipse cx="50" cy="87.5" rx="2.8" ry="1.6" fill="#22C55E" strokeWidth="1" />
                    </g>
                    {/* Glowing 8-point Eldritch Mandala positioned strictly clear of face & side locks */}
                    <g transform="translate(84.5, 70) scale(0.88)">
                        <circle cx="0" cy="0" r="11.5" fill="#FACC15" fillOpacity="0.24" stroke="#F59E0B" strokeWidth="2" />
                        <rect x="-7" y="-7" width="14" height="14" fill="none" stroke="#FEF08A" strokeWidth="1.8" />
                        <rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
                        <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
                    </g>
                </g>
            );
        case 'bow':
            return (
                <g>
                    {/* Tactical archer vest, shoulder quiver arrows clear of side locks & silver chest strap */}
                    <g stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                        <polygon points="14,77 10,67 18,70" fill="#EF4444" strokeWidth="1.5" />
                        <polygon points="20,76 18,66 25,69" fill="#A855F7" strokeWidth="1.5" />
                        <polygon points="26,75 26,67 31,71" fill="#38BDF8" strokeWidth="1.5" />
                        <path d="M14 99 L18 78 L34 73 L50 76 L66 73 L82 78 L86 99 Z" fill={tint('#A78BFA', '#312E81')} />
                        <path d="M34 74 Q50 81 66 74" fill="none" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
                        <line x1="28" y1="74" x2="66" y2="99" stroke="#7C3AED" strokeWidth="5" strokeLinecap="round" />
                        <polygon points="47,83 54,86.5 47,90" fill="#F1F5F9" stroke="#111827" strokeWidth="1.5" />
                    </g>
                    <g stroke="#111827" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M78 55 Q98 74 78 93" fill="none" stroke="#7C3AED" strokeWidth="4.4" />
                        <line x1="78" y1="55" x2="78" y2="93" stroke="#E5E7EB" strokeWidth="1.6" />
                        <line x1="69" y1="74" x2="94" y2="74" stroke="#CBD5E1" strokeWidth="2.6" />
                        <polygon points="90,70.5 98,74 90,77.5" fill="#F8FAFC" />
                    </g>
                </g>
            );
        case 'batarang':
            return (
                <g transform="translate(81, 73) rotate(-18)" stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                    <path d="M-14,8 Q-8,11 -2,9" fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M-16,-3 Q-7,-9 0,-2 Q7,-9 16,-3 Q10,2 3.5,0.5 L0,6.5 L-3.5,0.5 Q-10,2 -16,-3 Z" fill={`url(#${uid}-batDark)`} />
                    <path d="M-11,-3.5 Q-5,-5.5 0,-1.5 Q5,-5.5 11,-3.5" fill="none" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
                </g>
            );
        case 'batcrest':
            return (
                <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                    {/* Kevlar armor contrasted against pitch-black scalloped bat cape & gold utility belt */}
                    <path d="M13 99 L17 77 L34 73 L50 76 L66 73 L83 77 L87 99 Z" fill={tint('#334155', '#475569')} />
                    <path d="M12 99 L15 76 L29 73 L24 99 Z" fill="#0F172A" />
                    <path d="M88 99 L85 76 L71 73 L76 99 Z" fill="#0F172A" />
                    <path d="M35 76 L50 81 L65 76" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
                    <rect x="31" y="94.5" width="38" height="4.5" fill={`url(#${uid}-imGold)`} strokeWidth="1.7" />
                    <line x1="42" y1="94.5" x2="42" y2="99" strokeWidth="1.5" />
                    <line x1="58" y1="94.5" x2="58" y2="99" strokeWidth="1.5" />
                    <ellipse cx="50" cy="85.5" rx="12" ry="6.8" fill={`url(#${uid}-imGold)`} strokeWidth="2" />
                    <path d="M40 84.5 Q44 81 47 84 L50 80.5 L53 84 Q56 81 60 84.5 Q55.5 87 52 85.5 L50 90 L48 85.5 Q44.5 87 40 84.5 Z" fill="#111827" strokeWidth="1.1" />
                </g>
            );
        case 'supercrest':
            return (
                <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                    {/* Flowing crimson cape draped over Superman armor + iconic S-shield */}
                    <path d="M12 99 L16 77 L34 73 L50 76 L66 73 L84 77 L88 99 Z" fill={tint('#2563EB', `url(#${uid}-capBlue)`)} />
                    <path d="M11 99 L14 75 Q24 71 33 74 L24 99 Z" fill={`url(#${uid}-imRed)`} />
                    <path d="M89 99 L86 75 Q76 71 67 74 L76 99 Z" fill={`url(#${uid}-imRed)`} />
                    <circle cx="31" cy="76.5" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                    <circle cx="69" cy="76.5" r="2.2" fill={`url(#${uid}-imGold)`} strokeWidth="1.2" />
                    <rect x="33" y="95.5" width="34" height="3.5" fill="#DC2626" strokeWidth="1.5" />
                    <rect x="46" y="95" width="8" height="4.5" fill={`url(#${uid}-imGold)`} strokeWidth="1.3" />
                    <g stroke="#DC2626" strokeWidth="2.4" strokeLinejoin="round">
                        <polygon points="39.5,79 60.5,79 63.5,85 50,94.5 36.5,85" fill={`url(#${uid}-imGold)`} />
                        <path d="M54.5 82 C48 81, 44.5 84.5, 50 86 C55.5 87.5, 52 90.5, 45.5 89" fill="none" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
                    </g>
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
        if (traits.hat === 'ironhelm') return '#0F172A';
        if (traits.hat === 'spideymask') return tintFill(suitColor, '#EF4444', `url(#${uid}-imRed)`);
        if (traits.hat === 'panther') return tintFill(suitColor, '#334155', `url(#${uid}-batDark)`);
        if (traits.hat === 'hulkhair' || traits.colorIndex === 12) return '#22C55E';
        if (traits.hat === 'none') return suitColor;
        return '#FAD6B8';
    };

    const headFill = getHeadFill();
    const showEars = !COVERED_EAR_HATS.has(traits.hat);
    const showCheeks = traits.hat === 'none';
    const eyesOverHat =
        traits.hat === 'ironhelm' ||
        (traits.hat === 'opticcowl' && (traits.eyes === 'rubyvisor' || traits.eyes === 'visor'));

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
            </defs>

            {/* Heroic Suit Bust / Shoulders with clean athletic collar & belt detail for Default Hero */}
            <path
                d="M17 99 C17 73, 83 73, 83 99 Z"
                fill={suitColor}
                stroke="#111827"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M35 76 L50 83 L65 76" fill="none" stroke="#111827" strokeWidth="2.2" strokeOpacity="0.38" strokeLinecap="round" />
            {traits.gear === 'none' && (
                <path d="M29 94 H71" fill="none" stroke="#111827" strokeWidth="2.2" strokeOpacity="0.28" strokeLinecap="round" />
            )}
            <path d="M39 73 Q50 77.5 61 73" fill="none" stroke="#111827" strokeWidth="2.8" strokeOpacity="0.22" strokeLinecap="round" />

            {/* Ears (only when not covered by cowl/helmet) */}
            {showEars && (
                <>
                    <circle cx="24" cy="50" r="5.5" fill={headFill} stroke="#111827" strokeWidth="3.2" />
                    <circle cx="76" cy="50" r="5.5" fill={headFill} stroke="#111827" strokeWidth="3.2" />
                </>
            )}

            {/* Unified Chibi Hero Head (omitted for full sculpted Iron Man helmet shell) */}
            {traits.hat !== 'ironhelm' && (
                <rect
                    x="25"
                    y="26"
                    width="50"
                    height="47"
                    rx="22"
                    fill={headFill}
                    stroke="#111827"
                    strokeWidth="3.8"
                />
            )}

            {/* Soft Top-Left Highlight (unmasked heads) */}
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

            {/* Subtle Cheeks for bare Default Hero */}
            {showCheeks && (
                <>
                    <ellipse cx="33" cy="58" rx="4" ry="2.2" fill="#FB7185" fillOpacity="0.4" />
                    <ellipse cx="67" cy="58" rx="4" ry="2.2" fill="#FB7185" fillOpacity="0.4" />
                </>
            )}

            {renderMouth(traits.hat)}

            {renderMaskBase(traits.hat, uid, suitColor)}
            {eyesOverHat ? (
                <>
                    {renderHat(traits.hat, uid, suitColor)}
                    {renderEyes(traits.eyes)}
                </>
            ) : (
                <>
                    {renderEyes(traits.eyes)}
                    {renderHat(traits.hat, uid, suitColor)}
                </>
            )}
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
