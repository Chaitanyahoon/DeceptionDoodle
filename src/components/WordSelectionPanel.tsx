import React from 'react';
import { motion } from 'framer-motion';
import { Palette } from 'lucide-react';
import { soundManager } from '../utils/SoundManager';
import type { WordChoiceItem } from '../data/words';

interface WordSelectionPanelProps {
    words: string[];
    choiceMeta?: WordChoiceItem[];
    topicLabel?: string;
    onSelect: (word: string) => void;
    isDrawer: boolean;
    drawerName?: string;
}

const DIFFICULTY_BADGE: Record<'easy' | 'medium' | 'hard', string> = {
    easy: 'bg-green-200 text-green-950 border-black',
    medium: 'bg-amber-200 text-amber-950 border-black',
    hard: 'bg-rose-200 text-rose-950 border-black'
};

const WordSelectionPanel: React.FC<WordSelectionPanelProps> = ({
    words,
    choiceMeta,
    topicLabel,
    onSelect,
    isDrawer,
    drawerName
}) => {
    if (!isDrawer) {
        return (
            <div className="card-cartoon max-w-md w-full p-6 sm:p-8 text-center space-y-5 flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-blue-100 motion-safe:animate-pulse flex items-center justify-center border-[3px] border-black shadow-cartoon">
                    <Palette className="w-9 h-9 text-blue-700" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-black dark:text-slate-100 leading-tight">
                    <span className="text-blue-600 dark:text-sky-400">{drawerName || 'Drawer'}</span> is choosing a word!
                </h2>
                {topicLabel && topicLabel !== 'Mix' && (
                    <span className="text-xs font-black bg-secondary/40 text-black dark:text-slate-100 px-3 py-1 rounded-full border-2 border-black dark:border-slate-500">
                        Topic: {topicLabel}
                    </span>
                )}
                <p className="text-sm text-gray-700 dark:text-slate-200 font-bold bg-gray-100 dark:bg-slate-800 px-4 py-2 rounded-xl border-2 border-black dark:border-slate-500">
                    Get ready to guess
                </p>
            </div>
        );
    }

    return (
        <div className="card-cartoon max-w-2xl w-full p-6 sm:p-8 text-center space-y-5">
            <div className="space-y-1">
                <h2 className="text-3xl sm:text-4xl font-black text-black dark:text-slate-100">
                    Choose a Word!
                </h2>
                {topicLabel && topicLabel !== 'Mix' && (
                    <p className="text-xs font-bold text-gray-600 dark:text-slate-400">
                        Topic filter: <span className="text-black dark:text-slate-100 font-black">{topicLabel}</span>
                    </p>
                )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4" role="list" aria-label="Word choices">
                {words.map((word, index) => {
                    const meta = choiceMeta?.find(item => item.word.toLowerCase() === word.trim().toLowerCase());
                    return (
                        <motion.button
                            key={word}
                            type="button"
                            initial={{ opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.18, delay: index * 0.045, ease: [0.22, 1, 0.36, 1] }}
                            onClick={() => {
                                soundManager.playPop();
                                onSelect(word);
                            }}
                            aria-label={`Choose ${word}`}
                            className="btn-primary relative px-4 py-4 rounded-2xl shadow-[5px_5px_0px_var(--shadow-ink)] hover:brightness-105 transition-transform overflow-hidden group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400 flex flex-col items-center justify-center gap-2 min-h-[96px]"
                        >
                            <span className="relative z-10 text-base sm:text-lg font-black text-black leading-snug break-words">
                                {word}
                            </span>
                            {meta && (
                                <span className="relative z-10 flex flex-col items-center gap-1">
                                    <span className="text-[10px] font-bold bg-white/90 text-black px-2 py-0.5 rounded-full border border-black whitespace-nowrap">
                                        {meta.category}
                                    </span>
                                    <span
                                        className={`text-[10px] font-black px-2 py-0.5 rounded-full border capitalize ${DIFFICULTY_BADGE[meta.difficulty]}`}
                                    >
                                        {meta.difficulty}
                                    </span>
                                </span>
                            )}
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
};

export default WordSelectionPanel;
