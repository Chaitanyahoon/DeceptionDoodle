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
    { id: 'thunder-god', name: 'Thunder', traits: { colorIndex: 13, hat: 'thorwing', eyes: 'thunder', gear: 'mjolnir' } },
    { id: 'star-captain', name: 'Captain', traits: { colorIndex: 11, hat: 'caphelm', eyes: 'happy', gear: 'vibshield' } },
    { id: 'gamma-smash', name: 'Gamma', traits: { colorIndex: 12, hat: 'hulkhair', eyes: 'sus', gear: 'gauntlet' } },
    { id: 'web-slinger', name: 'Webhead', traits: { colorIndex: 10, hat: 'spideymask', eyes: 'spidey', gear: 'spideyweb' } },
    { id: 'feral-x', name: 'Claw X', traits: { colorIndex: 0, hat: 'wolvie', eyes: 'sus', gear: 'claws' } },
    { id: 'optic-x', name: 'Optic X', traits: { colorIndex: 11, hat: 'herohair', eyes: 'rubyvisor', gear: 'cape' } },
    { id: 'panther-king', name: 'Panther', traits: { colorIndex: 13, hat: 'panther', eyes: 'ironlights', gear: 'claws' } },
    { id: 'trickster', name: 'Trickster', traits: { colorIndex: 3, hat: 'lokihorns', eyes: 'wink', gear: 'cape' } },
    { id: 'mystic-sorcerer', name: 'Sorcerer', traits: { colorIndex: 11, hat: 'stormcrown', eyes: 'mysticglow', gear: 'mysticring' } },
    { id: 'magnet-master', name: 'Magnet X', traits: { colorIndex: 10, hat: 'magneto', eyes: 'sus', gear: 'cape' } },
    { id: 'arrow-archer', name: 'Archer', traits: { colorIndex: 2, hat: 'herohair', eyes: 'shades', gear: 'bow' } },
    { id: 'bat-knight', name: 'Bat Knight', traits: { colorIndex: 13, hat: 'batcowl', eyes: 'spidey', gear: 'batcrest' } },
    { id: 'super-hero', name: 'Super Hero', traits: { colorIndex: 11, hat: 'supercurl', eyes: 'heatvision', gear: 'supercrest' } }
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
    'magneto'
]);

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

/**
 * Full-head base layer drawn underneath eyes (e.g. Spider-Man web grid, Panther seams, Iron helmet ear-pods).
 */
const renderMaskBase = (hat: AvatarHat, uid: string) => {
    switch (hat) {
        case 'spideymask':
            return (
                <g>
                    {/* Subtle web lines radiating from nose bridge across mask */}
                    <g stroke="#111827" strokeWidth="1.35" strokeOpacity="0.55" fill="none">
                        <line x1="50" y1="53" x2="50" y2="26" />
                        <line x1="50" y1="53" x2="34" y2="28" />
                        <line x1="50" y1="53" x2="66" y2="28" />
                        <line x1="50" y1="53" x2="26" y2="41" />
                        <line x1="50" y1="53" x2="74" y2="41" />
                        <line x1="50" y1="53" x2="27" y2="61" />
                        <line x1="50" y1="53" x2="73" y2="61" />
                        <line x1="50" y1="53" x2="38" y2="72" />
                        <line x1="50" y1="53" x2="62" y2="72" />
                        <line x1="50" y1="53" x2="50" y2="73" />
                        <path d="M34 40 Q50 36 66 40" />
                        <path d="M29 33 Q50 28 71 33" />
                        <path d="M34 65 Q50 61 66 65" />
                    </g>
                </g>
            );
        case 'panther':
            return (
                <g>
                    <path
                        d="M27 39 L40 42 L45 48 M73 39 L60 42 L55 48 M33 61 L44 58 L50 66 L56 58 L67 61"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="1.6"
                        strokeOpacity="0.6"
                        strokeLinecap="round"
                    />
                    <path d="M35 33 Q50 28 65 33" fill="none" stroke={`url(#${uid}-purpleGlow)`} strokeWidth="2.2" strokeLinecap="round" />
                </g>
            );
        default:
            return null;
    }
};

