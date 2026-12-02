/* eslint-disable react-refresh/only-export-components */
import React from 'react';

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
    'deerstalker',
    'headband',
    'beanie',
    'beret',
    'antenna',
    'tophat',
    'cap',
    'crown',
    'wizard',
    'halo',
    'ironhelm',
    'thorwing',
    'caphelm',
    'lokihorns',
    'wolvie',
    'magneto',
    'panther',
    'stormcrown'
] as const;

export const AVATAR_EYES = [
    'happy',
    'shades',
    'wink',
    'visor',
    'monocle',
    'three',
    'starry',
    'sus',
    'ironlights',
    'spidey',
    'rubyvisor',
    'thunder',
    'eyepatch',
    'mysticglow'
] as const;

export const AVATAR_GEAR = [
    'none',
    'mask',
    'mustache',
    'brush',
    'star',
    'earpiece',
    'bowtie',
    'scarf',
    'mjolnir',
    'vibshield',
    'arcreactor',
    'claws',
    'cape',
    'spideyweb',
    'gauntlet',
    'mysticring'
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
    image?: string;
    traits: AvatarTraits;
    component: React.ReactNode;
}

const PRESET_DEFS: Array<{ id: string; name: string; image?: string; traits: AvatarTraits }> = [
    { id: 'detective', name: 'Detective', image: '/avatars/detective.png', traits: { colorIndex: 0, hat: 'deerstalker', eyes: 'sus', gear: 'none' } },
    // Generated 3D Hero presets (Avengers & X-Men-inspired)
    { id: 'iron-hero', name: 'Iron Tech', image: '/avatars/hero_iron.png', traits: { colorIndex: 10, hat: 'ironhelm', eyes: 'ironlights', gear: 'arcreactor' } },
    { id: 'thunder-god', name: 'Thunder', image: '/avatars/hero_thunder.png', traits: { colorIndex: 1, hat: 'thorwing', eyes: 'thunder', gear: 'mjolnir' } },
    { id: 'star-captain', name: 'Captain', image: '/avatars/hero_captain.png', traits: { colorIndex: 11, hat: 'caphelm', eyes: 'happy', gear: 'vibshield' } },
    { id: 'gamma-smash', name: 'Gamma', image: '/avatars/hero_gamma.png', traits: { colorIndex: 12, hat: 'none', eyes: 'sus', gear: 'gauntlet' } },
    { id: 'web-slinger', name: 'Webhead', image: '/avatars/hero_web.png', traits: { colorIndex: 10, hat: 'none', eyes: 'spidey', gear: 'spideyweb' } },
    { id: 'feral-x', name: 'Claw X', image: '/avatars/hero_claw.png', traits: { colorIndex: 0, hat: 'wolvie', eyes: 'sus', gear: 'claws' } },
    { id: 'optic-x', name: 'Optic X', image: '/avatars/hero_optic.png', traits: { colorIndex: 11, hat: 'none', eyes: 'rubyvisor', gear: 'cape' } },
    { id: 'panther-king', name: 'Panther', image: '/avatars/hero_panther.png', traits: { colorIndex: 13, hat: 'panther', eyes: 'ironlights', gear: 'claws' } },
    { id: 'trickster', name: 'Trickster', image: '/avatars/hero_trickster.png', traits: { colorIndex: 12, hat: 'lokihorns', eyes: 'wink', gear: 'cape' } },
    { id: 'mystic-sorcerer', name: 'Sorcerer', image: '/avatars/hero_sorcerer.png', traits: { colorIndex: 11, hat: 'stormcrown', eyes: 'mysticglow', gear: 'mysticring' } },
    { id: 'magnet-master', name: 'Magnet X', image: '/avatars/hero_magnet.png', traits: { colorIndex: 10, hat: 'magneto', eyes: 'sus', gear: 'cape' } },
    // Classic 3D mascot presets & custom combos
    { id: 'secret-agent', name: 'Agent', image: '/avatars/agent.png', traits: { colorIndex: 1, hat: 'none', eyes: 'shades', gear: 'earpiece' } },
    { id: 'ninja', name: 'Ninja', image: '/avatars/ninja.png', traits: { colorIndex: 2, hat: 'headband', eyes: 'wink', gear: 'mask' } },
    { id: 'bandit-raccoon', name: 'Bandit', image: '/avatars/raccoon.png', traits: { colorIndex: 7, hat: 'beanie', eyes: 'happy', gear: 'mask' } },
    { id: 'incognito-alien', name: 'Alien', image: '/avatars/alien.png', traits: { colorIndex: 3, hat: 'antenna', eyes: 'three', gear: 'none' } },
    { id: 'femme-fatale', name: 'Artist', image: '/avatars/femme_fatale.png', traits: { colorIndex: 4, hat: 'beret', eyes: 'starry', gear: 'brush' } },
    { id: 'villain', name: 'Villain', image: '/avatars/villain.png', traits: { colorIndex: 5, hat: 'tophat', eyes: 'monocle', gear: 'mustache' } },
    { id: 'hacker', name: 'Hacker', image: '/avatars/hacker.png', traits: { colorIndex: 8, hat: 'beanie', eyes: 'visor', gear: 'earpiece' } },
    { id: 'cop', name: 'Sheriff', image: '/avatars/cop.png', traits: { colorIndex: 1, hat: 'cap', eyes: 'happy', gear: 'star' } },
    { id: 'royal', name: 'Royalty', traits: { colorIndex: 6, hat: 'crown', eyes: 'happy', gear: 'bowtie' } },
    { id: 'mage', name: 'Wizard', traits: { colorIndex: 9, hat: 'wizard', eyes: 'starry', gear: 'scarf' } }
];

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

