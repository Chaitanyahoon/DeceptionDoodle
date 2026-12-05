import React, { useState } from 'react';
import {
    AVATARS,
    AVATAR_COLORS,
    AVATAR_EYES,
    AVATAR_GEAR,
    AVATAR_HATS,
    DoodleAvatar,
    EYE_CATEGORIES,
    GEAR_CATEGORIES,
    HAT_CATEGORIES,
    encodeAvatarTraits,
    getAvatarById,
    getCompatibleEyes,
    isEyeCompatibleWithHat,
    parseAvatarTraits,
    randomizeAvatarTraits,
    resolveCompatibleTraits,
    type AvatarCategoryGroup,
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
    ironhelm: 'Iron Faceplate',
    thorwing: 'Thor Wings',
    caphelm: 'Cap Helmet',
    spideymask: 'Web Mask',
    lokihorns: 'Trickster',
    wolvie: 'Feral Cowl',
    opticcowl: 'X-Cowl',
    magneto: 'Master Helm',
    panther: 'Panther',
    stormcrown: 'Mystic Hair',
    hulkhair: 'Gamma Hair',
    batcowl: 'Bat Cowl',
    supercurl: 'Hero Curl',
    herohair: 'Hero Hair'
};

const EYE_LABELS: Record<(typeof AVATAR_EYES)[number], string> = {
    happy: 'Happy',
    shades: 'Shades',
    wink: 'Wink',
    visor: 'Visor',
    sus: 'Sus',
    ironlights: 'Arc Eyes',
    spidey: 'Web Lenses',
    rubyvisor: 'Optic Beam',
    thunder: 'Lightning',
    eyepatch: 'Director',
    mysticglow: 'Cosmic',
    heatvision: 'Heat Vision'
};

const GEAR_LABELS: Record<(typeof AVATAR_GEAR)[number], string> = {
    none: 'None',
    mjolnir: 'Thor Hammer',
    vibshield: 'Cap Shield',
    arcreactor: 'Arc Core',
    claws: 'Claws',
    vibranium: 'Panther Suit',
    xstrap: 'X-Harness',
    cape: 'Hero Cape',
    spideyweb: 'Web Sling',
    gauntlet: 'Smash Fist',
    mysticring: 'Magic Ring',
    bow: 'Power Bow',
    batarang: 'Batarang',
    batcrest: 'Bat Emblem',
    supercrest: 'S-Emblem'
};

