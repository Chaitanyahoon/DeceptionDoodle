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
    'ironhelm',
    'thorwing',
    'caphelm',
    'lokihorns',
    'wolvie',
    'magneto',
    'panther',
    'stormcrown',
    'hulkhair',
    'batcowl',
    'supercurl'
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
    { id: 'iron-hero', name: 'Iron Tech', traits: { colorIndex: 10, hat: 'ironhelm', eyes: 'ironlights', gear: 'arcreactor' } },
    { id: 'thunder-god', name: 'Thunder', traits: { colorIndex: 1, hat: 'thorwing', eyes: 'thunder', gear: 'mjolnir' } },
    { id: 'star-captain', name: 'Captain', traits: { colorIndex: 11, hat: 'caphelm', eyes: 'happy', gear: 'vibshield' } },
    { id: 'gamma-smash', name: 'Gamma', traits: { colorIndex: 12, hat: 'hulkhair', eyes: 'sus', gear: 'gauntlet' } },
    { id: 'web-slinger', name: 'Webhead', traits: { colorIndex: 10, hat: 'none', eyes: 'spidey', gear: 'spideyweb' } },
    { id: 'feral-x', name: 'Claw X', traits: { colorIndex: 0, hat: 'wolvie', eyes: 'sus', gear: 'claws' } },
    { id: 'optic-x', name: 'Optic X', traits: { colorIndex: 11, hat: 'none', eyes: 'rubyvisor', gear: 'cape' } },
    { id: 'panther-king', name: 'Panther', traits: { colorIndex: 13, hat: 'panther', eyes: 'ironlights', gear: 'claws' } },
    { id: 'trickster', name: 'Trickster', traits: { colorIndex: 12, hat: 'lokihorns', eyes: 'wink', gear: 'cape' } },
    { id: 'mystic-sorcerer', name: 'Sorcerer', traits: { colorIndex: 11, hat: 'stormcrown', eyes: 'mysticglow', gear: 'mysticring' } },
    { id: 'magnet-master', name: 'Magnet X', traits: { colorIndex: 10, hat: 'magneto', eyes: 'sus', gear: 'cape' } },
    { id: 'arrow-archer', name: 'Archer', traits: { colorIndex: 2, hat: 'none', eyes: 'shades', gear: 'bow' } },
    { id: 'bat-knight', name: 'Bat Knight', traits: { colorIndex: 13, hat: 'batcowl', eyes: 'spidey', gear: 'batcrest' } },
    { id: 'super-hero', name: 'Super Hero', traits: { colorIndex: 11, hat: 'supercurl', eyes: 'heatvision', gear: 'supercrest' } }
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

