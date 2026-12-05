import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePeer } from '../network/PeerContext';
import { Play, Users, ArrowRight, Zap, Eye, EyeOff, Globe, Lock, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AVATARS } from '../data/avatars';
import { WORD_CATEGORIES, type WordCategory } from '../data/words';
import AvatarSelector from './AvatarSelector';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';
import type { GameSettings } from '../network/types';
import { peerManager } from '../network/PeerManager';
import { useToast } from '../hooks/useToast';
import { sanitizeName } from '../utils/validation';
import {
    fetchPublicRooms,
    pickQuickPlayRoom,
    type PublicRoomListing
} from '../utils/publicRooms';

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
    const [publicRooms, setPublicRooms] = useState<PublicRoomListing[]>([]);
    const [isLoadingRooms, setIsLoadingRooms] = useState(false);
    const [joiningRoomId, setJoiningRoomId] = useState<string | null>(null);
    const nameInputRef = useRef<HTMLInputElement>(null);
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
            return { rounds, drawTime, gameMode, difficulty, category, isPublic: false };
        } catch {
            return { rounds: 3, drawTime: 60, gameMode: 'CLASSIC', difficulty: 'mix', category: 'Mix', isPublic: false };
        }
    });

    const loadPublicRooms = useCallback(async (quiet = false) => {
        if (!quiet) setIsLoadingRooms(true);
        try {
            const { rooms } = await fetchPublicRooms();
            setPublicRooms(rooms);
        } finally {
            if (!quiet) setIsLoadingRooms(false);
        }
    }, []);

    useEffect(() => {
        void loadPublicRooms(true);
        const interval = setInterval(() => {
            if (typeof document === 'undefined' || !document.hidden) {
                void loadPublicRooms(true);
            }
        }, 15000);
        return () => clearInterval(interval);
    }, [loadPublicRooms]);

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

    const joinPublicRoom = async (room: PublicRoomListing) => {
        const cleanName = sanitizeName(name);
        if (!cleanName) {
            showToast('Enter your name first to join!', 'error');
            nameInputRef.current?.focus();
            return;
        }
        setJoiningRoomId(room.roomId);
        try {
            const useCloud = Boolean(room.sigCloud);
            await initialize(useCloud ? { forceCloudSignaling: true } : undefined);
            const search = useCloud || peerManager.isUsingFallbackSignaling() ? '?sig=cloud' : '';
            navigate(`/room/${room.roomId}${search}`, { state: { playerName: cleanName, avatarId: selectedAvatar } });
        } catch (err) {
            console.error('Failed to join public room', err);
            showToast('Could not connect to room. Please refresh list.', 'error');
            setJoiningRoomId(null);
        }
    };

    const handleQuickPlay = () => {
        const best = pickQuickPlayRoom(publicRooms);
        if (!best) {
            showToast('No public rooms available right now.', 'info');
            return;
        }
        void joinPublicRoom(best);
    };

    return (
        <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden flex flex-col items-center justify-center px-3 sm:px-6 py-2.5 sm:py-4 relative z-10">
            <div className="fixed top-3 right-3 sm:top-4 sm:right-5 z-30">
                <ThemeToggle />
            </div>

            {/* Settings Modal */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.94, y: 12, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.96, y: 8, opacity: 0 }}
                            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                            className="card-cartoon p-4 sm:p-5 w-full max-w-md max-h-[92dvh] overflow-y-auto space-y-3 relative"
                        >
                            <h2 className="text-xl sm:text-2xl font-black text-center text-black dark:text-slate-100">Room Settings</h2>

                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <label className="text-xs text-gray-600 dark:text-slate-400 font-black uppercase tracking-wider">Game Mode</label>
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
                                                        : 'bg-white dark:bg-slate-800 border-black dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                                }`}
                                            >
                                                <span className="text-sm">{m.label}</span>
                                                <span className="text-[10px] font-bold opacity-75">{m.hint}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs text-gray-600 dark:text-slate-400 font-black uppercase tracking-wider">Word Topic</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {WORD_CATEGORIES.map(cat => (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => updateSettings({ category: cat })}
                                                className={`py-1 px-2.5 rounded-lg text-[11px] font-black border-2 border-black dark:border-slate-500 transition-colors ${
                                                    (settings.category || 'Mix') === cat
                                                        ? 'bg-secondary text-black shadow-cartoon-sm border-black'
                                                        : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                                }`}
                                            >
                                                {cat === 'Mix' ? 'All Topics' : cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs text-gray-600 dark:text-slate-400 font-black uppercase tracking-wider">Word Difficulty</label>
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
                                                        : 'bg-white dark:bg-slate-800 border-black dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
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
                                            <label className="text-xs text-gray-600 dark:text-slate-400 font-black uppercase tracking-wider">Rounds</label>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    aria-label="Decrease rounds"
                                                    onClick={() => updateSettings({ rounds: Math.max(1, settingsRef.current.rounds - 1) })}
                                                    className="w-6 h-6 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 text-black dark:text-slate-100 font-black text-xs hover:bg-gray-100 dark:hover:bg-slate-700"
                                                >
                                                    -
                                                </button>
                                                <span className="text-xs font-black bg-yellow-100 border-2 border-black px-2 py-0.5 rounded-lg min-w-[40px] text-center text-black">
                                                    {settings.rounds}
                                                </span>
                                                <button
                                                    type="button"
                                                    aria-label="Increase rounds"
                                                    onClick={() => updateSettings({ rounds: Math.min(10, settingsRef.current.rounds + 1) })}
                                                    className="w-6 h-6 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 text-black dark:text-slate-100 font-black text-xs hover:bg-gray-100 dark:hover:bg-slate-700"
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
                                                            : 'bg-white dark:bg-slate-800 border-black dark:border-slate-500 text-gray-500 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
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
                                            <label className="text-xs text-gray-600 dark:text-slate-400 font-black uppercase tracking-wider">Draw Time</label>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    aria-label="Decrease draw time"
                                                    onClick={() => updateSettings({ drawTime: Math.max(30, settingsRef.current.drawTime - 15) })}
                                                    className="w-6 h-6 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 text-black dark:text-slate-100 font-black text-xs hover:bg-gray-100 dark:hover:bg-slate-700"
                                                >
                                                    -
                                                </button>
                                                <span className="text-xs font-black bg-yellow-100 border-2 border-black px-2 py-0.5 rounded-lg min-w-[44px] text-center text-black">
                                                    {settings.drawTime}s
                                                </span>
                                                <button
                                                    type="button"
                                                    aria-label="Increase draw time"
                                                    onClick={() => updateSettings({ drawTime: Math.min(120, settingsRef.current.drawTime + 15) })}
                                                    className="w-6 h-6 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 text-black dark:text-slate-100 font-black text-xs hover:bg-gray-100 dark:hover:bg-slate-700"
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
                                                            : 'bg-white dark:bg-slate-800 border-black dark:border-slate-500 text-gray-500 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                                    }`}
                                                >
                                                    <span className="text-xs">{t.value}s</span>
                                                    <span className="text-[9px] font-bold opacity-75">{t.hint}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs text-gray-600 dark:text-slate-400 font-black uppercase tracking-wider">Visibility</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => updateSettings({ isPublic: false })}
                                            aria-pressed={!settings.isPublic}
                                            className={`py-1.5 px-2.5 rounded-xl font-black border-[2.5px] flex items-center justify-center gap-1.5 text-xs ${
                                                !settings.isPublic
                                                    ? 'bg-primary border-black text-black shadow-cartoon-sm'
                                                    : 'bg-white dark:bg-slate-800 border-black dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                            }`}
                                        >
                                            <Lock className="w-3.5 h-3.5" />
                                            Private
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => updateSettings({ isPublic: true })}
                                            aria-pressed={Boolean(settings.isPublic)}
                                            className={`py-1.5 px-2.5 rounded-xl font-black border-[2.5px] flex items-center justify-center gap-1.5 text-xs ${
                                                settings.isPublic
                                                    ? 'bg-green-300 border-black text-black shadow-cartoon-sm'
                                                    : 'bg-white dark:bg-slate-800 border-black dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                            }`}
                                        >
                                            <Globe className="w-3.5 h-3.5" />
                                            Public Lobby
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowSettings(false)}
                                    className="flex-1 py-2.5 rounded-xl font-black text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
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
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-4xl flex flex-col items-center gap-2.5 sm:gap-3"
            >
                <BrandLogo size="hero" />

                <div className="w-full card-cartoon p-4 sm:p-5 lg:p-6">
                    <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] gap-4 lg:gap-6 items-start">
                        <div className="w-full min-w-0">
                            <AvatarSelector
                                currentAvatarId={selectedAvatar}
                                onSelect={setSelectedAvatar}
                            />
                        </div>

                        <div className="w-full min-w-0 flex flex-col gap-3">
                            <form onSubmit={handleJoinRoom} className="space-y-2.5">
                                <div className="relative">
                                    <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-400" />
                                    <input
                                        ref={nameInputRef}
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your Name"
                                        maxLength={20}
                                        className="w-full input-cartoon pl-10 pr-3 py-2.5 sm:py-3 text-sm sm:text-base"
                                        required
                                    />
                                </div>
                                <div className="relative">
                                    <Zap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-400" />
                                    <input
                                        type={hideRoomCode ? 'password' : 'text'}
                                        value={joinId}
                                        onChange={(e) => setJoinId(e.target.value.toUpperCase())}
                                        placeholder="Room Code (to join)"
                                        maxLength={12}
                                        className="w-full input-cartoon pl-10 pr-11 py-2.5 sm:py-3 text-sm sm:text-base font-mono uppercase tracking-wider"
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
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-500 dark:text-slate-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700"
                                    >
                                        {hideRoomCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                                    <button
                                        type="button"
                                        onClick={handleCreateClick}
                                        disabled={isCreating || !name.trim()}
                                        className="flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Play className="w-4 h-4 fill-current" />
                                        <span className="font-black text-sm tracking-wide">Create</span>
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={!name.trim() || !joinId.trim()}
                                        className="flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <span className="font-black text-sm tracking-wide">Join</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </form>

                            {/* Compact Public Rooms & Quick Play */}
                            <div className="pt-2.5 border-t-2 border-dashed border-gray-200 dark:border-slate-600 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
                                        <span className="text-xs font-black uppercase tracking-wider text-gray-700 dark:text-slate-200 truncate">
                                            Public Rooms ({publicRooms.length})
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => void loadPublicRooms(false)}
                                            aria-label="Refresh public rooms"
                                            title="Refresh public rooms"
                                            className="p-1.5 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 text-black dark:text-slate-100 hover:bg-gray-50 dark:hover:bg-slate-700"
                                        >
                                            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRooms ? 'animate-spin' : ''}`} />
                                        </button>
                                        {publicRooms.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleQuickPlay}
                                                disabled={joiningRoomId !== null}
                                                className="px-2.5 py-1 rounded-lg border-2 border-black bg-primary hover:brightness-105 text-black font-black text-xs shadow-cartoon-sm disabled:opacity-50"
                                            >
                                                Quick Play
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="max-h-[112px] sm:max-h-[130px] overflow-y-auto space-y-1.5 pr-0.5">
                                    {publicRooms.length === 0 ? (
                                        <p className="text-xs font-bold text-gray-500 dark:text-slate-400 text-center py-2 bg-slate-50 dark:bg-slate-800/70 rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-600">
                                            No public rooms open right now — create one with Public Lobby!
                                        </p>
                                    ) : (
                                        publicRooms.map(room => {
                                            const isInLobby = room.currentState === 'LOBBY' && room.playerCount < room.maxPlayers;
                                            return (
                                                <motion.div
                                                    key={room.roomId}
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border-2 border-black dark:border-slate-500 bg-paper text-left"
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="text-xs font-black text-black dark:text-slate-100 truncate">
                                                                {room.hostName}
                                                            </span>
                                                            <span
                                                                className={`text-[10px] font-black px-1.5 py-0.5 rounded border border-black shrink-0 ${
                                                                    room.gameMode === 'FAKE_ARTIST' ? 'bg-red-100 text-red-900' : 'bg-green-100 text-green-900'
                                                                }`}
                                                            >
                                                                {room.gameMode === 'FAKE_ARTIST' ? 'Fake Artist' : 'Classic'}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] font-bold text-gray-600 dark:text-slate-300 truncate">
                                                            {room.playerCount}/{room.maxPlayers} players ·{' '}
                                                            {room.currentState === 'LOBBY'
                                                                ? 'In Lobby'
                                                                : `Round ${room.round}/${room.totalRounds} · Live`}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        disabled={joiningRoomId !== null}
                                                        onClick={() => void joinPublicRoom(room)}
                                                        className={`px-3 py-1 rounded-lg border-2 border-black font-black text-xs shrink-0 shadow-cartoon-sm disabled:opacity-50 ${
                                                            isInLobby
                                                                ? 'bg-primary text-black hover:brightness-105'
                                                                : 'bg-blue-100 text-black hover:bg-blue-200'
                                                        }`}
                                                    >
                                                        {joiningRoomId === room.roomId ? '...' : isInLobby ? 'Join' : 'Watch'}
                                                    </button>
                                                </motion.div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default LobbyScreen;
