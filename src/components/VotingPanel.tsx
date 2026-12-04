import React from 'react';
import type { Player } from '../network/types';
import { getAvatarById } from '../data/avatars';
import { CheckCircle, Eye, Vote } from 'lucide-react';
import { soundManager } from '../utils/SoundManager';

interface VotingPanelProps {
    players: Player[];
    myId: string;
    timer: number;
    onVote: (playerId: string) => void;
    hasVoted: boolean;
    category?: string;
    wordReminder?: string;
    isFakeArtist?: boolean;
    onPeekCanvas?: () => void;
}

const VotingPanel: React.FC<VotingPanelProps> = ({
    players,
    myId,
    timer,
    onVote,
    hasVoted,
    category,
    wordReminder,
    isFakeArtist,
    onPeekCanvas
}) => {
    const connectedPlayers = players.filter(p => p.isConnected !== false);
    const votedCount = connectedPlayers.filter(p => p.hasVoted).length;

    return (
        <div className="card-cartoon max-w-2xl w-full p-5 md:p-7 text-center space-y-5">
            <div className="space-y-2">
                <div className="flex items-center justify-center gap-2 flex-wrap">
                    <div className="inline-flex items-center gap-2 bg-red-100 border-2 border-black px-3.5 py-1 rounded-full text-xs font-black text-red-700">
                        <Vote className="w-4 h-4" />
                        <span>Voting Phase · {timer}s</span>
                    </div>
                    {category && (
                        <span className="inline-flex items-center bg-yellow-100 border-2 border-black px-3 py-1 rounded-full text-xs font-black text-black">
                            Topic: {category}
                        </span>
                    )}
                    {onPeekCanvas && (
                        <button
                            type="button"
                            onClick={onPeekCanvas}
                            className="inline-flex items-center gap-1.5 bg-white hover:bg-yellow-100 border-2 border-black px-3 py-1 rounded-full text-xs font-black text-black shadow-cartoon-sm transition-transform active:translate-y-[1px]"
                        >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect Drawing
                        </button>
                    )}
                </div>
                <h2 className="text-2xl md:text-4xl font-black text-black">
                    Who is the Fake Artist?
                </h2>
                {!isFakeArtist && wordReminder && wordReminder !== '???' && (
                    <p className="text-xs font-bold text-gray-700">
                        Secret word was <span className="text-black font-black">{wordReminder}</span>
                    </p>
                )}
                <p className="text-sm md:text-base text-gray-600 font-bold">
                    {hasVoted
                        ? `Vote locked in. Waiting for others (${votedCount}/${connectedPlayers.length})`
                        : `Pick the player who didn't know the secret word (${votedCount}/${connectedPlayers.length} voted)`}
                </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {connectedPlayers.map((player) => {
                    const isMe = player.id === myId;
                    const disabled = isMe || hasVoted;
                    const avatar = getAvatarById(player.avatarId);

                    return (
                        <button
                            key={player.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                                soundManager.playPop();
                                onVote(player.id);
                            }}
                            className={`p-3.5 rounded-2xl border-[3px] border-black flex flex-col items-center gap-2 transition-transform ${
                                isMe
                                    ? 'bg-gray-100 opacity-70 cursor-not-allowed'
                                    : hasVoted
                                    ? 'bg-white opacity-80 cursor-default'
                                    : 'bg-white hover:bg-yellow-100 hover:-translate-y-1 shadow-cartoon active:translate-y-0'
                            }`}
                        >
                            <div className="relative w-16 h-16 rounded-2xl border-2 border-black bg-white flex items-center justify-center overflow-hidden">
                                <div className="absolute inset-0 opacity-20" style={{ backgroundColor: avatar.color }} />
                                <div className="w-12 h-12 z-10">{avatar.component}</div>
                            </div>
                            <span className="font-black text-sm text-black truncate max-w-full">
                                {player.name} {isMe ? '(You)' : ''}
                            </span>
                            {player.hasVoted && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-black text-green-700 bg-green-100 px-2 py-0.5 rounded-full border border-green-400">
                                    <CheckCircle className="w-3 h-3" /> Voted
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default VotingPanel;
