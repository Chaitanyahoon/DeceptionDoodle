import React, { useState } from 'react';
import {
    AVATARS,
    AVATAR_COLORS,
    AVATAR_EYES,
    AVATAR_GEAR,
    AVATAR_HATS,
    encodeAvatarTraits,
    getAvatarById,
    parseAvatarTraits,
    type AvatarTraits
} from '../data/avatars';
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';

interface AvatarSelectorProps {
    currentAvatarId: string;
    onSelect: (avatarId: string) => void;
    compact?: boolean;
}

type SelectorMode = 'preset' | 'color' | 'hat' | 'eyes' | 'gear';

const HAT_LABELS: Record<(typeof AVATAR_HATS)[number], string> = {
    none: 'None',
    deerstalker: 'Detective',
    headband: 'Ninja',
    beanie: 'Beanie',
    beret: 'Beret',
    antenna: 'Antenna',
    tophat: 'Top Hat',
    cap: 'Cap',
    crown: 'Crown',
    wizard: 'Wizard',
    halo: 'Halo',
    ironhelm: 'Iron Helm',
    thorwing: 'Asgard Wing',
    caphelm: 'Star Helm',
    lokihorns: 'Trickster',
    wolvie: 'Feral Cowl',
    magneto: 'Master Helm',
    panther: 'Panther',
    stormcrown: 'Storm Crest'
};

const EYE_LABELS: Record<(typeof AVATAR_EYES)[number], string> = {
    happy: 'Happy',
    shades: 'Shades',
    wink: 'Wink',
    visor: 'Visor',
    monocle: 'Monocle',
    three: '3-Eye',
    starry: 'Starry',
    sus: 'Sus',
    ironlights: 'Arc Eyes',
    spidey: 'Web Lenses',
    rubyvisor: 'Optic Beam',
    thunder: 'Lightning',
    eyepatch: 'Director',
    mysticglow: 'Cosmic'
};

const GEAR_LABELS: Record<(typeof AVATAR_GEAR)[number], string> = {
    none: 'None',
    mask: 'Mask',
    mustache: 'Stache',
    brush: 'Brush',
    star: 'Badge',
    earpiece: 'Mic',
    bowtie: 'Bowtie',
    scarf: 'Scarf',
    mjolnir: 'Hammer',
    vibshield: 'Star Shield',
    arcreactor: 'Arc Core',
    claws: 'Claws',
    cape: 'Hero Cape',
    spideyweb: 'Web Sling',
    gauntlet: 'Gauntlet',
    mysticring: 'Magic Ring'
};

