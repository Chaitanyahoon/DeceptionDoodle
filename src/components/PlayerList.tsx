// import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, CheckCircle, Crown, Eye } from 'lucide-react';
import type { Player, Spectator } from '../network/types';
import { getAvatarById } from '../data/avatars';

interface PlayerListProps {
    players: Player[];
    spectators?: Spectator[];
    currentDrawerId?: string;
    myId?: string;
}

const PlayerList = ({ players, spectators = [], currentDrawerId, myId }: PlayerListProps) => {
    // Sort: Score descending
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    const activeSpectators = spectators.filter(s => s.isConnected !== false);

    return (
        <div className="card-cartoon p-3 h-full flex flex-col gap-3" role="list" aria-label="Players">
            <h3 className="font-black text-black dark:text-slate-100 uppercase tracking-wider text-xs border-b-2 border-gray-100 dark:border-slate-700 pb-2">
                Players ({players.length})
            </h3>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {sortedPlayers.map((player, index) => {
                    const isDrawer = player.id === currentDrawerId;
                    const isMe = player.id === myId;
                    const avatar = getAvatarById(player.avatarId);

                    const rankColor = index === 0 ? "text-yellow-500" : index === 1 ? "text-gray-400" : index === 2 ? "text-orange-400" : "text-gray-300 dark:text-slate-500";

                    return (
                        <div
                            key={player.id}
                            role="listitem"
                            aria-current={isDrawer ? 'true' : undefined}
                            className={`flex items-center gap-2 p-1.5 rounded-xl transition-colors
                                ${isDrawer
                                    ? 'bg-yellow-50 dark:bg-yellow-500/15 border-2 border-yellow-500 shadow-[3px_3px_0px_#F59E0B]'
                                    : player.hasGuessed
                                      ? 'bg-green-50/70 dark:bg-emerald-500/15 border-2 border-transparent'
                                      : 'bg-white dark:bg-slate-800/80 border-2 border-transparent hover:border-gray-100 dark:hover:border-slate-600'}`}
                        >
                            {/* Rank */}
                            <div className={`font-black text-xs w-3.5 text-center shrink-0 ${rankColor}`}>
                                {index + 1}
                            </div>

                            {/* Avatar */}
                            <div className="relative shrink-0">
                                <div className={`w-9 h-9 rounded-full border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 overflow-hidden flex items-center justify-center p-0.5 ${isMe ? 'ring-2 ring-indigo-300 dark:ring-sky-400' : ''} ${isDrawer ? 'ring-2 ring-yellow-400' : ''}`}>
                                    {avatar ? avatar.component : <div className="bg-gray-200 dark:bg-slate-700 w-full h-full rounded-full" />}
                                </div>
                                {player.isConnected === false && (
                                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                                        <span className="text-[9px] font-bold text-white">OFF</span>
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1 min-w-0">
                                    {player.isHost && (
                                        <span title="Room Host" className="shrink-0 text-amber-500" aria-label="Host">
                                            <Crown className="w-3.5 h-3.5 fill-amber-300" />
                                        </span>
                                    )}
                                    <span className={`text-sm font-bold truncate ${isMe ? 'text-indigo-600 dark:text-sky-300' : 'text-black dark:text-slate-100'}`}>
                                        {player.name}
                                    </span>
                                    {isMe && (
                                        <span className="shrink-0 text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-sky-900/70 text-indigo-700 dark:text-sky-300 border border-indigo-300 dark:border-sky-600 leading-none">
                                            You
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-xs text-gray-600 dark:text-slate-300 font-mono font-bold whitespace-nowrap shrink-0">
                                        {player.score} pts
                                    </span>
                                    {isDrawer && (
                                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[9px] font-black uppercase text-black bg-yellow-300 border border-black rounded-full shrink-0">
                                            <Pencil className="w-2.5 h-2.5" />
                                            Draw
                                        </span>
                                    )}
                                </div>
                            </div>

                            {player.hasGuessed && (
                                <CheckCircle className="w-4 h-4 text-green-500 fill-current shrink-0" />
                            )}
                        </div>
                    );
                })}
            </div>

            {activeSpectators.length > 0 && (
                <div className="border-t-2 border-gray-100 dark:border-slate-700 pt-2 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Spectating ({activeSpectators.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {activeSpectators.map(spec => (
                            <span
                                key={spec.id}
                                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border border-black dark:border-slate-500 ${
                                    spec.id === myId ? 'bg-blue-100 text-black' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200'
                                }`}
                            >
                                <span className="max-w-[110px] truncate">
                                    {spec.name}
                                    {spec.id === myId ? ' (You)' : ''}
                                </span>
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PlayerList;