const renderHat = (hat: AvatarHat, accentColor: string) => {
    switch (hat) {
        case 'deerstalker':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <path d="M26 37 C28 19, 72 19, 74 37 Z" fill="#D97706" />
                    <path d="M21 37 Q50 32 79 37 Q68 42 32 42 Z" fill="#B45309" />
                    <circle cx="50" cy="22" r="4" fill="#FDE68A" />
                </g>
            );
        case 'headband':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <path d="M23 36 Q50 30 77 36 L77 44 Q50 38 23 44 Z" fill="#EF4444" />
                    <rect x="42" y="32" width="16" height="9" rx="2" fill="#E5E7EB" />
                    <path d="M77 39 L89 34 L86 43 Z" fill="#EF4444" />
                </g>
            );
        case 'beanie':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <path d="M25 38 C26 17, 74 17, 75 38 Z" fill="#334155" />
                    <rect x="23" y="34" width="54" height="10" rx="5" fill="#475569" />
                    <circle cx="50" cy="18" r="5" fill="#94A3B8" />
                </g>
            );
        case 'beret':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <path d="M24 37 C22 20, 68 15, 78 32 C72 39, 34 40, 24 37 Z" fill="#EC4899" />
                    <path d="M51 20 L55 13" strokeLinecap="round" />
                </g>
            );
        case 'antenna':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinecap="round">
                    <path d="M38 29 Q33 17 28 14" fill="none" />
                    <circle cx="28" cy="14" r="4.5" fill={accentColor} />
                    <path d="M62 29 Q67 17 72 14" fill="none" />
                    <circle cx="72" cy="14" r="4.5" fill={accentColor} />
                </g>
            );
        case 'tophat':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <rect x="33" y="13" width="34" height="22" rx="3" fill="#1F2937" />
                    <rect x="33" y="29" width="34" height="5" fill="#EF4444" />
                    <rect x="23" y="34" width="54" height="6" rx="3" fill="#1F2937" />
                </g>
            );
        case 'cap':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <path d="M25 37 C27 20, 73 20, 75 37 Z" fill="#1D4ED8" />
                    <path d="M25 37 Q55 33 84 40 Q70 44 25 40 Z" fill="#1E40AF" />
                    <circle cx="50" cy="28" r="4" fill="#FACC15" />
                </g>
            );
        case 'crown':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <polygon points="29,34 26,16 39,25 50,12 61,25 74,16 71,34" fill="#FACC15" />
                    <circle cx="50" cy="26" r="3" fill="#EF4444" />
                </g>
            );
        case 'wizard':
            return (
                <g stroke="#111827" strokeWidth="3.5" strokeLinejoin="round">
                    <path d="M28 36 L52 8 L72 36 Z" fill="#6D28D9" />
                    <ellipse cx="50" cy="36" rx="31" ry="6" fill="#5B21B6" />
                    <polygon points="50,19 51.8,23 56,23.5 52.8,26 53.5,30 50,28 46.5,30 47.2,26 44,23.5 48.2,23" fill="#FDE047" strokeWidth="2" />
                </g>
            );
        case 'halo':
            return (
                <ellipse
                    cx="50"
                    cy="17"
                    rx="18"
                    ry="5.5"
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="4.5"
                />
            );
        case 'ironhelm':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M24 41 C24 21, 76 21, 76 41 L71 42 L64 36 L36 36 L29 42 Z" fill="#DC2626" />
                    <path d="M35 39 L40 24 L60 24 L65 39 L58 43 L42 43 Z" fill="#FACC15" />
                    <path d="M46 24 L54 24 L53 33 L47 33 Z" fill="#B91C1C" strokeWidth="2.2" />
                </g>
            );
        case 'thorwing':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M25 39 C26 19, 74 19, 75 39 Z" fill="#94A3B8" />
                    <path d="M25 36 Q50 31 75 36" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                    <polygon points="24,35 9,15 17,28 8,28 24,39" fill="#F8FAFC" />
                    <polygon points="76,35 91,15 83,28 92,28 76,39" fill="#F8FAFC" />
                </g>
            );
        case 'caphelm':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M23 41 C24 19, 76 19, 77 41 Q50 37 23 41 Z" fill="#1D4ED8" />
                    <path d="M22 33 L15 26 L23 38 Z" fill="#FFFFFF" strokeWidth="2.4" />
                    <path d="M78 33 L85 26 L77 38 Z" fill="#FFFFFF" strokeWidth="2.4" />
                    <polygon points="50,24 52,29 57,29 53,32 54.5,37 50,34 45.5,37 47,32 43,29 48,29" fill="#FFFFFF" strokeWidth="2" />
                </g>
            );
        case 'lokihorns':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M26 37 Q50 30 74 37 L74 42 Q50 36 26 42 Z" fill="#EAB308" />
                    <path d="M34 33 C25 22, 22 8, 32 7 C29 16, 34 25, 41 32 Z" fill="#FACC15" />
                    <path d="M66 33 C75 22, 78 8, 68 7 C71 16, 66 25, 59 32 Z" fill="#FACC15" />
                </g>
            );
        case 'wolvie':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M25 38 C28 22, 72 22, 75 38 Q50 33 25 38 Z" fill="#FACC15" />
                    <polygon points="26,39 10,16 32,33" fill="#111827" />
                    <polygon points="74,39 90,16 68,33" fill="#111827" />
                </g>
            );
        case 'magneto':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <path d="M22 44 C22 17, 78 17, 78 44 L70 43 L62 34 L38 34 L30 43 Z" fill="#991B1B" />
                    <path d="M27 39 L40 31 L60 31 L73 39" fill="none" stroke="#C084FC" strokeWidth="3.5" />
                </g>
            );
        case 'panther':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinejoin="round">
                    <polygon points="27,34 29,15 41,28" fill="#1E293B" />
                    <polygon points="73,34 71,15 59,28" fill="#1E293B" />
                    <path d="M24 38 C27 22, 73 22, 76 38 Q50 32 24 38 Z" fill="#1E293B" />
                    <path d="M44 29 L50 34 L56 29" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                </g>
            );
        case 'stormcrown':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <path d="M22 39 C22 15, 78 15, 78 39 C68 31, 32 31, 22 39 Z" fill="#F8FAFC" />
                    <polygon points="50,24 54,32 49,32 52,40 44,31 49,31" fill="#FACC15" strokeWidth="2" />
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
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <rect x="29" y="45" width="18" height="12" rx="3" fill="#111827" />
                    <rect x="53" y="45" width="18" height="12" rx="3" fill="#111827" />
                    <line x1="47" y1="49" x2="53" y2="49" />
                    <line x1="33" y1="48" x2="38" y2="53" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                    <line x1="57" y1="48" x2="62" y2="53" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                </g>
            );
        case 'wink':
            return (
                <g>
                    <circle cx="38" cy="51" r="4.5" fill="#111827" />
                    <circle cx="39.5" cy="49.5" r="1.5" fill="#FFFFFF" />
                    <path d="M56 51 Q62 46 68 51" fill="none" stroke="#111827" strokeWidth="3.5" strokeLinecap="round" />
                </g>
            );
        case 'visor':
            return (
                <g stroke="#111827" strokeWidth="3">
                    <rect x="28" y="44" width="44" height="13" rx="6" fill="#06B6D4" />
                    <line x1="34" y1="50" x2="66" y2="50" stroke="#ECFEFF" strokeWidth="2.5" strokeLinecap="round" />
                </g>
            );
        case 'monocle':
            return (
                <g>
                    <circle cx="38" cy="51" r="4.5" fill="#111827" />
                    <circle cx="39.5" cy="49.5" r="1.5" fill="#FFFFFF" />
                    <circle cx="62" cy="51" r="8.5" fill="#FEF08A" fillOpacity="0.4" stroke="#111827" strokeWidth="3" />
                    <circle cx="62" cy="51" r="4" fill="#111827" />
                    <line x1="70" y1="54" x2="73" y2="66" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
                </g>
            );
        case 'three':
            return (
                <g>
                    <circle cx="36" cy="52" r="4" fill="#111827" />
                    <circle cx="50" cy="43" r="4" fill="#111827" />
                    <circle cx="64" cy="52" r="4" fill="#111827" />
                    <circle cx="37" cy="50.5" r="1.3" fill="#FFFFFF" />
                    <circle cx="51" cy="41.5" r="1.3" fill="#FFFFFF" />
                    <circle cx="65" cy="50.5" r="1.3" fill="#FFFFFF" />
                </g>
            );
        case 'starry':
            return (
                <g fill="#111827" stroke="#111827" strokeWidth="1.5" strokeLinejoin="round">
                    <polygon points="38,45 39.8,49 44,49.5 40.8,52.2 41.5,56.5 38,54.2 34.5,56.5 35.2,52.2 32,49.5 36.2,49" />
                    <polygon points="62,45 63.8,49 68,49.5 64.8,52.2 65.5,56.5 62,54.2 58.5,56.5 59.2,52.2 56,49.5 60.2,49" />
                </g>
            );
        case 'sus':
            return (
                <g stroke="#111827" strokeWidth="3.2" strokeLinecap="round">
                    <line x1="32" y1="47" x2="44" y2="49" />
                    <circle cx="38" cy="52.5" r="3" fill="#111827" stroke="none" />
                    <line x1="56" y1="49" x2="68" y2="47" />
                    <circle cx="62" cy="52.5" r="3" fill="#111827" stroke="none" />
                </g>
            );
        case 'ironlights':
            return (
                <g stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                    <polygon points="30,48 45,50 43,54 31,53" fill="#38BDF8" />
                    <polygon points="70,48 55,50 57,54 69,53" fill="#38BDF8" />
                    <line x1="34" y1="51" x2="41" y2="51.5" stroke="#E0F2FE" strokeWidth="1.5" />
                    <line x1="66" y1="51" x2="59" y2="51.5" stroke="#E0F2FE" strokeWidth="1.5" />
                </g>
            );
        case 'spidey':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <path d="M29 45 Q38 45 46 53 Q37 58 29 52 Z" fill="#FFFFFF" />
                    <path d="M71 45 Q62 45 54 53 Q63 58 71 52 Z" fill="#FFFFFF" />
                </g>
            );
        case 'rubyvisor':
            return (
                <g stroke="#111827" strokeWidth="3">
                    <rect x="27" y="45" width="46" height="11" rx="5" fill="#EF4444" />
                    <line x1="33" y1="49" x2="67" y2="49" stroke="#FECACA" strokeWidth="2.5" strokeLinecap="round" />
                </g>
            );
        case 'thunder':
            return (
                <g stroke="#111827" strokeWidth="2" strokeLinejoin="round">
                    <circle cx="38" cy="51" r="5" fill="#38BDF8" />
                    <circle cx="62" cy="51" r="5" fill="#38BDF8" />
                    <circle cx="38" cy="51" r="2.2" fill="#E0F2FE" stroke="none" />
                    <circle cx="62" cy="51" r="2.2" fill="#E0F2FE" stroke="none" />
                </g>
            );
        case 'eyepatch':
            return (
                <g>
                    <line x1="25" y1="43" x2="47" y2="57" stroke="#111827" strokeWidth="2.8" />
                    <ellipse cx="38" cy="50.5" rx="7.5" ry="6" fill="#111827" stroke="#111827" strokeWidth="2" />
                    <circle cx="62" cy="51" r="4.5" fill="#111827" />
                    <circle cx="63.5" cy="49.5" r="1.5" fill="#FFFFFF" />
                </g>
            );
        case 'mysticglow':
            return (
                <g stroke="#111827" strokeWidth="2" strokeLinejoin="round">
                    <ellipse cx="38" cy="51" rx="5.5" ry="4" fill="#FACC15" />
                    <ellipse cx="62" cy="51" rx="5.5" ry="4" fill="#FACC15" />
                    <circle cx="38" cy="51" r="1.8" fill="#FEF9C3" stroke="none" />
                    <circle cx="62" cy="51" r="1.8" fill="#FEF9C3" stroke="none" />
                </g>
            );
        default:
            return (
                <g>
                    <circle cx="38" cy="51" r="4.5" fill="#111827" />
                    <circle cx="62" cy="51" r="4.5" fill="#111827" />
                    <circle cx="39.5" cy="49.5" r="1.5" fill="#FFFFFF" />
                    <circle cx="63.5" cy="49.5" r="1.5" fill="#FFFFFF" />
                </g>
            );
    }
};