const renderHat = (hat: AvatarHat, uid: string) => {
    switch (hat) {
        case 'ironhelm':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Armored crimson-steel neck gorget bridging helmet smoothly to chestplate */}
                    <path d="M35 69 Q50 75 65 69 L64 78 Q50 82 36 78 Z" fill="#7F1D1D" strokeWidth="2.2" />

                    {/* Swept metallic temple ear-guards */}
                    <polygon points="19.5,44 24,38 25,60 20.5,56" fill={`url(#${uid}-imRed)`} />
                    <polygon points="80.5,44 76,38 75,60 79.5,56" fill={`url(#${uid}-imRed)`} />
                    <line x1="22" y1="45" x2="22" y2="55" stroke="#CBD5E1" strokeWidth="1.7" strokeLinecap="round" />
                    <line x1="78" y1="45" x2="78" y2="55" stroke="#CBD5E1" strokeWidth="1.7" strokeLinecap="round" />

                    {/* Generous sculpted crimson Mark-VII helmet dome (clear 11px crown above brow) */}
                    <path
                        fill={`url(#${uid}-imRed)`}
                        d="M23 48 C23 13, 77 13, 77 48 L74 63 C71 71, 61 74.5, 50 74.5 C39 74.5, 29 71, 26 63 Z"
                    />

                    {/* Sculpted diamond-tapered champagne-gold faceplate */}
                    <path
                        fill={`url(#${uid}-imGold)`}
                        strokeWidth="2.1"
                        d="M35 28 Q40 24.5 45.5 27 L47.5 34 L52.5 34 L54.5 27 Q60 24.5 65 28 L69 43 L65 53.5 L59 57.5 L57 68 L52.5 71.5 L47.5 71.5 L43 68 L41 57.5 L35 53.5 L31 43 Z"
                    />

                    {/* Recessed dark titanium eye sockets cleanly behind Arc Eyes */}
                    <polygon points="32.5,44.5 46.5,48 45,54 33.5,51.5" fill="#0F172A" stroke="#111827" strokeWidth="1.8" />
                    <polygon points="67.5,44.5 53.5,48 55,54 66.5,51.5" fill="#0F172A" stroke="#111827" strokeWidth="1.8" />

                    {/* Subtle armor plane bevels & clean horizontal Tony Stark jaw vent */}
                    <path d="M32.5 43 L46.5 47 M67.5 43 L53.5 47" fill="none" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" />
                    <path d="M40.5 58 L44 61.5 M59.5 58 L56 61.5" fill="none" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="43" y1="64.5" x2="57" y2="64.5" stroke="#111827" strokeWidth="2.2" strokeLinecap="round" />
                    <line x1="45" y1="68.8" x2="55" y2="68.8" stroke="#92400E" strokeWidth="1.4" strokeLinecap="round" />

                    {/* Glossy highlights neatly inside crimson dome & center gold brow */}
                    <path d="M35 25.5 Q45 23 55 24" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeOpacity="0.5" strokeLinecap="round" />
                    <path d="M48 45 L52 45 L51 55 L49 55 Z" fill="#FEF9C3" fillOpacity="0.45" stroke="none" />
                </g>
            );
        case 'thorwing':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    {/* Golden Asgardian hair flowing below helmet */}
                    <path d="M25 40 Q18 55 24 67 L29 61 Q26 52 29 41 Z" fill="#FACC15" />
                    <path d="M75 40 Q82 55 76 67 L71 61 Q74 52 71 41 Z" fill="#FACC15" />
                    {/* Brushed steel Asgardian dome */}
                    <path d="M24 41 C25 18, 75 18, 76 41 Q50 35 24 41 Z" fill={`url(#${uid}-uruSteel)`} />
                    {/* Nordic central ridge & brow rim */}
                    <path d="M46 21 L54 21 L53 37 L47 37 Z" fill="#E2E8F0" strokeWidth="2.2" />
                    <path d="M24 38 Q50 33 76 38" fill="none" stroke="#E2E8F0" strokeWidth="2.6" />
                    {/* 3-plume swept silver side wings */}
                    <path d="M24 37 L6 14 L18 22 L8 25 L20 30 L10 34 L25 40 Z" fill="#F8FAFC" />
                    <path d="M76 37 L94 14 L82 22 L92 25 L80 30 L90 34 L75 40 Z" fill="#F8FAFC" />
                    {/* Specular metal highlight */}
                    <path d="M33 26 Q40 22 45 23" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.7" strokeLinecap="round" />
                </g>
            );
        case 'caphelm':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    {/* Royal cobalt cowl covering top, ears & framing chin strap */}
                    <path d="M24 58 C23 19, 77 19, 76 58 L71 57 L68 41 Q50 38 32 41 L29 57 Z" fill={`url(#${uid}-capBlue)`} />
                    <path d="M27 58 Q33 72 44 73" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
                    <path d="M73 58 Q67 72 56 73" fill="none" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
                    {/* Temple silver-white wings */}
                    <path d="M24 34 L10 22 L18 31 L11 35 L24 40 Z" fill="#FFFFFF" strokeWidth="2.2" />
                    <path d="M76 34 L90 22 L82 31 L89 35 L76 40 Z" fill="#FFFFFF" strokeWidth="2.2" />
                    {/* Solid geometric white 'A' forehead emblem */}
                    <polygon points="50,22 56,36 53,36 51.6,32.5 48.4,32.5 47,36 44,36" fill="#FFFFFF" stroke="none" />
                    <polygon points="50,26 49,30 51,30" fill="#1D4ED8" stroke="none" />
                </g>
            );
        case 'spideymask':
            return (
                <path
                    d="M34 31 Q46 26 60 29"
                    fill="none"
                    stroke="#FCA5A5"
                    strokeWidth="2.2"
                    strokeOpacity="0.55"
                    strokeLinecap="round"
                />
            );
        case 'hulkhair':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <path
                        d="M24 39 L22 25 L31 28 L35 16 L45 24 L52 13 L59 24 L69 17 L71 28 L78 26 L76 39 Q50 33 24 39 Z"
                        fill="#1F2937"
                    />
                    <path d="M37 42 Q50 45 63 42" fill="none" stroke="#14532D" strokeWidth="2.2" strokeLinecap="round" />
                </g>
            );
        case 'lokihorns':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    {/* Slick dark hair below horned circlet */}
                    <path d="M25 40 Q38 34 50 37 Q62 34 75 40 L74 33 Q50 26 26 33 Z" fill="#111827" />
                    {/* Sculpted Asgardian gold crown & towering curved horns */}
                    <path d="M25 36 Q50 29 75 36 L75 41 Q50 35 25 41 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M35 33 C25 22, 21 6, 33 5 C28 15, 34 25, 42 32 Z" fill={`url(#${uid}-imGold)`} />
                    <path d="M65 33 C75 22, 79 6, 67 5 C72 15, 66 25, 58 32 Z" fill={`url(#${uid}-imGold)`} />
                </g>
            );
        case 'wolvie':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <path d="M25 45 C25 20, 75 20, 75 45 L69 44 Q50 38 31 44 Z" fill={`url(#${uid}-imGold)`} />
                    <polygon points="27,44 9,15 35,36" fill="#111827" />
                    <polygon points="73,44 91,15 65,36" fill="#111827" />
                </g>
            );
        case 'magneto':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <path
                        d="M23 58 C22 18, 78 18, 77 58 L71 57 L68 41 L55 37 L50 44 L45 37 L32 41 L29 57 Z"
                        fill={`url(#${uid}-imRed)`}
                    />
                    <path d="M27 39 L44 33 L50 39 L56 33 L73 39" fill="none" stroke="#C084FC" strokeWidth="3.2" />
                    <circle cx="23.5" cy="50" r="3.5" fill="#9333EA" />
                    <circle cx="76.5" cy="50" r="3.5" fill="#9333EA" />
                </g>
            );
        case 'panther':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <polygon points="28,34 29,14 42,27" fill={`url(#${uid}-batDark)`} />
                    <polygon points="72,34 71,14 58,27" fill={`url(#${uid}-batDark)`} />
                    <path d="M28 31 Q50 25 72 31" fill="none" stroke="#A855F7" strokeWidth="2" strokeOpacity="0.8" />
                </g>
            );
        case 'stormcrown':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Sorcerer dark swept hair with signature silver temple streaks */}
                    <path d="M24 42 C24 19, 76 19, 76 42 Q63 32 50 35 Q37 32 24 42 Z" fill="#1E293B" />
                    <path d="M24 42 C24 32, 31 28, 36 33 L31 40 Z" fill="#E2E8F0" strokeWidth="1.8" />
                    <path d="M76 42 C76 32, 69 28, 64 33 L69 40 Z" fill="#E2E8F0" strokeWidth="1.8" />
                </g>
            );
        case 'batcowl':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    {/* Tall sharp bat ears */}
                    <polygon points="27,36 25,7 40,27" fill={`url(#${uid}-batDark)`} />
                    <polygon points="73,36 75,7 60,27" fill={`url(#${uid}-batDark)`} />
                    {/* Sculpted tactical cowl wrapping cheeks & pointed nose bridge over open jaw */}
                    <path
                        d="M24 58 C23 21, 77 21, 76 58 L70 57 L68 42 L53 45 L50 56 L47 45 L32 42 L30 57 Z"
                        fill={`url(#${uid}-batDark)`}
                    />
                    <path d="M35 28 Q50 24 65 28" fill="none" stroke="#64748B" strokeWidth="1.8" strokeOpacity="0.6" strokeLinecap="round" />
                </g>
            );
        case 'supercurl':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Parted blue-black hero hair & iconic forehead S-curl */}
                    <path d="M24 42 C23 19, 77 19, 76 42 Q63 30 50 33 Q37 30 24 42 Z" fill="#0F172A" />
                    <path d="M49 31 C57 35, 50 43, 43 39" fill="none" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" />
                    <path d="M34 26 Q43 23 52 25" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
                </g>
            );
        case 'herohair':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    {/* Swept textured hero hair */}
                    <path d="M24 41 C24 19, 76 19, 76 41 L69 34 L58 31 L48 36 L35 32 Z" fill="#451A03" />
                    <path d="M35 26 Q48 22 61 26" fill="none" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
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
                <g stroke="#0284C7" strokeWidth="1.2" strokeLinejoin="round">
                    <polygon points="32.5,44.5 46.5,48 45,54 33.5,51.5" fill="#38BDF8" />
                    <polygon points="67.5,44.5 53.5,48 55,54 66.5,51.5" fill="#38BDF8" />
                    <polygon points="34.5,46.2 44.5,48.8 43.8,52.2 35,50.5" fill="#FFFFFF" stroke="none" />
                    <polygon points="65.5,46.2 55.5,48.8 56.2,52.2 65,50.5" fill="#FFFFFF" stroke="none" />
                </g>
            );
        case 'spidey':
            return (
                <g stroke="#111827" strokeWidth="2.8" strokeLinejoin="round">
                    <path d="M31 44 Q40 45 47 52 Q38 57 31 51 Z" fill="#FFFFFF" />
                    <path d="M69 44 Q60 45 53 52 Q62 57 69 51 Z" fill="#FFFFFF" />
                </g>
            );
        case 'rubyvisor':
            return (
                <g stroke="#111827" strokeWidth="2.8">
                    <rect x="27" y="44" width="46" height="11" rx="4.5" fill="#DC2626" />
                    <rect x="30" y="46.5" width="40" height="4" rx="2" fill="#FCA5A5" stroke="none" opacity="0.8" />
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
                <g stroke="#991B1B" strokeWidth="1.8" strokeLinejoin="round">
                    <circle cx="39" cy="50" r="4.6" fill="#EF4444" />
                    <circle cx="61" cy="50" r="4.6" fill="#EF4444" />
                    <circle cx="39" cy="50" r="2" fill="#FEF08A" stroke="none" />
                    <circle cx="61" cy="50" r="2" fill="#FEF08A" stroke="none" />
                    <line x1="30" y1="52" x2="36" y2="50" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="64" y1="50" x2="70" y2="52" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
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

const renderGear = (gear: AvatarGear, uid: string) => {
    switch (gear) {
        case 'mjolnir':
            return (
                <g transform="translate(80, 62) rotate(-18)" stroke="#111827" strokeWidth="2.5" strokeLinejoin="round">
                    {/* Swinging leather strap & cord-wrapped grip */}
                    <path d="M0 32 Q-5 39 1 39 Q6 39 2 32" fill="none" stroke="#78350F" strokeWidth="2.3" />
                    <rect x="-3" y="13" width="6.5" height="20" rx="2" fill="#78350F" />
                    <line x1="-3" y1="19" x2="3.5" y2="19" stroke="#451A03" strokeWidth="1.8" />
                    <line x1="-3" y1="25" x2="3.5" y2="25" stroke="#451A03" strokeWidth="1.8" />
                    <rect x="-4" y="31" width="8.5" height="3.5" rx="1.5" fill="#94A3B8" strokeWidth="1.8" />
                    {/* Chunky beveled Uru hammer head */}
                    <polygon points="-13,-3 13,-3 16,1 16,12 13,16 -13,16 -16,12 -16,1" fill={`url(#${uid}-uruSteel)`} />
                    <polygon points="-11,-1 11,-1 13,2 -13,2" fill="#F1F5F9" stroke="none" opacity="0.85" />
                    {/* Carved Nordic Triquetra runic line */}
                    <path d="M-5 8 L5 8 M0 4 L0 12" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
                </g>
            );
        case 'vibshield':
            return (
                <g transform="translate(80, 77)" stroke="#111827" strokeWidth="2.4">
                    <circle cx="0" cy="0" r="17" fill="#DC2626" />
                    <circle cx="0" cy="0" r="12.5" fill="#F8FAFC" strokeWidth="1.4" />
                    <circle cx="0" cy="0" r="8.5" fill="#DC2626" strokeWidth="1.4" />
                    <circle cx="0" cy="0" r="5" fill="#1D4ED8" strokeWidth="1.4" />
                    <polygon points="0,-3.8 1.1,-1.2 3.8,-1.2 1.6,0.5 2.4,3.2 0,1.6 -2.4,3.2 -1.6,0.5 -3.8,-1.2 -1.1,-1.2" fill="#FFFFFF" stroke="none" />
                    <path d="M-11 -9 Q0 -15 11 -9" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.45" strokeLinecap="round" />
                </g>
            );
        case 'arcreactor':
            return (
                <g stroke="#111827" strokeWidth="2.3" strokeLinejoin="round">
                    {/* Heroic broad Mark-VII armored shoulder pauldrons & chestplate */}
                    <path d="M13 99 L17 78 L34 73 L50 77 L66 73 L83 78 L87 99 Z" fill={`url(#${uid}-imRed)`} />
                    {/* Sculpted gold shoulder trim & torso armor ribbing */}
                    <polygon points="21,80 39,81 36,89 19,88" fill={`url(#${uid}-imGold)`} strokeWidth="1.8" />
                    <polygon points="79,80 61,81 64,89 81,88" fill={`url(#${uid}-imGold)`} strokeWidth="1.8" />
                    <path d="M35 89 L42 98 M65 89 L58 98" fill="none" stroke="#7F1D1D" strokeWidth="2" strokeLinecap="round" />
                    {/* Titanium bezel & glowing hexagonal/triangular Arc Reactor */}
                    <circle cx="50" cy="87" r="9.5" fill="#1E293B" />
                    <circle cx="50" cy="87" r="7" fill="#0284C7" stroke="#38BDF8" strokeWidth="1.5" />
                    <polygon points="45,84.2 55,84.2 50,92" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.2" />
                </g>
            );
        case 'claws':
            return (
                <g stroke="#111827" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="73,66 90,50 78,69" fill={`url(#${uid}-uruSteel)`} />
                    <polygon points="77,72 95,58 81,76" fill={`url(#${uid}-uruSteel)`} />
                    <polygon points="78,79 96,68 82,83" fill={`url(#${uid}-uruSteel)`} />
                </g>
            );
        case 'cape':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinejoin="round">
                    <path d="M22 76 L11 98 L31 97 L50 84 L69 97 L89 98 L78 76 Q50 85 22 76 Z" fill={`url(#${uid}-imRed)`} />
                    <circle cx="32" cy="79" r="3.4" fill={`url(#${uid}-imGold)`} />
                    <circle cx="68" cy="79" r="3.4" fill={`url(#${uid}-imGold)`} />
                </g>
            );
        case 'spideyweb':
            return (
                <g stroke="#111827" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M74 66 Q84 54 94 40" fill="none" stroke="#FFFFFF" strokeWidth="3.8" />
                    <path d="M74 66 Q84 54 94 40" fill="none" stroke="#111827" strokeWidth="1.8" strokeDasharray="3 3" />
                    {/* Crisp chest spider silhouette */}
                    <ellipse cx="50" cy="86" rx="3.4" ry="4.6" fill="#111827" />
                    <path d="M43 82 L48 85 M42 86 L47 86 M43 90 L48 87 M57 82 L52 85 M58 86 L53 86 M57 90 L52 87" stroke="#111827" strokeWidth="1.8" />
                </g>
            );
        case 'gauntlet':
            return (
                <g transform="translate(73, 64)" stroke="#111827" strokeWidth="2.4" strokeLinejoin="round">
                    <rect x="0" y="6" width="16" height="18" rx="4.5" fill={`url(#${uid}-imGold)`} />
                    <circle cx="4.2" cy="11.5" r="1.7" fill="#EF4444" stroke="none" />
                    <circle cx="8" cy="10.2" r="1.7" fill="#3B82F6" stroke="none" />
                    <circle cx="11.8" cy="11.5" r="1.7" fill="#A855F7" stroke="none" />
                    <circle cx="8" cy="17" r="2.2" fill="#22C55E" stroke="none" />
                </g>
            );
        case 'mysticring':
            return (
                <g>
                    {/* High Cloak of Levitation collar trim & Eye of Agamotto amulet */}
                    <polygon points="34,74 39,81 50,76 61,81 66,74" fill="#B91C1C" stroke="#111827" strokeWidth="2" strokeLinejoin="round" />
                    <circle cx="50" cy="86" r="5" fill={`url(#${uid}-imGold)`} stroke="#111827" strokeWidth="2" />
                    <ellipse cx="50" cy="86" rx="2.4" ry="1.4" fill="#22C55E" stroke="#111827" strokeWidth="1" />
                    {/* Spinning Eldritch Mandala disc */}
                    <g transform="translate(82, 73)">
                        <circle cx="0" cy="0" r="12" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4 2" />
                        <rect x="-7" y="-7" width="14" height="14" fill="none" stroke="#FDE047" strokeWidth="2" />
                        <circle cx="0" cy="0" r="3.2" fill="#FDE047" />
                    </g>
                </g>
            );
        case 'bow':
            return (
                <g stroke="#111827" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M77 50 Q96 71 77 92" fill="none" stroke="#7C3AED" strokeWidth="4.2" />
                    <line x1="77" y1="50" x2="77" y2="92" stroke="#E5E7EB" strokeWidth="1.6" />
                    <line x1="69" y1="71" x2="93" y2="71" stroke="#94A3B8" strokeWidth="2.6" />
                    <polygon points="90,68 97,71 90,74" fill="#CBD5E1" />
                </g>
            );
        case 'batarang':
            return (
                <g transform="translate(81, 72) rotate(-20)" stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                    <path d="M-15,-3 Q-7,-8 0,-2 Q7,-8 15,-3 Q9,2 3.5,0.5 L0,6 L-3.5,0.5 Q-9,2 -15,-3 Z" fill={`url(#${uid}-batDark)`} />
                </g>
            );
        case 'batcrest':
            return (
                <g stroke="#111827" strokeWidth="2.2" strokeLinejoin="round">
                    <ellipse cx="50" cy="87" rx="12" ry="7" fill={`url(#${uid}-imGold)`} />
                    <path d="M40 86 Q44 82.5 47 85.5 L50 82 L53 85.5 Q56 82.5 60 86 Q55.5 88.5 52 87 L50 91.5 L48 87 Q44.5 88.5 40 86 Z" fill="#111827" strokeWidth="1.1" />
                </g>
            );
        case 'supercrest':
            return (
                <g>
                    <path d="M22 76 L35 81 L50 75 L65 81 L78 76" fill="none" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
                    <g stroke="#DC2626" strokeWidth="2.5" strokeLinejoin="round">
                        <polygon points="40,80 60,80 63,86 50,95 37,86" fill={`url(#${uid}-imGold)`} />
                        <path d="M54.5 83 C48 82, 44.5 85.5, 50 87 C55.5 88.5, 52 91.5, 45.5 90" fill="none" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
                    </g>
                </g>
            );
        default:
            return null;
    }
};