const renderHat = (hat: AvatarHat) => {
    switch (hat) {
        case 'ironhelm':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    {/* Red helmet outer dome & temple/cheek armor */}
                    <path d="M22 46 C22 18, 78 18, 78 46 L72 45 L67 34 L33 34 L28 45 Z" fill="#DC2626" />
                    <path d="M22 46 L29 46 L29 66 L24 63 Z" fill="#DC2626" />
                    <path d="M78 46 L71 46 L71 66 L76 63 Z" fill="#DC2626" />
                    {/* Gold upper faceplate brow & nose bridge (eyes stay open) */}
                    <path d="M29 45 L33 23 L46 23 L47 33 L53 33 L54 23 L67 23 L71 45 L53 45 L53 57 L47 57 L47 45 Z" fill="#FACC15" />
                    {/* Gold chin & jaw faceplate */}
                    <path d="M29 57 L71 57 L67 72 L58 76 L42 76 L33 72 Z" fill="#FACC15" />
                    {/* Red forehead crest & jaw seam */}
                    <path d="M46 21 L54 21 L53 33 L47 33 Z" fill="#B91C1C" strokeWidth="2.2" />
                    <path d="M39 67 L45 64 L55 64 L61 67" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M35 28 L42 26" stroke="#FEF9C3" strokeWidth="2" strokeLinecap="round" />
                </g>
            );
        case 'thorwing':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <path d="M24 40 C25 18, 75 18, 76 40 Z" fill="#94A3B8" />
                    <path d="M24 37 Q50 31 76 37" fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
                    <polygon points="46,24 50,19 54,24 50,30" fill="#E2E8F0" strokeWidth="2" />
                    <polygon points="24,36 5,11 16,25 6,29 24,40" fill="#F8FAFC" />
                    <polygon points="76,36 95,11 84,25 94,29 76,40" fill="#F8FAFC" />
                </g>
            );
        case 'hulkhair':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <path d="M24 38 L22 25 L32 28 L35 16 L45 24 L52 13 L59 24 L69 17 L71 28 L79 26 L76 38 Q50 32 24 38 Z" fill="#1F2937" />
                </g>
            );
        case 'caphelm':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <path d="M23 42 C24 19, 76 19, 77 42 Q50 37 23 42 Z" fill="#1D4ED8" />
                    <path d="M23 33 L11 24 L17 34 L23 39 Z" fill="#FFFFFF" strokeWidth="2.4" />
                    <path d="M77 33 L89 24 L83 34 L77 39 Z" fill="#FFFFFF" strokeWidth="2.4" />
                    <path d="M45 36 L50 23 L55 36" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
                    <line x1="46.5" y1="32.5" x2="53.5" y2="32.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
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
        case 'batcowl':
            return (
                <g stroke="#111827" strokeWidth="3" strokeLinejoin="round">
                    <polygon points="24,38 22,10 38,28" fill="#1E293B" />
                    <polygon points="76,38 78,10 62,28" fill="#1E293B" />
                    <path d="M22 46 C22 22, 78 22, 78 46 L72 45 L55 43 L50 54 L45 43 L28 45 Z" fill="#1E293B" />
                </g>
            );
        case 'supercurl':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <path d="M22 42 C21 20, 79 20, 78 42 Q64 31 50 33 Q36 31 22 42 Z" fill="#0F172A" />
                    <path d="M50 31 C56 36, 49 44, 43 40" fill="none" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" />
                    <path d="M33 27 Q42 24 49 26" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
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
        case 'heatvision':
            return (
                <g stroke="#991B1B" strokeWidth="2" strokeLinejoin="round">
                    <circle cx="38" cy="51" r="5" fill="#EF4444" />
                    <circle cx="62" cy="51" r="5" fill="#EF4444" />
                    <circle cx="38" cy="51" r="2.2" fill="#FEF08A" stroke="none" />
                    <circle cx="62" cy="51" r="2.2" fill="#FEF08A" stroke="none" />
                    <line x1="29" y1="53" x2="36" y2="51" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
                    <line x1="64" y1="51" x2="71" y2="53" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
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
        case 'mjolnir':
            return (
                <g transform="translate(76, 56) rotate(-18)" stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Leather wrist loop & wrapped handle */}
                    <path d="M0 30 Q-4 37 2 37 Q6 37 2 30" fill="none" stroke="#78350F" strokeWidth="2.4" />
                    <rect x="-2" y="13" width="6" height="18" rx="2" fill="#78350F" />
                    <line x1="-2" y1="19" x2="4" y2="19" stroke="#451A03" strokeWidth="2" />
                    <line x1="-2" y1="25" x2="4" y2="25" stroke="#451A03" strokeWidth="2" />
                    {/* Beveled Mjolnir head */}
                    <polygon points="-11,0 13,0 15,3 15,12 13,15 -11,15 -13,12 -13,3" fill="#94A3B8" />
                    <rect x="-9" y="2" width="20" height="5" rx="1.5" fill="#CBD5E1" stroke="none" />
                    <path d="M-4 6 L4 6 M0 4 L0 11" stroke="#475569" strokeWidth="1.8" />
                </g>
            );
        case 'vibshield':
            return (
                <g transform="translate(80, 78)" stroke="#111827" strokeWidth="2.4">
                    <circle cx="0" cy="0" r="15" fill="#EF4444" />
                    <circle cx="0" cy="0" r="11" fill="#FFFFFF" strokeWidth="1.5" />
                    <circle cx="0" cy="0" r="7.5" fill="#EF4444" strokeWidth="1.5" />
                    <circle cx="0" cy="0" r="4.5" fill="#2563EB" strokeWidth="1.5" />
                    <polygon points="0,-3.2 0.9,-1 3.2,-1 1.4,0.4 2.1,2.7 0,1.4 -2.1,2.7 -1.4,0.4 -3.2,-1 -0.9,-1" fill="#FFFFFF" stroke="none" />
                </g>
            );
        case 'arcreactor':
            return (
                <g stroke="#111827" strokeWidth="2.4">
                    <circle cx="50" cy="86" r="8.5" fill="#1E293B" />
                    <circle cx="50" cy="86" r="6" fill="#0284C7" strokeWidth="1.5" />
                    <polygon points="46,84 54,84 50,90.5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.2" />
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
        case 'bow':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M77 52 Q94 72 77 92" fill="none" stroke="#7C3AED" strokeWidth="4" />
                    <line x1="77" y1="52" x2="77" y2="92" stroke="#E5E7EB" strokeWidth="1.6" />
                    <line x1="70" y1="72" x2="92" y2="72" stroke="#94A3B8" strokeWidth="2.5" />
                    <polygon points="90,69 96,72 90,75" fill="#CBD5E1" />
                </g>
            );
        case 'batarang':
            return (
                <g transform="translate(80, 72) rotate(-22)" stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                    <path d="M-13,-3 Q-6,-7 0,-2 Q6,-7 13,-3 Q8,1 3,0 L0,5 L-3,0 Q-8,1 -13,-3 Z" fill="#1E293B" />
                </g>
            );
        case 'batcrest':
            return (
                <g stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                    <ellipse cx="50" cy="87" rx="11" ry="6.8" fill="#FACC15" />
                    <path d="M41 86 Q44 83 47 86 L50 83 L53 86 Q56 83 59 86 Q55 88 52 87 L50 91 L48 87 Q45 88 41 86 Z" fill="#111827" strokeWidth="1.2" />
                </g>
            );
        case 'supercrest':
            return (
                <g stroke="#DC2626" strokeWidth="2.4" strokeLinejoin="round">
                    <polygon points="41,81 59,81 62,86 50,94 38,86" fill="#FACC15" />
                    <path d="M54 83.5 C48 82.5, 45 85.5, 50 87 C55 88.5, 52 91, 46 90" fill="none" stroke="#DC2626" strokeWidth="2.3" strokeLinecap="round" />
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

            {/* Smile (hidden under Iron Man gold faceplate jaw) */}
            {traits.hat !== 'ironhelm' && (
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
            {renderHat(traits.hat)}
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
