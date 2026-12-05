import React, { useState } from 'react';
import { Trophy, Crown, RotateCcw, Share2 } from 'lucide-react';
import type { GameMode, Player } from '../network/types';
import { getAvatarById } from '../data/avatars';
import { shareOrDownloadMatchCard, type RoundArtwork } from '../utils/shareCard';
import { useToast } from '../hooks/useToast';

interface ResultsViewProps {
    players: Player[];
    onPlayAgain: () => void;
    isHost: boolean;
    gameMode?: GameMode;
    artworks?: RoundArtwork[];
}

const ResultsView: React.FC<ResultsViewProps> = ({
    players,
    onPlayAgain,
    isHost,
    gameMode = 'CLASSIC',
    artworks = []
}) => {
    const { showToast } = useToast();
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    const winner = sortedPlayers[0];
    const subtitle = gameMode === 'FAKE_ARTIST' ? 'Master Deceiver' : 'Doodle Champion';

    const [selectedArtIdx, setSelectedArtIdx] = useState<number>(() => Math.max(0, artworks.length - 1));
    const [isExporting, setIsExporting] = useState(false);

    const safeIdx = artworks.length > 0 ? Math.min(selectedArtIdx, artworks.length - 1) : -1;
    const featuredArtwork = safeIdx >= 0 ? artworks[safeIdx] : undefined;

    const handleShareCard = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const outcome = await shareOrDownloadMatchCard({
                players: sortedPlayers,
                gameMode,
                artwork: featuredArtwork
            });
            showToast(
                outcome === 'shared' ? 'Match card shared!' : 'Match card PNG saved!',
                'success'
            );
        } catch (err) {
            if ((err as { name?: string } | null)?.name !== 'AbortError') {
                console.error('Failed to export match card', err);
                showToast('Could not generate match card PNG.', 'error');
            }
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="my-auto w-full max-w-2xl mx-auto space-y-5 text-center px-4 py-5 sm:py-7">
            <div className="space-y-2">
                <div className="inline-flex p-3.5 sm:p-4 rounded-full bg-primary border-[4px] border-black shadow-cartoon">
                    <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-black" />
                </div>
                <h1 className="text-3xl sm:text-5xl font-black text-black dark:text-slate-100 drop-shadow-[3px_3px_0px_#FFEB3B] dark:drop-shadow-[3px_3px_0px_#020617] break-words">
                    {winner ? `${winner.name} Wins!` : 'Game Over!'}
                </h1>
                <p className="text-xs sm:text-sm text-black font-black bg-primary inline-block px-3.5 py-1 rounded-xl border-[3px] border-black shadow-cartoon-sm -rotate-1">
                    {subtitle}
                </p>
            </div>

            {featuredArtwork && (
                <div className="bg-paper border-[3px] border-black dark:border-slate-500 rounded-2xl p-3 shadow-cartoon flex items-center gap-3.5 text-left">
                    <img
                        src={featuredArtwork.dataUrl}
                        alt={`Round ${featuredArtwork.round} drawing for ${featuredArtwork.word}`}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-white border-[3px] border-black object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-black bg-primary border-2 border-black px-2 py-0.5 rounded-lg text-black">
                                Word: {featuredArtwork.word}
                            </span>
                            {featuredArtwork.fakeArtistName && (
                                <span className="text-xs font-black bg-red-100 border-2 border-black px-2 py-0.5 rounded-lg text-red-900">
                                    Fake: {featuredArtwork.fakeArtistName}
                                </span>
                            )}
                        </div>
                        <p className="text-xs font-bold text-gray-600 dark:text-slate-300">
                            {featuredArtwork.drawerName
                                ? `Drawn by ${featuredArtwork.drawerName}`
                                : `Round ${featuredArtwork.round} match snapshot`}
                        </p>
                        {artworks.length > 1 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                                {artworks.map((art, idx) => (
                                    <button
                                        key={art.id}
                                        type="button"
                                        onClick={() => setSelectedArtIdx(idx)}
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-black border-2 border-black dark:border-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                                            safeIdx === idx
                                                ? 'bg-secondary text-black'
                                                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                        }`}
                                    >
                                        R{art.round} · {art.word}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="grid gap-2.5">
                {sortedPlayers.map((player, index) => {
                    const avatar = getAvatarById(player.avatarId);
                    const isFirst = index === 0;
                    return (
                        <div
                            key={player.id}
                            className={`flex items-center justify-between p-3 sm:p-3.5 rounded-2xl border-[3px] border-black dark:border-slate-500 shadow-cartoon ${
                                isFirst ? 'bg-yellow-200 text-black z-10' : 'bg-white dark:bg-[#162036] text-black dark:text-slate-100'
                            }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm border-2 border-black shrink-0 ${
                                        isFirst ? 'bg-primary text-black' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300'
                                    }`}
                                >
                                    {index + 1}
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border-2 border-black flex items-center justify-center relative overflow-hidden shrink-0">
                                    <div className="absolute inset-0 opacity-20" style={{ backgroundColor: avatar.color }} />
                                    <div className="w-8 h-8 z-10">{avatar.component}</div>
                                </div>
                                <div className="text-left min-w-0">
                                    <h3 className={`text-base font-black truncate ${isFirst ? 'text-black' : 'text-black dark:text-slate-100'}`}>
                                        {player.name}
                                    </h3>
                                    <p className={`text-xs font-mono font-bold ${isFirst ? 'text-gray-700' : 'text-gray-600 dark:text-slate-300'}`}>
                                        {index === 0 ? '1st Place' : `#${index + 1} Finish`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {isFirst && <Trophy className="w-5 h-5 text-black fill-[#FFEB3B]" />}
                                <span className={`text-xl font-black font-mono ${isFirst ? 'text-black' : 'text-black dark:text-slate-100'}`}>
                                    {player.score}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleShareCard()}
                    className="px-6 py-3 btn-secondary text-sm sm:text-base shadow-cartoon inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                >
                    <Share2 className="w-4 h-4" />
                    {isExporting ? 'Saving...' : 'Share Card'}
                </button>
                {isHost && (
                    <button
                        type="button"
                        onClick={onPlayAgain}
                        className="px-7 py-3 btn-primary text-sm sm:text-base shadow-cartoon inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Play Again
                    </button>
                )}
            </div>

            {!isHost && (
                <p className="text-xs sm:text-sm font-bold text-gray-600 dark:text-slate-300 animate-pulse">
                    Waiting for host to start the next match
                </p>
            )}
        </div>
    );
};

export default ResultsView;
