import React from 'react';
import { Trophy, Crown, RotateCcw } from 'lucide-react';
import type { GameMode, Player } from '../network/types';
import { getAvatarById } from '../data/avatars';

interface ResultsViewProps {
    players: Player[];
    onPlayAgain: () => void;
    isHost: boolean;
    gameMode?: GameMode;
}

const ResultsView: React.FC<ResultsViewProps> = ({ players, onPlayAgain, isHost, gameMode = 'CLASSIC' }) => {
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    const winner = sortedPlayers[0];
    const subtitle = gameMode === 'FAKE_ARTIST' ? 'Master Deceiver' : 'Doodle Champion';

    return (
        <div className="w-full max-w-3xl mx-auto space-y-6 sm:space-y-8 text-center px-4 py-6 sm:py-10 animate-in fade-in zoom-in-95 duration-300">
            <div className="space-y-3">
                <div className="inline-flex p-4 sm:p-5 rounded-full bg-[#FFEB3B] border-[4px] border-black shadow-[4px_4px_0px_#000] mb-1">
                    <Crown className="w-10 h-10 sm:w-12 sm:h-12 text-black" />
                </div>
                <h1
                    className="text-3xl sm:text-5xl font-black text-black drop-shadow-[3px_3px_0px_#FFEB3B] break-words"
                >
                    {winner ? `${winner.name} Wins!` : 'Game Over!'}
                </h1>
                <p className="text-sm sm:text-lg text-black font-black tracking-widest uppercase bg-[#FFEB3B] inline-block px-4 py-1 rounded-xl border-[3px] border-black shadow-[3px_3px_0px_#000] -rotate-1">
                    {subtitle}
                </p>
            </div>

            <div className="grid gap-3 max-w-2xl mx-auto">
                {sortedPlayers.map((player, index) => {
                    const avatar = getAvatarById(player.avatarId);
                    const isFirst = index === 0;
                    return (
                        <div
                            key={player.id}
                            className={`flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border-[3px] border-black shadow-[4px_4px_0px_#000] ${
                                isFirst ? 'bg-yellow-200 sm:scale-[1.02] z-10' : 'bg-white'
                            }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-base border-2 border-black shrink-0 ${
                                        isFirst ? 'bg-[#FFEB3B] text-black' : 'bg-gray-100 text-gray-600'
                                    }`}
                                >
                                    {index + 1}
                                </div>
                                <div className="w-11 h-11 rounded-xl bg-white border-2 border-black flex items-center justify-center relative overflow-hidden shrink-0">
                                    <div className="absolute inset-0 opacity-20" style={{ backgroundColor: avatar.color }} />
                                    <div className="w-9 h-9 z-10">{avatar.component}</div>
                                </div>
                                <div className="text-left min-w-0">
                                    <h3 className="text-base sm:text-lg font-black text-black truncate">
                                        {player.name}
                                    </h3>
                                    <p className="text-xs text-gray-600 font-mono font-bold">
                                        {index === 0 ? '1st Place' : `#${index + 1} Finish`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {isFirst && <Trophy className="w-5 h-5 text-black fill-[#FFEB3B]" />}
                                <span className="text-xl sm:text-2xl font-black font-mono text-black">
                                    {player.score}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {isHost ? (
                <div>
                    <button
                        type="button"
                        onClick={onPlayAgain}
                        className="px-8 py-3.5 btn-primary text-lg shadow-[5px_5px_0px_#000] inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                    >
                        <RotateCcw className="w-5 h-5" />
                        Play Again
                    </button>
                </div>
            ) : (
                <p className="text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wide animate-pulse">
                    Waiting for host to start the next match...
                </p>
            )}
        </div>
    );
};

export default ResultsView;
