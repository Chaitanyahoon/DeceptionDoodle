import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePeer } from '../network/PeerContext';
import { Play, Users, ArrowRight, Zap, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { AVATARS } from '../data/avatars';
import { WORD_CATEGORIES, type WordCategory } from '../data/words';
import AvatarSelector from './AvatarSelector';
import BrandLogo from './BrandLogo';
import type { GameSettings } from '../network/types';
import { peerManager } from '../network/PeerManager';
import { useToast } from '../hooks/useToast';
import { sanitizeName } from '../utils/validation';

const PLAYER_NAME_KEY = 'deception-doodle-player-name';
const PLAYER_AVATAR_KEY = 'deception-doodle-player-avatar';
const GAME_SETTINGS_KEY = 'deception-doodle-game-settings';
const STREAMER_MODE_KEY = 'deception-doodle-streamer-mode';

const LobbyScreen = () => {
    const location = useLocation();
    const { showToast } = useToast();
    const [joinId, setJoinId] = useState(() => {
        const params = new URLSearchParams(location.search);
        return (params.get('join') || '').trim().toUpperCase();
    });
    const forceCloudSignaling = new URLSearchParams(location.search).get('sig') === 'cloud';
    const [name, setName] = useState(() => localStorage.getItem(PLAYER_NAME_KEY) || '');
    const [selectedAvatar, setSelectedAvatar] = useState(() => localStorage.getItem(PLAYER_AVATAR_KEY) || AVATARS[0].id);
    const navigate = useNavigate();
    const { initialize } = usePeer();
    const [isCreating, setIsCreating] = useState(false);
    const [hideRoomCode, setHideRoomCode] = useState<boolean>(() => {
        try {
            return localStorage.getItem(STREAMER_MODE_KEY) === 'true';
        } catch {
            return false;
        }
    });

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

    const settingsRef = useRef<GameSettings>(settings);

    const updateSettings = (patch: Partial<GameSettings>) => {
        const next = { ...settingsRef.current, ...patch };
        settingsRef.current = next;
        setSettings(next);
    };

    useEffect(() => {
        settingsRef.current = settings;
        localStorage.setItem(GAME_SETTINGS_KEY, JSON.stringify(settings));
    }, [settings]);

    const handleCreateClick = () => {
        if (!name.trim()) return;
        setShowSettings(true);
    };

    const handleStartGame = async () => {
        const cleanName = sanitizeName(name);
        if (!cleanName) return;
        const chosenSettings = settingsRef.current;
        setIsCreating(true);
        try {
            const id = await initialize();
            const search = peerManager.isUsingFallbackSignaling() ? '?sig=cloud' : '';
            navigate(`/room/${id}${search}`, { state: { playerName: cleanName, avatarId: selectedAvatar, settings: chosenSettings } });
        } catch (err) {
            console.error('Failed to create room', err);
            showToast('Could not connect to signaling server. Please retry.', 'error');
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanName = sanitizeName(name);
        const cleanJoinId = joinId.trim().toUpperCase();
        if (!cleanJoinId || !cleanName) return;
        try {
            await initialize(forceCloudSignaling ? { forceCloudSignaling: true } : undefined);
            const search = forceCloudSignaling || peerManager.isUsingFallbackSignaling() ? '?sig=cloud' : '';
            navigate(`/room/${cleanJoinId}${search}`, { state: { playerName: cleanName, avatarId: selectedAvatar } });
        } catch (err) {
            console.error('Failed to join', err);
            showToast('Could not reach signaling server. Please retry.', 'error');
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
                        className="card-cartoon p-4 sm:p-5 w-full max-w-md max-h-[92dvh] overflow-y-auto space-y-3 relative"
                    >
                        <h2 className="text-xl sm:text-2xl font-black text-center text-black">Room Settings</h2>

                        <div className="space-y-3">
                            <div className="space-y-1">
                                <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Game Mode</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {([
                                        { id: 'CLASSIC', label: 'Classic', hint: 'Draw & Guess (2+)' },
                                        { id: 'FAKE_ARTIST', label: 'Fake Artist', hint: 'Shared Topic, 1 Spy (3+)' }
                                    ] as const).map(m => (
                                        <button
                                            key={m.id}
                                            type="button"
                                            onClick={() => updateSettings({ gameMode: m.id })}
                                            className={`py-1.5 px-2.5 rounded-xl font-black border-[3px] transition-transform flex flex-col items-center leading-tight ${
                                                (settings.gameMode || 'CLASSIC') === m.id
                                                    ? 'bg-primary border-black text-black shadow-cartoon-sm -translate-y-0.5'
                                                    : 'bg-white border-black text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="text-sm">{m.label}</span>
                                            <span className="text-[10px] font-bold opacity-75">{m.hint}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Word Topic</label>
                                <div className="flex flex-wrap gap-1.5">
                                    {WORD_CATEGORIES.map(cat => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => updateSettings({ category: cat })}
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

                            <div className="space-y-1">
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
                                            onClick={() => updateSettings({ difficulty: d.id })}
                                            className={`py-1.5 px-2 rounded-xl text-xs font-black border-[2.5px] transition-colors ${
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

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-1">
                                        <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Rounds</label>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                aria-label="Decrease rounds"
                                                onClick={() => updateSettings({ rounds: Math.max(1, settingsRef.current.rounds - 1) })}
                                                className="w-6 h-6 rounded-lg border-2 border-black bg-white font-black text-xs hover:bg-gray-100"
                                            >
                                                -
                                            </button>
                                            <span className="text-xs font-black bg-yellow-100 border-2 border-black px-2 py-0.5 rounded-lg min-w-[40px] text-center">
                                                {settings.rounds}
                                            </span>
                                            <button
                                                type="button"
                                                aria-label="Increase rounds"
                                                onClick={() => updateSettings({ rounds: Math.min(10, settingsRef.current.rounds + 1) })}
                                                className="w-6 h-6 rounded-lg border-2 border-black bg-white font-black text-xs hover:bg-gray-100"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {[
                                            { value: 2, hint: 'Quick' },
                                            { value: 3, hint: 'Std' },
                                            { value: 5, hint: 'Long' }
                                        ].map(r => (
                                            <button
                                                key={r.value}
                                                type="button"
                                                onClick={() => updateSettings({ rounds: r.value })}
                                                className={`py-1.5 px-1 rounded-xl font-black border-2 transition-transform flex flex-col items-center leading-tight ${
                                                    settings.rounds === r.value
                                                        ? 'bg-primary border-black text-black shadow-cartoon-sm -translate-y-0.5'
                                                        : 'bg-white border-black text-gray-500 hover:bg-gray-50'
                                                }`}
                                            >
                                                <span className="text-xs">{r.value}</span>
                                                <span className="text-[9px] font-bold opacity-75">{r.hint}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-1">
                                        <label className="text-xs text-gray-600 font-black uppercase tracking-wider">Draw Time</label>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                aria-label="Decrease draw time"
                                                onClick={() => updateSettings({ drawTime: Math.max(30, settingsRef.current.drawTime - 15) })}
                                                className="w-6 h-6 rounded-lg border-2 border-black bg-white font-black text-xs hover:bg-gray-100"
                                            >
                                                -
                                            </button>
                                            <span className="text-xs font-black bg-yellow-100 border-2 border-black px-2 py-0.5 rounded-lg min-w-[44px] text-center">
                                                {settings.drawTime}s
                                            </span>
                                            <button
                                                type="button"
                                                aria-label="Increase draw time"
                                                onClick={() => updateSettings({ drawTime: Math.min(120, settingsRef.current.drawTime + 15) })}
                                                className="w-6 h-6 rounded-lg border-2 border-black bg-white font-black text-xs hover:bg-gray-100"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {[
                                            { value: 45, hint: 'Fast' },
                                            { value: 60, hint: 'Normal' },
                                            { value: 90, hint: 'Relax' }
                                        ].map(t => (
                                            <button
                                                key={t.value}
                                                type="button"
                                                onClick={() => updateSettings({ drawTime: t.value })}
                                                className={`py-1.5 px-1 rounded-xl font-black border-2 transition-transform flex flex-col items-center leading-tight ${
                                                    settings.drawTime === t.value
                                                        ? 'bg-primary border-black text-black shadow-cartoon-sm -translate-y-0.5'
                                                        : 'bg-white border-black text-gray-500 hover:bg-gray-50'
                                                }`}
                                            >
                                                <span className="text-xs">{t.value}s</span>
                                                <span className="text-[9px] font-bold opacity-75">{t.hint}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => setShowSettings(false)}
                                className="flex-1 py-2.5 rounded-xl font-black text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleStartGame}
                                disabled={isCreating}
                                className="flex-[2] py-3 btn-primary text-base shadow-cartoon"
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
                                    type={hideRoomCode ? 'password' : 'text'}
                                    value={joinId}
                                    onChange={(e) => setJoinId(e.target.value.toUpperCase())}
                                    placeholder="Room Code (to join)"
                                    maxLength={12}
                                    className="w-full input-cartoon pl-12 pr-12 py-3 font-mono uppercase tracking-wider"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setHideRoomCode(prev => {
                                            const next = !prev;
                                            try {
                                                localStorage.setItem(STREAMER_MODE_KEY, String(next));
                                            } catch {
                                                // Ignore storage errors
                                            }
                                            return next;
                                        });
                                    }}
                                    aria-pressed={hideRoomCode}
                                    aria-label={hideRoomCode ? 'Show room code' : 'Hide room code (Streamer Mode)'}
                                    title={hideRoomCode ? 'Show room code' : 'Hide room code (Streamer Mode)'}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-500 hover:text-black hover:bg-gray-100"
                                >
                                    {hideRoomCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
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
