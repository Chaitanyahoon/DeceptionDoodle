import React, { useId } from 'react';
import { Globe, Lock } from 'lucide-react';
import { WORD_CATEGORIES, type WordCategory, type WordDifficulty } from '../data/words';
import type { GameMode, GameSettings } from '../network/types';

interface RoomSettingsFormProps {
    gameMode: GameMode;
    rounds: number;
    drawTime: number;
    category?: WordCategory;
    difficulty?: WordDifficulty;
    isPublic?: boolean;
    onGameModeChange: (mode: GameMode) => void;
    onUpdate: (patch: Partial<GameSettings>) => void;
}

const DIFFICULTY_OPTIONS: ReadonlyArray<{ id: WordDifficulty; label: string }> = [
    { id: 'mix', label: 'Any (Mix)' },
    { id: 'easy', label: 'Easy' },
    { id: 'medium', label: 'Medium' },
    { id: 'hard', label: 'Hard' }
];

const RoomSettingsForm: React.FC<RoomSettingsFormProps> = ({
    gameMode,
    rounds,
    drawTime,
    category = 'Mix',
    difficulty = 'mix',
    isPublic = false,
    onGameModeChange,
    onUpdate
}) => {
    const topicSelectId = useId();
    const diffSelectId = useId();

    return (
        <div className="space-y-3 text-left">
            <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Game mode">
                {([
                    { id: 'CLASSIC', title: 'Classic', hint: 'Draw & Guess (2+)', activeBg: 'bg-green-300' },
                    { id: 'FAKE_ARTIST', title: 'Fake Artist', hint: 'Spot the Spy (3+)', activeBg: 'bg-red-300' }
                ] as const).map(item => {
                    const active = gameMode === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onGameModeChange(item.id)}
                            aria-pressed={active}
                            className={`py-2 px-2.5 rounded-xl border-[3px] border-black font-black text-center transition-transform flex flex-col items-center leading-tight ${
                                active
                                    ? `${item.activeBg} text-black shadow-cartoon-sm -translate-y-0.5`
                                    : 'bg-white dark:bg-slate-800 dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                            }`}
                        >
                            <span className="text-sm">{item.title}</span>
                            <span className="text-[10px] font-bold opacity-80">{item.hint}</span>
                        </button>
                    );
                })}
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/80 border-2 border-black dark:border-slate-500 rounded-2xl p-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400">
                            Rounds
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Decrease rounds"
                                onClick={() => onUpdate({ rounds: Math.max(1, rounds - 1) })}
                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                            >
                                -
                            </button>
                            <span className="font-mono font-black text-sm min-w-[28px] text-center text-black dark:text-slate-100">
                                {rounds}
                            </span>
                            <button
                                type="button"
                                aria-label="Increase rounds"
                                onClick={() => onUpdate({ rounds: Math.min(10, rounds + 1) })}
                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400">
                            Draw Time
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Decrease draw time"
                                onClick={() => onUpdate({ drawTime: Math.max(30, drawTime - 15) })}
                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                            >
                                -
                            </button>
                            <span className="font-mono font-black text-sm min-w-[36px] text-center text-black dark:text-slate-100">
                                {drawTime}s
                            </span>
                            <button
                                type="button"
                                aria-label="Increase draw time"
                                onClick={() => onUpdate({ drawTime: Math.min(120, drawTime + 15) })}
                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-gray-200 dark:border-slate-600">
                    <div className="space-y-1">
                        <label
                            htmlFor={topicSelectId}
                            className="block text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400"
                        >
                            Word Topic
                        </label>
                        <select
                            id={topicSelectId}
                            value={category}
                            onChange={(e) => onUpdate({ category: e.target.value as WordCategory })}
                            className="w-full rounded-xl border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 px-2.5 py-1.5 text-xs font-black"
                        >
                            {WORD_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>
                                    {cat === 'Mix' ? 'All Topics' : cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label
                            htmlFor={diffSelectId}
                            className="block text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400"
                        >
                            Difficulty
                        </label>
                        <select
                            id={diffSelectId}
                            value={difficulty}
                            onChange={(e) => onUpdate({ difficulty: e.target.value as WordDifficulty })}
                            className="w-full rounded-xl border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 px-2.5 py-1.5 text-xs font-black"
                        >
                            {DIFFICULTY_OPTIONS.map(opt => (
                                <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="pt-2 border-t border-gray-200 dark:border-slate-600 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => onUpdate({ isPublic: false })}
                        aria-pressed={!isPublic}
                        className={`py-1.5 px-2.5 rounded-xl font-black border-2 flex items-center justify-center gap-1.5 text-xs transition-colors ${
                            !isPublic
                                ? 'bg-primary border-black text-black shadow-cartoon-sm'
                                : 'bg-white dark:bg-slate-700 border-black dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600'
                        }`}
                    >
                        <Lock className="w-3.5 h-3.5" />
                        Private
                    </button>
                    <button
                        type="button"
                        onClick={() => onUpdate({ isPublic: true })}
                        aria-pressed={Boolean(isPublic)}
                        className={`py-1.5 px-2.5 rounded-xl font-black border-2 flex items-center justify-center gap-1.5 text-xs transition-colors ${
                            isPublic
                                ? 'bg-green-300 border-black text-black shadow-cartoon-sm'
                                : 'bg-white dark:bg-slate-700 border-black dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600'
                        }`}
                    >
                        <Globe className="w-3.5 h-3.5" />
                        Public Lobby
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RoomSettingsForm;