export const DoodleAvatar: React.FC<{ traits: AvatarTraits }> = ({ traits }) => {
    const uid = useId().replace(/:/g, '');
    const suitColor = AVATAR_COLORS[traits.colorIndex]?.hex || AVATAR_COLORS[0].hex;

    const getHeadFill = (): string => {
        if (traits.hat === 'ironhelm') return '#0F172A';
        if (traits.hat === 'spideymask') return `url(#${uid}-imRed)`;
        if (traits.hat === 'panther') return `url(#${uid}-batDark)`;
        if (traits.hat === 'hulkhair' || traits.colorIndex === 12) return '#22C55E';
        if (traits.hat === 'none') return suitColor;
        return '#FAD6B8';
    };

    const headFill = getHeadFill();
    const showEars = !COVERED_EAR_HATS.has(traits.hat);
    const showHumanMouth = !FULL_MASK_HATS.has(traits.hat);
    const showCheeks = traits.hat === 'none';

    return (
        <svg viewBox="0 0 100 100" className="w-full h-full select-none" aria-hidden="true">
            <defs>
                <linearGradient id={`${uid}-imRed`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#EF4444" />
                    <stop offset="100%" stopColor="#991B1B" />
                </linearGradient>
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

            {/* Heroic Suit Bust / Shoulders */}
            <path
                d="M19 99 C19 73, 81 73, 81 99 Z"
                fill={suitColor}
                stroke="#111827"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M35 76 L50 83 L65 76" fill="none" stroke="#111827" strokeWidth="2.2" strokeOpacity="0.35" strokeLinecap="round" />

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

            {/* Confident Comic Smile */}
            {showHumanMouth && (
                <path
                    d="M43 61 Q50 66 57 61"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            )}

            {renderMaskBase(traits.hat, uid)}
            {traits.hat === 'ironhelm' ? (
                <>
                    {renderHat(traits.hat, uid)}
                    {renderEyes(traits.eyes)}
                </>
            ) : (
                <>
                    {renderEyes(traits.eyes)}
                    {renderHat(traits.hat, uid)}
                </>
            )}
            {renderGear(traits.gear, uid)}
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