const AvatarSelector: React.FC<AvatarSelectorProps> = ({ currentAvatarId, onSelect, compact = false }) => {
    const [mode, setMode] = useState<SelectorMode>('preset');
    const [subCategory, setSubCategory] = useState<string>('all');
    const { name, traits } = parseAvatarTraits(currentAvatarId);
    const presetIndex = AVATARS.findIndex(a => a.id === currentAvatarId);
    const colorHex = AVATAR_COLORS[traits.colorIndex]?.hex || AVATAR_COLORS[0].hex;

    const selectMode = (nextMode: SelectorMode) => {
        setMode(nextMode);
        setSubCategory('all');
    };

    const activeCategoryConfig: {
        field: 'hat' | 'eyes' | 'gear';
        groups: readonly AvatarCategoryGroup<string>[];
        labels: Record<string, string>;
        allItems: readonly string[];
    } | null =
        mode === 'hat'
            ? { field: 'hat', groups: HAT_CATEGORIES, labels: HAT_LABELS, allItems: AVATAR_HATS }
            : mode === 'eyes'
              ? { field: 'eyes', groups: EYE_CATEGORIES, labels: EYE_LABELS, allItems: AVATAR_EYES }
              : mode === 'gear'
                ? { field: 'gear', groups: GEAR_CATEGORIES, labels: GEAR_LABELS, allItems: AVATAR_GEAR }
                : null;

    const visibleCategoryItems = activeCategoryConfig
        ? subCategory === 'all'
            ? activeCategoryConfig.allItems
            : activeCategoryConfig.groups.find(g => g.id === subCategory)?.items ?? activeCategoryConfig.allItems
        : [];

    const applyTraitUpdate = (patch: Partial<AvatarTraits>) => {
        onSelect(encodeAvatarTraits(resolveCompatibleTraits({ ...traits, ...patch })));
    };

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

        if (mode === 'color') {
            applyTraitUpdate({ colorIndex: (traits.colorIndex + dir + AVATAR_COLORS.length) % AVATAR_COLORS.length });
            return;
        }

        if (mode === 'hat') {
            const pool = visibleCategoryItems as readonly AvatarTraits['hat'][];
            applyTraitUpdate({ hat: cycleTrait(pool, traits.hat, dir) });
        } else if (mode === 'eyes') {
            const compatibleInCategory = (visibleCategoryItems as readonly AvatarTraits['eyes'][]).filter(eye =>
                isEyeCompatibleWithHat(traits.hat, eye)
            );
            const pool = compatibleInCategory.length > 0 ? compatibleInCategory : getCompatibleEyes(traits.hat);
            applyTraitUpdate({ eyes: cycleTrait(pool, traits.eyes, dir) });
        } else if (mode === 'gear') {
            const pool = visibleCategoryItems as readonly AvatarTraits['gear'][];
            applyTraitUpdate({ gear: cycleTrait(pool, traits.gear, dir) });
        }
    };

    const randomize = () => {
        onSelect(encodeAvatarTraits(randomizeAvatarTraits(traits)));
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
            className="flex flex-col items-center gap-2.5 bg-white p-3 sm:p-3.5 rounded-3xl border-[3px] border-black shadow-[4px_4px_0px_#000] focus:outline-none focus:ring-4 focus:ring-yellow-200 w-full"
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
                    className="p-2.5 bg-white text-black border-[3px] border-black rounded-full hover:bg-yellow-100 active:translate-y-[1px] transition-transform"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-2xl border-[3px] border-black flex items-center justify-center relative overflow-hidden bg-slate-50 shadow-cartoon-sm">
                    <div className="absolute inset-0 opacity-25" style={{ backgroundColor: colorHex }} />
                    <div className="w-14 h-14 sm:w-16 sm:h-16 z-10 flex items-center justify-center">
                        {mode === 'preset' ? getAvatarById(currentAvatarId).component : <DoodleAvatar traits={traits} />}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={`Next ${mode}`}
                    className="p-2.5 bg-white text-black border-[3px] border-black rounded-full hover:bg-yellow-100 active:translate-y-[1px] transition-transform"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {!compact && (
                <div className="w-full space-y-2 pt-1">
                    <div className="grid grid-cols-5 gap-1.5 w-full" role="tablist" aria-label="Select attribute to cycle">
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
                                onClick={() => selectMode(item.id)}
                                className={`py-1.5 px-1 text-[11px] font-black uppercase rounded-xl border-2 border-black transition-colors ${
                                    mode === item.id
                                        ? 'bg-primary text-black shadow-cartoon-sm'
                                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {mode === 'color' && (
                        <div className="flex flex-wrap justify-center gap-1.5 pt-0.5" aria-label="Color swatches">
                            {AVATAR_COLORS.map((c, idx) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    title={c.label}
                                    aria-label={`Color ${c.label}`}
                                    onClick={() => applyTraitUpdate({ colorIndex: idx })}
                                    className={`w-6 h-6 rounded-full border-2 border-black transition-transform ${
                                        traits.colorIndex === idx ? 'scale-110 ring-2 ring-black' : 'hover:scale-105'
                                    }`}
                                    style={{ backgroundColor: c.hex }}
                                />
                            ))}
                        </div>
                    )}

                    {activeCategoryConfig && (
                        <div className="space-y-1.5 pt-0.5" aria-label={`${mode} category selector`}>
                            <div className="flex flex-wrap justify-center gap-1">
                                <button
                                    key="all"
                                    type="button"
                                    aria-pressed={subCategory === 'all'}
                                    onClick={() => setSubCategory('all')}
                                    className={`px-2 py-0.5 text-[10px] font-black uppercase rounded-lg border-2 border-black ${
                                        subCategory === 'all'
                                            ? 'bg-[#93C5FD] text-black shadow-[1.5px_1.5px_0px_#000]'
                                            : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                                >
                                    All
                                </button>
                                {activeCategoryConfig.groups.map(group => (
                                    <button
                                        key={group.id}
                                        type="button"
                                        aria-pressed={subCategory === group.id}
                                        onClick={() => setSubCategory(group.id)}
                                        className={`px-2 py-0.5 text-[10px] font-black uppercase rounded-lg border-2 border-black ${
                                            subCategory === group.id
                                                ? 'bg-[#93C5FD] text-black shadow-[1.5px_1.5px_0px_#000]'
                                                : 'bg-white text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        {group.label}
                                    </button>
                                ))}
                            </div>

                            <div className="flex flex-wrap justify-center gap-1.5 max-h-20 overflow-y-auto py-0.5 px-1">
                                {visibleCategoryItems.map(item => {
                                    const compatible =
                                        activeCategoryConfig.field !== 'eyes' ||
                                        isEyeCompatibleWithHat(traits.hat, item as AvatarTraits['eyes']);
                                    const selected = traits[activeCategoryConfig.field] === item;
                                    const label = activeCategoryConfig.labels[item] || item;

                                    return (
                                        <button
                                            key={item}
                                            type="button"
                                            disabled={!compatible}
                                            title={
                                                compatible
                                                    ? label
                                                    : `${label} is blocked by ${HAT_LABELS[traits.hat]} to avoid overlap`
                                            }
                                            onClick={() => applyTraitUpdate({ [activeCategoryConfig.field]: item } as Partial<AvatarTraits>)}
                                            className={`px-2 py-1 text-[10px] font-black rounded-lg border-2 border-black ${
                                                selected
                                                    ? 'bg-[#FFEB3B] text-black shadow-[1.5px_1.5px_0px_#000]'
                                                    : compatible
                                                      ? 'bg-white text-black hover:bg-yellow-50'
                                                      : 'bg-gray-100 text-gray-400 opacity-45 cursor-not-allowed'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AvatarSelector;