const renderGear = (gear: AvatarGear) => {
    switch (gear) {
        case 'mask':
            return (
                <path
                    d="M25 56 Q50 61 75 56 L73 72 Q50 78 27 72 Z"
                    fill="#1F2937"
                    stroke="#111827"
                    strokeWidth="3"
                    strokeLinejoin="round"
                />
            );
        case 'mustache':
            return (
                <path
                    d="M50 61 C44 56, 36 59, 32 64 C37 66, 44 65, 50 63 C56 65, 63 66, 68 64 C64 59, 56 56, 50 61 Z"
                    fill="#111827"
                />
            );
        case 'brush':
            return (
                <g transform="translate(70, 56) rotate(22)" stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                    <rect x="0" y="6" width="5" height="20" rx="2" fill="#F59E0B" />
                    <path d="M-1 6 Q2.5 -4 6 6 Z" fill="#EC4899" />
                </g>
            );
        case 'star':
            return (
                <polygon
                    points="50,76 52.8,81.5 59,82.4 54.5,86.8 55.6,93 50,90 44.4,93 45.5,86.8 41,82.4 47.2,81.5"
                    fill="#FACC15"
                    stroke="#111827"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                />
            );
        case 'earpiece':
            return (
                <g stroke="#111827" strokeWidth="2.5" strokeLinecap="round">
                    <rect x="19" y="48" width="6" height="10" rx="2" fill="#374151" />
                    <path d="M22 58 Q26 67 39 67" fill="none" />
                    <circle cx="40" cy="67" r="2.2" fill="#111827" />
                </g>
            );
        case 'bowtie':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <polygon points="36,75 50,82 36,89" fill="#EF4444" />
                    <polygon points="64,75 50,82 64,89" fill="#EF4444" />
                    <circle cx="50" cy="82" r="3.5" fill="#FCA5A5" />
                </g>
            );
        case 'scarf':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <path d="M27 74 Q50 82 73 74 L75 84 Q50 91 25 84 Z" fill="#3B82F6" />
                    <rect x="57" y="80" width="10" height="14" rx="3" fill="#2563EB" />
                </g>
            );
        case 'mjolnir':
            return (
                <g transform="translate(76, 57) rotate(-18)" stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    <rect x="-2" y="13" width="6" height="19" rx="2" fill="#78350F" />
                    <rect x="-11" y="-1" width="24" height="15" rx="3" fill="#94A3B8" />
                    <line x1="-6" y1="3" x2="8" y2="3" stroke="#E2E8F0" strokeWidth="2" />
                </g>
            );
        case 'vibshield':
            return (
                <g transform="translate(80, 79)" stroke="#111827" strokeWidth="2.4">
                    <circle cx="0" cy="0" r="14" fill="#EF4444" />
                    <circle cx="0" cy="0" r="10" fill="#FFFFFF" strokeWidth="1.5" />
                    <circle cx="0" cy="0" r="6.5" fill="#EF4444" strokeWidth="1.5" />
                    <circle cx="0" cy="0" r="3.8" fill="#2563EB" strokeWidth="1.5" />
                    <polygon points="0,-2.6 0.8,-0.8 2.7,-0.8 1.2,0.4 1.8,2.3 0,1.2 -1.8,2.3 -1.2,0.4 -2.7,-0.8 -0.8,-0.8" fill="#FFFFFF" stroke="none" />
                </g>
            );
        case 'arcreactor':
            return (
                <g stroke="#111827" strokeWidth="2.5">
                    <circle cx="50" cy="86" r="7.5" fill="#0284C7" />
                    <circle cx="50" cy="86" r="4.2" fill="#7DD3FC" strokeWidth="1.5" />
                    <circle cx="50" cy="86" r="1.8" fill="#F0F9FF" stroke="none" />
                </g>
            );
        case 'claws':
            return (
                <g stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="75,65 89,52 79,68" fill="#E2E8F0" />
                    <polygon points="78,70 94,59 81,74" fill="#E2E8F0" />
                    <polygon points="79,76 95,68 81,80" fill="#E2E8F0" />
                </g>
            );
        case 'cape':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <path d="M23 76 L13 96 L32 95 L50 82 L68 95 L87 96 L77 76 Q50 84 23 76 Z" fill="#DC2626" />
                    <circle cx="34" cy="79" r="3" fill="#FACC15" />
                    <circle cx="66" cy="79" r="3" fill="#FACC15" />
                </g>
            );
        case 'spideyweb':
            return (
                <g stroke="#111827" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M74 66 Q84 55 94 42" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
                    <path d="M74 66 Q84 55 94 42" fill="none" stroke="#111827" strokeWidth="1.8" strokeDasharray="3 3" />
                    <circle cx="50" cy="86" r="4.5" fill="#111827" />
                    <path d="M44 83 L56 89 M44 89 L56 83" stroke="#111827" strokeWidth="2" />
                </g>
            );
        case 'gauntlet':
            return (
                <g transform="translate(73, 66)" stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                    <rect x="0" y="6" width="15" height="17" rx="4" fill="#FACC15" />
                    <circle cx="4" cy="11" r="1.6" fill="#EF4444" stroke="none" />
                    <circle cx="8" cy="10" r="1.6" fill="#3B82F6" stroke="none" />
                    <circle cx="12" cy="11" r="1.6" fill="#A855F7" stroke="none" />
                    <circle cx="8" cy="16" r="2" fill="#22C55E" stroke="none" />
                </g>
            );
        case 'mysticring':
            return (
                <g transform="translate(82, 74)">
                    <circle cx="0" cy="0" r="11" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4 2" />
                    <rect x="-6.5" y="-6.5" width="13" height="13" fill="none" stroke="#FDE047" strokeWidth="2" />
                    <circle cx="0" cy="0" r="3" fill="#FDE047" />
                </g>
            );
        default:
            return null;
    }
};

