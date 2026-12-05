import React, { useId, useState } from 'react';
import { motion } from 'framer-motion';
import {
    AVATARS,
    AVATAR_COLORS,
    AVATAR_EYES,
    AVATAR_GEAR,
    AVATAR_HATS,
    DoodleAvatar,
    encodeAvatarTraits,
    getAvatarById,
    getCompatibleEyes,
    parseAvatarTraits,
    randomizeAvatarTraits,
    resolveCompatibleTraits,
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
    ironhelm: 'Mech Helm',
    thorwing: 'Winged Helm',
    caphelm: 'Star Helm',
    spideymask: 'Web Mask',
    lokihorns: 'Horned Crown',
    wolvie: 'Spiky Cowl',
    opticcowl: 'Visor Cowl',
    magneto: 'Royal Helm',
    panther: 'Cat Mask',
    stormcrown: 'Mystic Hair',
    hulkhair: 'Wild Hair',
    batcowl: 'Bat Cowl',
    supercurl: 'Hero Curl',
    herohair: 'Side Part'
};

const EYE_LABELS: Record<(typeof AVATAR_EYES)[number], string> = {
    happy: 'Happy',
    shades: 'Shades',
    wink: 'Wink',
    visor: 'Tech Visor',
    sus: 'Suspicious',
    ironlights: 'Glow Eyes',
    spidey: 'Mask Lenses',
    rubyvisor: 'Laser Visor',
    thunder: 'Lightning',
    eyepatch: 'Eyepatch',
    mysticglow: 'Cosmic',
    heatvision: 'Heat Eyes'
};

const GEAR_LABELS: Record<(typeof AVATAR_GEAR)[number], string> = {
    none: 'None',
    mjolnir: 'Hammer',
    vibshield: 'Shield',
    arcreactor: 'Chest Core',
    claws: 'Claws',
    vibranium: 'Armor Trim',
    xstrap: 'Chest Strap',
    cape: 'Cape',
    spideyweb: 'Web Gear',
    gauntlet: 'Power Fist',
    mysticring: 'Magic Ring',
    bow: 'Bow',
    batarang: 'Bat Dart',
    batcrest: 'Bat Emblem',
    supercrest: 'Hero Emblem'
};

