import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePeer } from '../network/PeerContext';
import { Play, Users, ArrowRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { AVATARS } from '../data/avatars';
import { WORD_CATEGORIES, type WordCategory } from '../data/words';
import AvatarSelector from './AvatarSelector';
import BrandLogo from './BrandLogo';
import type { GameSettings } from '../network/types';
import { sanitizeName } from '../utils/validation';

const PLAYER_NAME_KEY = 'deception-doodle-player-name';
const PLAYER_AVATAR_KEY = 'deception-doodle-player-avatar';
const GAME_SETTINGS_KEY = 'deception-doodle-game-settings';

const LobbyScreen = () => {
    const location = useLocation();
    const [joinId, setJoinId] = useState(() => {
        const params = new URLSearchParams(location.search);
        return (params.get('join') || '').trim().toUpperCase();
    });
    const [name, setName] = useState(() => localStorage.getItem(PLAYER_NAME_KEY) || '');
    const [selectedAvatar, setSelectedAvatar] = useState(() => localStorage.getItem(PLAYER_AVATAR_KEY) || AVATARS[0].id);
    const navigate = useNavigate();
    const { initialize } = usePeer();
    const [isCreating, setIsCreating] = useState(false);

    const [showSettings, setShowSettings] = useState(false);
    const [settings, setSettings] = useState<GameSettings>(() => {
        try {
            const stored = localStorage.getItem(GAME_SETTINGS_KEY);
            const parsed = stored ? (JSON.parse(stored) as GameSettings) : null;
            const rounds = typeof parsed?.rounds === 'number' && parsed.rounds >= 1 && parsed.rounds <= 10 ? parsed.rounds : 3;
            const drawTime = typeof parsed?.drawTime === 'number' && parsed.drawTime >= 30 && parsed.drawTime <= 120 ? parsed.drawTime : 60;
            const gameMode = parsed?.gameMode === 'FAKE_ARTIST' ? 'FAKE_ARTIST' : 'CLASSIC';
            const difficulty =
                parsed?.difficulty === 'easy' || parsed?.difficulty === 'medium' || parsed?.difficulty === 'hard'
                    ? parsed.difficulty
                    : 'mix';
            const category: WordCategory = WORD_CATEGORIES.includes(parsed?.category as WordCategory)
                ? (parsed?.category as WordCategory)
                : 'Mix';
            return { rounds, drawTime, gameMode, difficulty, category };
        } catch {
            return { rounds: 3, drawTime: 60, gameMode: 'CLASSIC', difficulty: 'mix', category: 'Mix' };
        }
    });

    useEffect(() => {
        localStorage.setItem(PLAYER_NAME_KEY, name);
    }, [name]);

    useEffect(() => {
        localStorage.setItem(PLAYER_AVATAR_KEY, selectedAvatar);
    }, [selectedAvatar]);

    useEffect(() => {
        localStorage.setItem(GAME_SETTINGS_KEY, JSON.stringify(settings));
    }, [settings]);

    const handleCreateClick = () => {
        if (!name.trim()) return;
        setShowSettings(true);
    };

    const handleStartGame = async () => {
        const cleanName = sanitizeName(name);
        if (!cleanName) return;
        setIsCreating(true);
        try {
            const id = await initialize();
            navigate(`/room/${id}`, { state: { playerName: cleanName, avatarId: selectedAvatar, settings } });
        } catch (err) {
            console.error('Failed to create room', err);
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanName = sanitizeName(name);
        const cleanJoinId = joinId.trim().toUpperCase();
        if (!cleanJoinId || !cleanName) return;
        try {
            await initialize();
            navigate(`/room/${cleanJoinId}`, { state: { playerName: cleanName, avatarId: selectedAvatar } });
        } catch (err) {
            console.error('Failed to join', err);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[100dvh] px-4 py-4 sm:py-6 relative z-10">
            {/* Settings Modal */}
            {showSettings && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ scale: 0.94, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="card-cartoon p-5 sm:p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto space-y-4 relative"
                    >
                        <h2 className="text-2xl font-black text-center text-black">Room Settings</h2>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Game Mode</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {([
                                        { id: 'CLASSIC', label: 'Classic', hint: 'Draw & Guess (2+)' },
                                        { id: 'FAKE_ARTIST', label: 'Fake Artist', hint: 'Shared Topic, 1 Spy (3+)' }
                                    ] as const).map(m => (
                                        <button
                                            key={m.id}
                                            type="button"
                                            onClick={() => setSettings(s => ({ ...s, gameMode: m.id }))}
                                            className={`py-2 px-3 rounded-xl font-black border-[3px] transition-transform flex flex-col items-center leading-tight ${
                                                (settings.gameMode || 'CLASSIC') === m.id
                                                    ? 'bg-primary border-black text-black shadow-[3px_3px_0px_#000] -translate-y-0.5'
                                                    : 'bg-white border-black text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="text-sm">{m.label}</span>
                                            <span className="text-[10px] font-bold opacity-75">{m.hint}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Word Topic</label>
                                <div className="flex flex-wrap gap-1.5">
                                    {WORD_CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setSettings(s => ({ ...s, category: cat }))}
                                            className={`py-1 px-2.5 rounded-lg text-[11px] font-black border-2 border-black transition-colors ${
                                                (settings.category || 'Mix') === cat
                                                    ? 'bg-secondary text-black shadow-cartoon-sm'
                                                    : 'bg-white text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            {cat === 'Mix' ? 'All Topics' : cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Word Difficulty</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {([
                                        { id: 'mix', label: 'Mix' },
                                        { id: 'easy', label: 'Easy' },
                                        { id: 'medium', label: 'Medium' },
                                        { id: 'hard', label: 'Hard' }
                                    ] as const).map(d => (
                                        <button
                                            key={d.id}
                                            type="button"
                                            onClick={() => setSettings(s => ({ ...s, difficulty: d.id }))}
                                            className={`py-2 px-2 rounded-xl text-xs font-black border-[2.5px] transition-colors ${
                                                (settings.difficulty || 'mix') === d.id
                                                    ? 'bg-primary border-black text-black shadow-cartoon-sm'
                                                    : 'bg-white border-black text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            {d.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Rounds</label>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            aria-label="Decrease rounds"
                                            onClick={() => setSettings(s => ({ ...s, rounds: Math.max(1, s.rounds - 1) }))}
                                            className="w-7 h-7 rounded-lg border-2 border-black bg-white font-black hover:bg-gray-100"
                                        >
                                            -
                                        </button>
                                        <span className="text-xs font-black bg-yellow-100 border-2 border-black px-2.5 py-1 rounded-lg min-w-[74px] text-center">
                                            {settings.rounds} {settings.rounds === 1 ? 'Round' : 'Rounds'}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Increase rounds"
                                            onClick={() => setSettings(s => ({ ...s, rounds: Math.min(10, s.rounds + 1) }))}
                                            className="w-7 h-7 rounded-lg border-2 border-black bg-white font-black hover:bg-gray-100"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: 2, hint: 'Quick' },
                                        { value: 3, hint: 'Standard' },
                                        { value: 5, hint: 'Long' }
                                    ].map(r => (
                                        <button
                                            key={r.value}
                                            type="button"
                                            onClick={() => setSettings(s => ({ ...s, rounds: r.value }))}
                                            className={`py-2 px-2 rounded-xl font-black border-[2.5px] transition-transform flex flex-col items-center leading-tight ${
                                                settings.rounds === r.value
                                                    ? 'bg-[#FFEB3B] border-black text-black shadow-[3px_3px_0px_#000] -translate-y-0.5'
                                                    : 'bg-white border-black text-gray-500 hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="text-sm">{r.value}</span>
                                            <span className="text-[10px] font-bold uppercase opacity-75">{r.hint}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Draw Time</label>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            aria-label="Decrease draw time"
                                            onClick={() => setSettings(s => ({ ...s, drawTime: Math.max(30, s.drawTime - 15) }))}
                                            className="w-7 h-7 rounded-lg border-2 border-black bg-white font-black hover:bg-gray-100"
                                        >
                                            -
                                        </button>
                                        <span className="text-xs font-black bg-yellow-100 border-2 border-black px-2.5 py-1 rounded-lg min-w-[74px] text-center">
                                            {settings.drawTime}s
                                        </span>
                                        <button
                                            type="button"
                                            aria-label="Increase draw time"
                                            onClick={() => setSettings(s => ({ ...s, drawTime: Math.min(120, s.drawTime + 15) }))}
                                            className="w-7 h-7 rounded-lg border-2 border-black bg-white font-black hover:bg-gray-100"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { value: 45, hint: 'Fast' },
                                        { value: 60, hint: 'Normal' },
                                        { value: 90, hint: 'Relaxed' }
                                    ].map(t => (
                                        <button
                                            key={t.value}
                                            type="button"
                                            onClick={() => setSettings(s => ({ ...s, drawTime: t.value }))}
                                            className={`py-2 px-2 rounded-xl font-black border-[2.5px] transition-transform flex flex-col items-center leading-tight ${
                                                settings.drawTime === t.value
                                                    ? 'bg-[#FFEB3B] border-black text-black shadow-[3px_3px_0px_#000] -translate-y-0.5'
                                                    : 'bg-white border-black text-gray-500 hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="text-sm">{t.value}s</span>
                                            <span className="text-[10px] font-bold uppercase opacity-75">{t.hint}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowSettings(false)}
                                className="flex-1 py-3 rounded-xl font-black text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleStartGame}
                                disabled={isCreating}
                                className="flex-[2] py-3.5 btn-primary text-base shadow-[4px_4px_0px_#000]"
                            >
                                {isCreating ? 'Creating...' : 'Create Room'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            <div className="w-full max-w-md space-y-4">
                <BrandLogo size="lg" />

                <div className="card-cartoon p-5 sm:p-6">
                    <form onSubmit={handleJoinRoom} className="space-y-4">
                        <AvatarSelector
                            currentAvatarId={selectedAvatar}
                            onSelect={setSelectedAvatar}
                        />

                        <div className="space-y-2.5">
                            <div className="relative">
                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your Name"
                                    maxLength={20}
                                    className="w-full input-cartoon pl-12 py-3"
                                    required
                                />
                            </div>
                            <div className="relative">
                                <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={joinId}
                                    onChange={(e) => setJoinId(e.target.value.toUpperCase())}
                                    placeholder="Room Code (to join)"
                                    maxLength={12}
                                    className="w-full input-cartoon pl-12 py-3 font-mono uppercase tracking-wider"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-0.5">
                            <button
                                type="button"
                                onClick={handleCreateClick}
                                disabled={isCreating || !name.trim()}
                                className="flex items-center justify-center gap-2 py-3.5 px-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Play className="w-4 h-4 fill-current" />
                                <span className="font-black text-sm tracking-wide">Create</span>
                            </button>
                            <button
                                type="submit"
                                disabled={!name.trim() || !joinId.trim()}
                                className="flex items-center justify-center gap-2 py-3.5 px-4 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="font-black text-sm tracking-wide">Join</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LobbyScreen;
