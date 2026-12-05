import React, { useState } from 'react';
import { Trophy, Crown, RotateCcw, Share2, Download } from 'lucide-react';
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

    const handleExport = async (downloadOnly: boolean) => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const outcome = await shareOrDownloadMatchCard({
                players: sortedPlayers,
                gameMode,
                artwork: featuredArtwork,
                downloadOnly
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
        <div className="my-auto w-full max-w-3xl mx-auto space-y-5 sm:space-y-6 text-center px-4 py-6 sm:py-8 animate-in fade-in zoom-in-95 duration-300">
            <div className="space-y-3">
                <div className="inline-flex p-4 sm:p-5 rounded-full bg-primary border-[4px] border-black shadow-cartoon mb-1">
                    <Crown className="w-10 h-10 sm:w-12 sm:h-12 text-black" />
                </div>
                <h1
                    className="text-3xl sm:text-5xl font-black text-black drop-shadow-[3px_3px_0px_#FFEB3B] break-words"
                >
                    {winner ? `${winner.name} Wins!` : 'Game Over!'}
                </h1>
                <p className="text-sm sm:text-lg text-black font-black bg-primary inline-block px-4 py-1 rounded-xl border-[3px] border-black shadow-cartoon -rotate-1">
                    {subtitle}
                </p>
            </div>

            {featuredArtwork && (
                <div className="max-w-2xl mx-auto bg-paper border-[3px] border-black rounded-2xl p-3 sm:p-4 shadow-cartoon flex flex-col sm:flex-row items-center gap-4 text-left">
                    <img
                        src={featuredArtwork.dataUrl}
                        alt={`Round ${featuredArtwork.round} drawing for ${featuredArtwork.word}`}
                        className="w-32 h-32 sm:w-36 sm:h-36 rounded-xl bg-white border-[3px] border-black object-contain shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-2 w-full">
                        <div className="flex flex-wrap items-center gap-1.5 justify-center sm:justify-start">
                            <span className="text-xs font-black bg-primary border-2 border-black px-2.5 py-0.5 rounded-lg text-black">
                                Word: {featuredArtwork.word}
                            </span>
                            {featuredArtwork.fakeArtistName && (
                                <span className="text-xs font-black bg-red-100 border-2 border-black px-2.5 py-0.5 rounded-lg text-red-900">
                                    Fake: {featuredArtwork.fakeArtistName}
                                </span>
                            )}
                        </div>
                        <p className="text-xs font-bold text-gray-600 text-center sm:text-left">
                            {featuredArtwork.drawerName
                                ? `Drawn by ${featuredArtwork.drawerName}`
                                : `Round ${featuredArtwork.round} artwork`}
                        </p>
                        {artworks.length > 1 && (
                            <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                                {artworks.map((art, idx) => (
                                    <button
                                        key={art.id}
                                        type="button"
                                        onClick={() => setSelectedArtIdx(idx)}
                                        className={`px-2 py-0.5 rounded-lg text-[11px] font-black border-2 border-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                                            safeIdx === idx
                                                ? 'bg-secondary text-black'
                                                : 'bg-white text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        R{art.round}: {art.word}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="grid gap-3 max-w-2xl mx-auto">
                {sortedPlayers.map((player, index) => {
                    const avatar = getAvatarById(player.avatarId);
                    const isFirst = index === 0;
                    return (
                        <div
                            key={player.id}
                            className={`flex items-center justify-between p-3.5 sm:p-4 rounded-2xl border-[3px] border-black shadow-cartoon ${
                                isFirst ? 'bg-yellow-200 sm:scale-[1.02] z-10' : 'bg-white'
                            }`}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-base border-2 border-black shrink-0 ${
                                        isFirst ? 'bg-primary text-black' : 'bg-gray-100 text-gray-600'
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

            <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleExport(false)}
                    className="px-5 py-3 btn-secondary text-sm sm:text-base shadow-cartoon inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                >
                    <Share2 className="w-4 h-4" />
                    {isExporting ? 'Generating...' : 'Share Card'}
                </button>
                <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => void handleExport(true)}
                    className="px-5 py-3 btn-secondary text-sm sm:text-base shadow-cartoon inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                    title="Download PNG scorecard"
                >
                    <Download className="w-4 h-4" />
                    Save PNG
                </button>
                {isHost ? (
                    <button
                        type="button"
                        onClick={onPlayAgain}
                        className="px-7 py-3 btn-primary text-sm sm:text-base shadow-cartoon inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Play Again
                    </button>
                ) : null}
            </div>

            {!isHost && (
                <p className="text-xs sm:text-sm font-bold text-gray-600 animate-pulse">
                    Waiting for host to start the next match
                </p>
            )}
        </div>
    );
};

export default ResultsView;