const AvatarSelector: React.FC<AvatarSelectorProps> = ({ currentAvatarId, onSelect, compact = false }) => {
    const [mode, setMode] = useState<SelectorMode>('preset');
    const tabGroupId = useId();
    const { name, traits } = parseAvatarTraits(currentAvatarId);
    const presetIndex = AVATARS.findIndex(a => a.id === currentAvatarId);
    const colorHex = AVATAR_COLORS[traits.colorIndex]?.hex || AVATAR_COLORS[0].hex;
    const compatibleEyes = getCompatibleEyes(traits.hat);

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
            applyTraitUpdate({ hat: cycleTrait(AVATAR_HATS, traits.hat, dir) });
        } else if (mode === 'eyes') {
            applyTraitUpdate({ eyes: cycleTrait(compatibleEyes, traits.eyes, dir) });
        } else if (mode === 'gear') {
            applyTraitUpdate({ gear: cycleTrait(AVATAR_GEAR, traits.gear, dir) });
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

    const modeStatus = (() => {
        if (mode === 'preset') {
            return {
                label: 'Use arrows to browse characters',
                count: `${presetIndex === -1 ? 'Custom' : `${presetIndex + 1}/${AVATARS.length}`}`,
                canReset: currentAvatarId !== AVATARS[0].id,
                reset: () => onSelect(AVATARS[0].id)
            };
        }
        if (mode === 'hat') {
            const idx = AVATAR_HATS.indexOf(traits.hat);
            return {
                label: HAT_LABELS[traits.hat],
                count: `${idx + 1}/${AVATAR_HATS.length}`,
                canReset: traits.hat !== 'none',
                reset: () => applyTraitUpdate({ hat: 'none' })
            };
        }
        if (mode === 'eyes') {
            const idx = compatibleEyes.indexOf(traits.eyes);
            return {
                label: EYE_LABELS[traits.eyes],
                count: `${(idx === -1 ? 0 : idx) + 1}/${compatibleEyes.length}`,
                canReset: traits.eyes !== 'happy',
                reset: () => applyTraitUpdate({ eyes: 'happy' })
            };
        }
        if (mode === 'gear') {
            const idx = AVATAR_GEAR.indexOf(traits.gear);
            return {
                label: GEAR_LABELS[traits.gear],
                count: `${idx + 1}/${AVATAR_GEAR.length}`,
                canReset: traits.gear !== 'none',
                reset: () => applyTraitUpdate({ gear: 'none' })
            };
        }
        return null;
    })();

    return (
        <div
            role="group"
            aria-label="Avatar selector"
            tabIndex={0}
            onKeyDown={handleKey}
            className="flex flex-col items-center gap-2.5 bg-white dark:bg-[#162036] p-3 sm:p-3.5 rounded-3xl border-[3px] border-black dark:border-slate-500 shadow-[4px_4px_0px_var(--shadow-ink)] focus:outline-none focus:ring-4 focus:ring-yellow-200 dark:focus:ring-sky-500/40 w-full transition-colors duration-200"
        >
            <div className="flex items-center justify-between w-full px-1">
                <h3 className="font-black uppercase tracking-wider text-xs text-gray-500 dark:text-slate-400">Character</h3>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-yellow-100 border-2 border-black text-black">
                        {activeBadge}
                    </span>
                    <button
                        type="button"
                        onClick={randomize}
                        title="Randomize character"
                        aria-label="Randomize character"
                        className="p-1.5 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 hover:bg-yellow-100 dark:hover:bg-slate-700 text-black dark:text-slate-100 transition-colors active:scale-95"
                    >
                        <Shuffle className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={`Previous ${mode}`}
                    className="p-2.5 bg-white dark:bg-slate-800 text-black dark:text-slate-100 border-[3px] border-black dark:border-slate-500 rounded-full hover:bg-yellow-100 dark:hover:bg-slate-700 active:translate-y-[1px] transition-transform"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-2xl border-[3px] border-black dark:border-slate-500 flex items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-slate-800/90 shadow-cartoon-sm">
                    <div className="absolute inset-0 opacity-25 dark:opacity-35" style={{ backgroundColor: colorHex }} />
                    <motion.div
                        key={currentAvatarId}
                        initial={{ scale: 0.88, opacity: 0.65 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="w-14 h-14 sm:w-16 sm:h-16 z-10 flex items-center justify-center"
                    >
                        {mode === 'preset' ? getAvatarById(currentAvatarId).component : <DoodleAvatar traits={traits} />}
                    </motion.div>
                </div>

                <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={`Next ${mode}`}
                    className="p-2.5 bg-white dark:bg-slate-800 text-black dark:text-slate-100 border-[3px] border-black dark:border-slate-500 rounded-full hover:bg-yellow-100 dark:hover:bg-slate-700 active:translate-y-[1px] transition-transform"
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
                        ] as const).map(item => {
                            const selected = mode === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setMode(item.id)}
                                    className={`relative py-1.5 px-1 text-[11px] font-black uppercase rounded-xl border-2 border-black dark:border-slate-500 transition-colors overflow-hidden ${
                                        selected
                                            ? 'text-black shadow-cartoon-sm'
                                            : 'bg-gray-50 dark:bg-slate-800/80 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    {selected && (
                                        <motion.span
                                            layoutId={`avatar-tab-pill-${tabGroupId}`}
                                            transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                                            className="absolute inset-0 bg-primary rounded-[10px]"
                                        />
                                    )}
                                    <span className="relative z-10">{item.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {mode === 'color' ? (
                        <div className="flex flex-wrap justify-center gap-1.5 pt-0.5" aria-label="Color swatches">
                            {AVATAR_COLORS.map((c, idx) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    title={c.label}
                                    aria-label={`Color ${c.label}`}
                                    onClick={() => applyTraitUpdate({ colorIndex: idx })}
                                    className={`w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full border-2 border-black transition-transform ${
                                        traits.colorIndex === idx ? 'scale-110 ring-2 ring-black dark:ring-white' : 'hover:scale-105'
                                    }`}
                                    style={{ backgroundColor: c.hex }}
                                />
                            ))}
                        </div>
                    ) : modeStatus ? (
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border-2 border-black dark:border-slate-500">
                            <span className="text-[11px] font-bold text-gray-700 dark:text-slate-200 truncate">
                                {modeStatus.label}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[10px] font-mono font-black text-gray-500 dark:text-slate-400">
                                    {modeStatus.count}
                                </span>
                                {modeStatus.canReset && (
                                    <button
                                        type="button"
                                        onClick={modeStatus.reset}
                                        className="px-2 py-0.5 rounded-md border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 hover:bg-yellow-100 dark:hover:bg-slate-600 font-black text-[10px] uppercase text-black dark:text-slate-100"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    );
};

export default AvatarSelector;