const AvatarSelector: React.FC<AvatarSelectorProps> = ({ currentAvatarId, onSelect, compact = false }) => {
    const [mode, setMode] = useState<SelectorMode>('preset');
    const { name, traits } = parseAvatarTraits(currentAvatarId);
    const presetIndex = AVATARS.findIndex(a => a.id === currentAvatarId);
    const colorHex = AVATAR_COLORS[traits.colorIndex]?.hex || AVATAR_COLORS[0].hex;

    const cycleTrait = <T,>(list: readonly T[], current: T, dir: -1 | 1): T => {
        const idx = list.indexOf(current);
        const safeIdx = idx === -1 ? 0 : idx;
        return list[(safeIdx + dir + list.length) % list.length];
    };

    const step = (dir: -1 | 1) => {
        if (mode === 'preset') {
            const baseIdx = presetIndex === -1 ? 0 : presetIndex;
            const next = (baseIdx + dir + AVATARS.length) % AVATARS.length;
            onSelect(AVATARS[next].id);
            return;
        }

        const nextTraits: AvatarTraits = { ...traits };
        if (mode === 'color') {
            nextTraits.colorIndex = (traits.colorIndex + dir + AVATAR_COLORS.length) % AVATAR_COLORS.length;
        } else if (mode === 'hat') {
            nextTraits.hat = cycleTrait(AVATAR_HATS, traits.hat, dir);
        } else if (mode === 'eyes') {
            nextTraits.eyes = cycleTrait(AVATAR_EYES, traits.eyes, dir);
        } else if (mode === 'gear') {
            nextTraits.gear = cycleTrait(AVATAR_GEAR, traits.gear, dir);
        }
        onSelect(encodeAvatarTraits(nextTraits));
    };

    const randomize = () => {
        const nextTraits: AvatarTraits = {
            colorIndex: Math.floor(Math.random() * AVATAR_COLORS.length),
            hat: AVATAR_HATS[Math.floor(Math.random() * AVATAR_HATS.length)],
            eyes: AVATAR_EYES[Math.floor(Math.random() * AVATAR_EYES.length)],
            gear: AVATAR_GEAR[Math.floor(Math.random() * AVATAR_GEAR.length)]
        };
        onSelect(encodeAvatarTraits(nextTraits));
    };

    const handleKey = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
    };

    const activeBadge = (() => {
        switch (mode) {
            case 'color':
                return `Color: ${AVATAR_COLORS[traits.colorIndex]?.label || 'Gold'}`;
            case 'hat':
                return `Hat: ${HAT_LABELS[traits.hat]}`;
            case 'eyes':
                return `Eyes: ${EYE_LABELS[traits.eyes]}`;
            case 'gear':
                return `Gear: ${GEAR_LABELS[traits.gear]}`;
            default:
                return name;
        }
    })();

    return (
        <div
            role="group"
            aria-label="Avatar selector"
            tabIndex={0}
            onKeyDown={handleKey}
            className="flex flex-col items-center gap-3 bg-white p-3.5 sm:p-4 rounded-3xl border-[3px] border-black shadow-[4px_4px_0px_#000] focus:outline-none focus:ring-4 focus:ring-yellow-200 w-full"
        >
            <div className="flex items-center justify-between w-full px-1">
                <h3 className="font-black uppercase tracking-wider text-xs text-gray-500">Character</h3>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-yellow-100 border-2 border-black text-black">
                        {activeBadge}
                    </span>
                    <button
                        type="button"
                        onClick={randomize}
                        title="Randomize character"
                        aria-label="Randomize character"
                        className="p-1.5 rounded-lg border-2 border-black bg-white hover:bg-yellow-100 transition-colors"
                    >
                        <Shuffle className="w-3.5 h-3.5 text-black" />
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={`Previous ${mode}`}
                    className="p-2.5 bg-white text-black border-[3px] border-black rounded-full hover:bg-yellow-100 active:translate-y-[1px] transition-all"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-[3px] border-black flex items-center justify-center relative overflow-hidden bg-slate-50 shadow-[3px_3px_0px_#000]">
                    <div className="absolute inset-0 opacity-25" style={{ backgroundColor: colorHex }} />
                    <div className="w-16 h-16 sm:w-20 sm:h-20 z-10 flex items-center justify-center">
                        {getAvatarById(currentAvatarId).component}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={`Next ${mode}`}
                    className="p-2.5 bg-white text-black border-[3px] border-black rounded-full hover:bg-yellow-100 active:translate-y-[1px] transition-all"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {!compact && (
                <div className="grid grid-cols-5 gap-1.5 w-full pt-1" role="tablist" aria-label="Select attribute to cycle">
                    {([
                        { id: 'preset', label: 'Base' },
                        { id: 'color', label: 'Color' },
                        { id: 'hat', label: 'Hat' },
                        { id: 'eyes', label: 'Eyes' },
                        { id: 'gear', label: 'Gear' }
                    ] as const).map(item => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={mode === item.id}
                            onClick={() => setMode(item.id)}
                            className={`py-1.5 px-1 text-[11px] font-black uppercase rounded-xl border-2 border-black transition-all ${
                                mode === item.id
                                    ? 'bg-[#FFEB3B] text-black shadow-[2px_2px_0px_#000]'
                                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AvatarSelector;
