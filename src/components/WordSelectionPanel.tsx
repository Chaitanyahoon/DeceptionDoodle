import React from 'react';
import { Palette } from 'lucide-react';
import { soundManager } from '../utils/SoundManager';

interface WordSelectionPanelProps {
    words: string[];
    onSelect: (word: string) => void;
    isDrawer: boolean;
    drawerName?: string;
}

const WordSelectionPanel: React.FC<WordSelectionPanelProps> = ({ words, onSelect, isDrawer, drawerName }) => {
    if (!isDrawer) {
        return (
            <div className="card-cartoon max-w-md w-full p-6 sm:p-8 text-center space-y-5 flex flex-col items-center animate-in fade-in zoom-in-95 duration-200">
                <div className="w-20 h-20 rounded-full bg-blue-100 motion-safe:animate-pulse flex items-center justify-center border-[3px] border-black shadow-[4px_4px_0px_#000]">
                    <Palette className="w-9 h-9 text-blue-700" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-black leading-tight">
                    <span className="text-blue-600">{drawerName || 'Drawer'}</span> is choosing a word!
                </h2>
                <p className="text-sm text-gray-600 font-bold bg-gray-100 px-4 py-2 rounded-xl border-2 border-black">
                    Get ready to guess...
                </p>
            </div>
        );
    }

    return (
        <div className="card-cartoon max-w-2xl w-full p-6 sm:p-8 text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-3xl sm:text-4xl font-black text-black">
                Choose a Word!
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4" role="list" aria-label="Word choices">
                {words.map((word) => (
                    <button
                        key={word}
                        type="button"
                        onClick={() => {
                            soundManager.playPop();
                            onSelect(word);
                        }}
                        aria-label={`Choose ${word}`}
                        className="btn-primary relative px-4 py-5 rounded-2xl shadow-[5px_5px_0px_#000] hover:brightness-105 transition-transform overflow-hidden group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400 flex items-center justify-center min-h-[84px]"
                    >
                        <span className="relative z-10 text-base sm:text-lg font-black text-black leading-snug break-words">
                            {word}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default WordSelectionPanel;