export const DoodleAvatar: React.FC<{ traits: AvatarTraits }> = ({ traits }) => {
    const color = AVATAR_COLORS[traits.colorIndex]?.hex || AVATAR_COLORS[0].hex;

    return (
        <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
            {/* Shoulders / Bust */}
            <path
                d="M24 96 C24 77, 76 77, 76 96"
                fill={color}
                stroke="#111827"
                strokeWidth="4"
                strokeLinecap="round"
            />
            {/* Ears */}
            <circle cx="22" cy="52" r="7" fill={color} stroke="#111827" strokeWidth="3.5" />
            <circle cx="78" cy="52" r="7" fill={color} stroke="#111827" strokeWidth="3.5" />

            {/* Unified Rounded Mascot Head */}
            <rect
                x="23"
                y="28"
                width="54"
                height="48"
                rx="24"
                fill={color}
                stroke="#111827"
                strokeWidth="4"
            />

            {/* Soft Top Highlight */}
            <path
                d="M34 35 Q45 31 58 34"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.6"
                strokeWidth="3"
                strokeLinecap="round"
            />

            {/* Rosy Cheeks */}
            <ellipse cx="32" cy="59" rx="4.5" ry="2.5" fill="#FB7185" fillOpacity="0.45" />
            <ellipse cx="68" cy="59" rx="4.5" ry="2.5" fill="#FB7185" fillOpacity="0.45" />

            {/* Smile (hidden under full mask) */}
            {traits.gear !== 'mask' && (
                <path
                    d="M42 63 Q50 69 58 63"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                />
            )}

            {renderEyes(traits.eyes)}
            {renderGear(traits.gear)}
            {renderHat(traits.hat, color)}
        </svg>
    );
};

export const AVATARS: AvatarPreset[] = PRESET_DEFS.map(def => ({
    id: def.id,
    name: def.name,
    color: AVATAR_COLORS[def.traits.colorIndex].hex,
    image: def.image,
    traits: def.traits,
    component: def.image ? (
        <img
            src={def.image}
            alt={def.name}
            className="w-full h-full object-contain select-none pointer-events-none"
            loading="eager"
        />
    ) : (
        <DoodleAvatar traits={def.traits} />
    )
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
