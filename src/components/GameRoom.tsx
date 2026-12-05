import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useGameHost } from '../hooks/useGameHost';
import { useGameClient } from '../hooks/useGameClient';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { usePeer } from '../network/PeerContext';
import { peerManager } from '../network/PeerManager';
import GameCanvas from './GameCanvas';
import type { CanvasRef, DrawingTool, GameSettings, StrokeAction } from '../network/types';
import ResultsView from './ResultsView';
import VotingPanel from './VotingPanel';
import { Clock, Copy, Volume2, VolumeX, LogOut, Send, Check, Vote, Eye, EyeOff, Globe, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import ThemeToggle from './ThemeToggle';

import DrawingToolbar from './DrawingToolbar';
import ChatPanel from './ChatPanel';
import WordSelectionPanel from './WordSelectionPanel';
import PlayerList from './PlayerList';
import LoadingScreen from './LoadingScreen'; // New Import
import { v4 as uuidv4 } from 'uuid';
import { soundManager } from '../utils/SoundManager';
import { getAvatarById } from '../data/avatars';
import { WORD_CATEGORIES } from '../data/words';
import { getHintMeta } from '../utils/gameLogic';
import AvatarSelector from './AvatarSelector';
import MobileTabs from './MobileTabs';
import OnboardingTooltip from './OnboardingTooltip';
import { useToast } from '../hooks/useToast';
import { maskRoomCode, type RoundArtwork } from '../utils/shareCard';
import { getHostPublishToken, publishPublicRoom, unpublishPublicRoom } from '../utils/publicRooms';

// Session storage keys
const ROOM_SESSION_KEY = 'deception-doodle-room-session';
const ROOM_STATE_KEY = 'deception-doodle-room-state';
const STREAMER_MODE_KEY = 'deception-doodle-streamer-mode';

interface RoomSession {
    roomId: string;
    playerName: string;
    avatarId: string;
    settings?: GameSettings;
    timestamp: number;
}

const GameRoom = () => {
    // ... (rest of imports/hooks logic kept same for now) ...
    // Play BGM on mount - DISABLED per user request for "Subtle Interaction" only
    // useEffect(() => {
    const [isMuted, setIsMuted] = useState(() => soundManager.isMuted());
    const toggleMute = () => {
        const newMuted = !isMuted;
        setIsMuted(newMuted);
        soundManager.setMuted(newMuted);
        if (!newMuted) soundManager.playPop();
    };
    const [streamerMode, setStreamerMode] = useState<boolean>(() => {
        try {
            return localStorage.getItem(STREAMER_MODE_KEY) === 'true';
        } catch {
            return false;
        }
    });
    const toggleStreamerMode = () => {
        setStreamerMode(prev => {
            const next = !prev;
            try {
                localStorage.setItem(STREAMER_MODE_KEY, String(next));
            } catch {
                // Ignore storage errors
            }
            return next;
        });
    };
    const { id: roomId } = useParams<{ id: string }>();
    const location = useLocation();
    const navigate = useNavigate();

    // Try to restore per-tab session data once per roomId, fallback to location state
    const sessionData = useMemo(() => {
        const stored = sessionStorage.getItem(ROOM_SESSION_KEY);
        if (stored) {
            try {
                const session: RoomSession = JSON.parse(stored);
                if (session.roomId === roomId && (Date.now() - session.timestamp) < 3600000) {
                    return session;
                }
            } catch (e) {
                console.warn('Failed to parse room session:', e);
            }
        }
        let savedAvatar = 'default-hero';
        try {
            savedAvatar = localStorage.getItem('deception-doodle-player-avatar') || 'default-hero';
        } catch {
            savedAvatar = 'default-hero';
        }
        return {
            playerName: location.state?.playerName || 'Anonymous',
            avatarId: location.state?.avatarId || savedAvatar,
            settings: location.state?.settings
        };
    }, [roomId, location.state?.playerName, location.state?.avatarId, location.state?.settings]);

    const playerName = sessionData.playerName;
    const [avatarId, setAvatarId] = useState<string>(sessionData.avatarId);
    useEffect(() => {
        setAvatarId(sessionData.avatarId);
    }, [sessionData.avatarId]);
    const settings = sessionData.settings;

    const { peerId, isInitialized, error: peerError, initialize, clearSession } = usePeer();
    const forceCloudSignaling = useMemo(
        () => new URLSearchParams(location.search).get('sig') === 'cloud',
        [location.search]
    );
    const loadTimeRef = useRef(Date.now());
    const initAttempted = useRef(false);
    const [isReconnecting, setIsReconnecting] = useState(false);

    // Auto-initialize if page refreshed or direct link
    useEffect(() => {
        if (!isInitialized && !initAttempted.current) {
            initAttempted.current = true;
            initialize(forceCloudSignaling ? { forceCloudSignaling: true } : undefined).catch(err =>
                console.error("Auto-init failed", err)
            );
        }
    }, [isInitialized, initialize, forceCloudSignaling]);

    // Save per-tab room session when we have valid data
    useEffect(() => {
        if (roomId && playerName && peerId) {
            const session: RoomSession = {
                roomId,
                playerName,
                avatarId,
                settings,
                timestamp: Date.now()
            };
            sessionStorage.setItem(ROOM_SESSION_KEY, JSON.stringify(session));
        }
    }, [roomId, playerName, avatarId, settings, peerId]);

    // Wake signaling WebSocket promptly when returning from mobile background or regaining connectivity
    useEffect(() => {
        const handleWake = () => {
            if (!document.hidden) {
                peerManager.ensureSignalingConnected();
            }
        };

        document.addEventListener('visibilitychange', handleWake);
        window.addEventListener('online', handleWake);
        return () => {
            document.removeEventListener('visibilitychange', handleWake);
            window.removeEventListener('online', handleWake);
        };
    }, []);

    const leaveGame = () => {
        if (isHost && roomId && gameState.settings.isPublic) {
            void unpublishPublicRoom(roomId, getHostPublishToken(roomId), true);
        }
        sessionStorage.removeItem(ROOM_SESSION_KEY);
        sessionStorage.removeItem(ROOM_STATE_KEY);

        if (!isHost) {
            clearSession();
        }

        navigate('/');
    };

    const handleRemoteStroke = (stroke: StrokeAction) => {
        if (canvasRef.current) {
            if ('type' in stroke) {
                if (stroke.type === 'UNDO') {
                    canvasRef.current.undo();
                } else if (stroke.type === 'REDO') {
                    canvasRef.current.redo();
                } else if (stroke.type === 'START') {
                    canvasRef.current.saveHistory();
                } else if (stroke.type === 'CLEAR') {
                    canvasRef.current.clear(true);
                } else if (stroke.type === 'SYNC') {
                    canvasRef.current.loadImage(stroke.dataUrl);
                } else if (stroke.type === 'BATCH') {
                    canvasRef.current.drawRemoteBatch(stroke.batch);
                }
            } else {
                canvasRef.current.drawRemoteStroke(stroke);
            }
        }
    };

    // Host Logic
    const isHost = peerId === roomId;
    const hostLogic = useGameHost(
        isHost,
        playerName,
        avatarId,
        settings,
        handleRemoteStroke,
        () => canvasRef.current?.exportImage() || ''
    );

    // Client Logic
    const clientLogic = useGameClient(roomId, playerName, avatarId, isHost, handleRemoteStroke);

    // Unified State (declared before Public Room heartbeat effects reference gameState)
    const gameState = isHost ? hostLogic.gameState : clientLogic.gameState;
    const connectionStatus = isHost ? 'connected' : clientLogic.connectionStatus; // ConnectionStatus type

    const isPublicRoom = Boolean(gameState.settings.isPublic);
    const activePlayerCount = Math.max(1, gameState.players.filter(p => p.isConnected !== false).length);
    const activeSpectatorCount = (gameState.spectators || []).filter(s => s.isConnected !== false).length;

    // Publish and heartbeat room metadata cleanly while host has Public visibility enabled
    useEffect(() => {
        if (!isHost || !isInitialized || !roomId || !isPublicRoom || gameState.currentState === 'RESULTS') {
            return;
        }
        const hostToken = getHostPublishToken(roomId);
        const syncNow = () => {
            void publishPublicRoom({
                roomId,
                hostToken,
                hostName: playerName,
                gameMode: gameState.gameMode,
                category: gameState.settings.category || 'Mix',
                playerCount: activePlayerCount,
                maxPlayers: 16,
                spectatorCount: activeSpectatorCount,
                currentState: gameState.currentState === 'LOBBY' ? 'LOBBY' : 'PLAYING',
                round: gameState.round || 1,
                totalRounds: gameState.settings.rounds || 3,
                sigCloud: peerManager.isUsingFallbackSignaling()
            });
        };

        syncNow();
        const heartbeat = setInterval(syncNow, 25000);
        const handlePageHide = () => {
            void unpublishPublicRoom(roomId, hostToken, true);
        };
        window.addEventListener('pagehide', handlePageHide);

        return () => {
            clearInterval(heartbeat);
            window.removeEventListener('pagehide', handlePageHide);
        };
    }, [
        isHost,
        isInitialized,
        roomId,
        isPublicRoom,
        playerName,
        gameState.gameMode,
        gameState.settings.category,
        gameState.settings.rounds,
        gameState.currentState,
        gameState.round,
        activePlayerCount,
        activeSpectatorCount
    ]);

    useEffect(() => {
        if (isHost && isInitialized && roomId && (!isPublicRoom || gameState.currentState === 'RESULTS')) {
            void unpublishPublicRoom(roomId, getHostPublishToken(roomId));
        }
    }, [isHost, isInitialized, roomId, isPublicRoom, gameState.currentState]);

    // Refs for stable handlers and to avoid calling setState directly inside effects
    const gameStateRef = useRef(gameState);
    useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

    const roomIdRef = useRef(roomId);
    useEffect(() => { roomIdRef.current = roomId; }, [roomId]);

    const isHostRef = useRef(isHost);
    useEffect(() => { isHostRef.current = isHost; }, [isHost]);

    // Handle beforeunload to save state using refs so the handler can remain stable
    useEffect(() => {
        const handleBeforeUnload = () => {
            const gs = gameStateRef.current;
            const rid = roomIdRef.current;
            const host = isHostRef.current;
            if (gs && rid) {
                try {
                    sessionStorage.setItem(ROOM_STATE_KEY, JSON.stringify({
                        roomId: rid,
                        gameState: gs,
                        isHost: host,
                        timestamp: Date.now()
                    }));
                } catch (e) {
                    console.warn('Failed to persist ROOM_STATE on unload', e);
                }
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    // SFX: Player Join
    const prevPlayerCount = useRef(gameState.players.length);
    useEffect(() => {
        if (gameState.players.length > prevPlayerCount.current) {
            soundManager.playJoin();
        }
        prevPlayerCount.current = gameState.players.length;
    }, [gameState.players.length]);

    // SFX: Chat Message & Correct Guess Chime
    const prevMsgCount = useRef(gameState.chatMessages.length);
    useEffect(() => {
        if (gameState.chatMessages.length > prevMsgCount.current) {
            const lastMsg = gameState.chatMessages[gameState.chatMessages.length - 1];
            if (lastMsg?.isCorrect) {
                soundManager.playSuccess();
            } else if (lastMsg && lastMsg.type !== 'SYSTEM') {
                soundManager.playMessage();
            }
        }
        prevMsgCount.current = gameState.chatMessages.length;
    }, [gameState.chatMessages]);

    const currentMatchKey = useMemo(() => {
        const msgs = gameState.chatMessages;
        for (let i = msgs.length - 1; i >= 0; i--) {
            if (msgs[i].type === 'SYSTEM' && msgs[i].text.startsWith('Game Started!')) {
                return msgs[i].id;
            }
        }
        return 'initial';
    }, [gameState.chatMessages]);

    const [artworkStore, setArtworkStore] = useState<{ matchKey: string; items: RoundArtwork[] }>({
        matchKey: 'initial',
        items: []
    });
    const lastCanvasCaptureRef = useRef<{
        dataUrl: string;
        round: number;
        category?: string;
        mode: GameSettings['gameMode'];
        drawerName?: string;
    } | null>(null);

    const handleCanvasUnmountSnapshot = useCallback((dataUrl: string) => {
        const current = gameStateRef.current;
        const drawerName =
            current.gameMode === 'CLASSIC'
                ? current.players.find(p => p.id === current.currentDrawerId)?.name
                : undefined;
        lastCanvasCaptureRef.current = {
            dataUrl,
            round: current.round || 1,
            category: current.category,
            mode: current.gameMode,
            drawerName
        };
    }, []);

    // SFX & Artwork Finalization on Phase Transitions (Host + Clients)
    const prevPhaseRef = useRef(gameState.currentState);
    useEffect(() => {
        const prevPhase = prevPhaseRef.current;
        const nextPhase = gameState.currentState;
        if (nextPhase !== prevPhase) {
            if (nextPhase === 'WORD_SELECTION' || nextPhase === 'DRAWING') {
                soundManager.playTurnStart();
            } else if (nextPhase === 'GUESSING') {
                soundManager.playPop();
            } else if (nextPhase === 'RESULTS') {
                soundManager.playVictory();
            }

            const wasDrawingView = prevPhase === 'DRAWING' || prevPhase === 'GUESSING';
            const isDrawingView = nextPhase === 'DRAWING' || nextPhase === 'GUESSING';
            if (wasDrawingView && !isDrawingView && lastCanvasCaptureRef.current) {
                const captured = lastCanvasCaptureRef.current;
                lastCanvasCaptureRef.current = null;
                const word = gameState.prompt || gameState.wordToGuess || 'Secret Doodle';
                const fakeArtistName =
                    gameState.gameMode === 'FAKE_ARTIST'
                        ? gameState.players.find(p => p.id === gameState.fakeArtistId)?.name
                        : undefined;
                const entry: RoundArtwork = {
                    id: `${currentMatchKey}-${captured.round}-${Date.now()}`,
                    round: captured.round,
                    word,
                    category: captured.category,
                    mode: captured.mode || gameState.gameMode,
                    dataUrl: captured.dataUrl,
                    fakeArtistName,
                    drawerName: captured.drawerName
                };
                setTimeout(() => {
                    setArtworkStore(prev => ({
                        matchKey: currentMatchKey,
                        items: prev.matchKey === currentMatchKey ? [...prev.items.slice(-5), entry] : [entry]
                    }));
                }, 0);
            }

            prevPhaseRef.current = nextPhase;
        }
    }, [
        gameState.currentState,
        gameState.prompt,
        gameState.wordToGuess,
        gameState.fakeArtistId,
        gameState.gameMode,
        gameState.players,
        currentMatchKey
    ]);

    const matchArtworks = artworkStore.matchKey === currentMatchKey ? artworkStore.items : [];

    // SFX: Countdown Ticks (<= 5s)
    const prevTimerRef = useRef(gameState.timer);
    useEffect(() => {
        if (
            gameState.timer !== prevTimerRef.current &&
            gameState.timer > 0 &&
            gameState.timer <= 5 &&
            (gameState.currentState === 'DRAWING' || gameState.currentState === 'GUESSING')
        ) {
            soundManager.playTick();
        }
        prevTimerRef.current = gameState.timer;
    }, [gameState.timer, gameState.currentState]);

    

    const [hasCopied, setHasCopied] = useState(false);
    const [quickGuess, setQuickGuess] = useState('');
    const [isInspectingVoteCanvas, setIsInspectingVoteCanvas] = useState(false);
    const canvasRef = useRef<CanvasRef>(null);

    // Drawing State
    const [drawingColor, setDrawingColor] = useState('#000000');
    const [brushSize, setBrushSize] = useState(5);
    const [drawingTool, setDrawingTool] = useState<DrawingTool>('brush');

    const { showToast } = useToast();
    const handleUndo = () => {
        canvasRef.current?.undo();
        if (isHost) hostLogic.broadcastUndo();
        else clientLogic.sendUndo();
    };

    const handleRedo = () => {
        canvasRef.current?.redo();
        if (isHost) hostLogic.broadcastRedo();
        else clientLogic.sendRedo();
    };

    const handleClear = () => {
        canvasRef.current?.clear();
        if (isHost) hostLogic.broadcastClear();
        else clientLogic.sendClear();
    };

    const shortcutsRef = useRef({ handleUndo, handleRedo, handleClear });
    useEffect(() => {
        shortcutsRef.current = { handleUndo, handleRedo, handleClear };
    });

    // Keyboard shortcuts for active drawer (U = Undo, R = Redo, C = Clear)
    useEffect(() => {
        if (gameState.currentState !== 'DRAWING' || peerId !== gameState.currentDrawerId) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
                return;
            }
            const key = e.key.toLowerCase();
            if (key === 'u') {
                e.preventDefault();
                shortcutsRef.current.handleUndo();
            } else if (key === 'r') {
                e.preventDefault();
                shortcutsRef.current.handleRedo();
            } else if (key === 'c') {
                e.preventDefault();
                shortcutsRef.current.handleClear();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [gameState.currentState, gameState.currentDrawerId, peerId]);

    const copyRoomLink = () => {
        const sigParam = peerManager.isUsingFallbackSignaling() ? '&sig=cloud' : '';
        const joinLink = `${window.location.origin}/?join=${roomId}${sigParam}`;
        navigator.clipboard.writeText(joinLink);
        showToast('Join link copied!', 'success');
        setHasCopied(true);
        setTimeout(() => setHasCopied(false), 2000);
    };

    const handleAvatarChange = (newId: string) => {
        setAvatarId(newId);
        try {
            localStorage.setItem('deception-doodle-player-avatar', newId);
            const stored = sessionStorage.getItem(ROOM_SESSION_KEY);
            if (stored) {
                const parsed = JSON.parse(stored) as RoomSession;
                sessionStorage.setItem(ROOM_SESSION_KEY, JSON.stringify({ ...parsed, avatarId: newId, timestamp: Date.now() }));
            }
        } catch {
            // Ignore storage errors
        }
        if (isHost) hostLogic.updateAvatar(newId);
        else clientLogic.changeAvatar(newId);
    };

    const handleSendMessage = (text: string) => {
        const msg = {
            id: uuidv4(),
            playerId: peerId,
            playerName: playerName,
            text: text,
            type: 'CHAT' as const, // Default for now, guessing logic later
            timestamp: Date.now()
        };

        if (isHost) {
            hostLogic.handleChatMessage(msg);
        } else {
            clientLogic.sendChatMessage(msg);
        }
    };

    // Check for session restoration when `roomId` changes.
    useEffect(() => {
        try {
            const stored = sessionStorage.getItem(ROOM_SESSION_KEY);
            if (stored) {
                const s = JSON.parse(stored) as { roomId?: string } | null;
                if (s && s.roomId === roomId) {
                    setIsReconnecting(true);
                }
            }
        } catch {
            // ignore parse errors
        }
    }, [roomId]);

    // Clear reconnection state when connected
    useEffect(() => {
        if (isReconnecting && (connectionStatus === 'connected' || isHost)) {
            console.log('Reconnection successful');
            setIsReconnecting(false);
        }
    }, [isReconnecting, connectionStatus, isHost]);

    // Fun Loading State (REMOVED: Using LoadingScreen now)
    // const [loadingText, setLoadingText] = useState("SHARPENING PENCILS...");
    // useEffect(() => { ... });

    // Mobile State
    const [mobileTab, setMobileTab] = useState<'GAME' | 'CHAT' | 'PLAYERS'>('GAME');
    const [unreadChatCount, setUnreadChatCount] = useState(0);

    // Track unread messages for mobile
    useEffect(() => {
        if (mobileTab !== 'CHAT') {
            const lastMsg = gameState.chatMessages[gameState.chatMessages.length - 1];
            if (lastMsg && lastMsg.timestamp > (loadTimeRef.current || 0)) { // Simple check, could be better
                // Actually better: just increment if we are not on chat tab
                if (gameState.chatMessages.length > prevMsgCount.current) {
                    setUnreadChatCount(prev => prev + 1);
                }
            }
        } else {
            setUnreadChatCount(0);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gameState.chatMessages.length, mobileTab]);

    if (!isInitialized && peerError) {
        return (
            <LoadingScreen
                status="error"
                text="Signaling Failed"
                onRetry={() => {
                    void initialize(forceCloudSignaling ? { forceCloudSignaling: true } : undefined).catch(
                        err => console.error('Retry init failed', err)
                    );
                }}
                onBack={() => navigate('/')}
            />
        );
    }

    if (connectionStatus === 'error') {
        return (
            <LoadingScreen
                status="error"
                text="Connection Failed"
                onRetry={() => void clientLogic.connectToHost(true)}
                onBack={() => navigate('/')}
            />
        );
    }

    const isSpectator = !isHost && Boolean(gameState.spectators?.some(s => s.id === peerId));
    const isJoinedInRoom =
        gameState.players.some(p => p.id === peerId) ||
        Boolean(gameState.spectators?.some(s => s.id === peerId));
    const isActiveDrawTurn =
        gameState.currentState === 'WORD_SELECTION' || gameState.currentState === 'DRAWING';
    const showBlockingLoad = !isInitialized || (!isHost && connectionStatus === 'connecting' && !isJoinedInRoom);

    // Case 1: Blocking Load (First time or critical)
    if (showBlockingLoad) {
        return (
            <LoadingScreen
                status={isReconnecting ? "reconnecting" : "connecting"}
                text={isReconnecting ? "Reconnecting to Game..." : "Joining Game..."}
                onBack={() => navigate('/')}
            />
        );
    }

    return (
        <div className="flex flex-col h-[100dvh] bg-paper overflow-hidden relative selection:bg-yellow-200">
            {/* Reconnecting Banner */}
            {!isHost && connectionStatus === 'connecting' && (
                <div className="absolute top-0 left-0 right-0 z-[60] bg-yellow-400 border-b-[3px] border-black p-2 flex items-center justify-center gap-2 animate-in slide-in-from-top">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                    <span className="font-black font-mono text-sm uppercase">Reconnecting...</span>
                </div>
            )}

            {/* HEADER */}
            <header className="h-14 sm:h-16 bg-white dark:bg-[#162036] border-b-[3px] border-black dark:border-slate-600 flex items-center justify-between px-3 sm:px-6 z-20 shrink-0 transition-colors duration-200">
                <div className="flex items-center justify-between w-full gap-2">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div
                            role="status"
                            aria-live="polite"
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-[3px] border-black min-w-[70px] justify-center bg-gradient-to-br from-yellow-300 to-yellow-200 text-black shadow-cartoon-sm transition-transform ${
                                gameState.currentState !== 'LOBBY' && gameState.timer <= 10 && gameState.timer > 0
                                    ? 'animate-timer-urgent ring-2 ring-red-400'
                                    : ''
                            }`}
                        >
                            <Clock className="w-4 h-4 text-black shrink-0" />
                            <span className="font-black font-mono text-sm">{gameState.timer}s</span>
                        </div>

                        <div className="flex lg:hidden items-center gap-1.5 text-xs font-black truncate">
                            {gameState.currentState !== 'LOBBY' && (
                                <span className="bg-gray-100 dark:bg-slate-800 border-2 border-black dark:border-slate-500 text-black dark:text-slate-100 px-2 py-0.5 rounded-lg">
                                    R{gameState.round}/{gameState.settings.rounds}
                                </span>
                            )}
                            <span className="text-gray-700 dark:text-slate-200 truncate">
                                {gameState.gameMode === 'FAKE_ARTIST' ? 'Fake Artist' : 'Classic'}
                            </span>
                            {isSpectator && (
                                <span className="bg-blue-100 border-2 border-black px-2 py-0.5 rounded-lg text-[10px] text-black">
                                    Spectating
                                </span>
                            )}
                        </div>

                        <div className="hidden lg:flex items-center gap-3 ml-2">
                            {gameState.currentState !== 'LOBBY' && (
                                <span className="text-xs font-black bg-gray-100 dark:bg-slate-800 border-2 border-black dark:border-slate-500 text-black dark:text-slate-100 px-2.5 py-1 rounded-lg">
                                    Round {gameState.round}/{gameState.settings.rounds}
                                </span>
                            )}
                            <span className={`text-xs font-black border-2 border-black px-2.5 py-1 rounded-lg ${
                                gameState.gameMode === 'FAKE_ARTIST' ? 'bg-red-100 text-red-900' : 'bg-green-100 text-green-900'
                            }`}>
                                {gameState.gameMode === 'FAKE_ARTIST' ? 'Fake Artist' : 'Classic'}
                            </span>
                            {gameState.category && gameState.category !== 'Mix' && isActiveDrawTurn && (
                                <span className="text-xs font-black bg-blue-100 border-2 border-black px-2.5 py-1 rounded-lg text-black">
                                    Topic: {gameState.category}
                                </span>
                            )}
                            {isActiveDrawTurn && (
                                <span className="text-sm font-black text-black dark:text-slate-100">
                                    Drawer: {gameState.players.find(p => p.id === gameState.currentDrawerId)?.name || 'Waiting'}
                                </span>
                            )}
                            {isSpectator && (
                                <span className="inline-flex items-center gap-1 text-xs font-black bg-blue-100 border-2 border-black px-2.5 py-1 rounded-lg text-black">
                                    <Eye className="w-3.5 h-3.5" />
                                    Spectator
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <ThemeToggle compact />
                        <button
                            type="button"
                            onClick={toggleMute}
                            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
                            className="btn-icon text-black dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800"
                            title={isMuted ? 'Unmute sound' : 'Mute sound'}
                        >
                            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                        </button>
                        <button
                            type="button"
                            onClick={toggleStreamerMode}
                            aria-pressed={streamerMode}
                            aria-label={streamerMode ? 'Show room code' : 'Hide room code (Streamer Mode)'}
                            className={`btn-icon text-black dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 ${streamerMode ? 'bg-yellow-200 text-black border-2 border-black' : ''}`}
                            title={streamerMode ? 'Streamer Mode ON: room code hidden' : 'Hide room code (Streamer Mode)'}
                        >
                            {streamerMode ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                        <button
                            type="button"
                            onClick={copyRoomLink}
                            className="btn-secondary px-2.5 sm:px-3 py-1.5 flex items-center gap-1.5 text-xs sm:text-sm"
                            title={streamerMode ? 'Copy invite link (room code hidden)' : 'Copy join link'}
                        >
                            <Copy className="w-3.5 h-3.5" />
                            <span className="font-mono" data-testid="room-code-display">
                                {streamerMode ? maskRoomCode(roomId) : roomId?.slice(0, 6)}
                            </span>
                        </button>
                        <button onClick={leaveGame} className="btn-icon text-red-500" title="Leave Game">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </header>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 flex overflow-hidden relative min-h-0">

                {/* LEFT SIDEBAR - PLAYERS (Desktop >=1024px: Always Visible, Mobile/Tablet: Tab) */}
                <div className={`${mobileTab === 'PLAYERS' ? 'absolute inset-3 z-40 bg-white dark:bg-[#162036] rounded-2xl overflow-auto' : 'hidden'} lg:block lg:relative lg:w-60 xl:w-64 lg:border-r-[3px] lg:border-black dark:lg:border-slate-600 lg:p-3 z-10 shrink-0`}>
                    <PlayerList
                        players={gameState.players}
                        spectators={gameState.spectators}
                        currentDrawerId={isActiveDrawTurn ? gameState.currentDrawerId : undefined}
                        myId={peerId}
                    />
                </div>

                {/* CENTER - GAME AREA (Visible if Tab=GAME or Desktop) */}
                <div className={`flex-1 min-w-0 relative bg-paper flex flex-col overflow-hidden ${mobileTab !== 'GAME' ? 'hidden lg:flex' : 'flex'}`}>
                    <AnimatePresence mode="wait">
                    {/* LOBBY VIEW */}
                    {
                        gameState.currentState === 'LOBBY' && (
                            <motion.div
                                key="lobby"
                                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                className="flex-1 flex flex-col items-center p-3 sm:p-5 overflow-y-auto"
                            >
                                <div className="my-auto w-full max-w-lg md:max-w-3xl bg-white dark:bg-[#162036] border-[3px] border-black dark:border-slate-500 rounded-3xl p-4 sm:p-6 shadow-[4px_4px_0px_var(--shadow-ink)] sm:shadow-[6px_6px_0px_var(--shadow-ink)] text-center space-y-4 transition-colors duration-200">
                                    <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black dark:text-slate-100">Waiting for Players...</h2>

                                    <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-4 md:gap-6 items-start">
                                        <div className="space-y-3">
                                            <div className="flex justify-center flex-wrap gap-2.5">
                                                {gameState.players.map(p => {
                                                    const avatar = getAvatarById(p.avatarId);
                                                    return (
                                                        <div key={p.id} className="flex flex-col items-center">
                                                            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border-[3px] border-black dark:border-slate-500 flex items-center justify-center relative overflow-hidden shadow-[3px_3px_0px_var(--shadow-ink)]">
                                                                <div className="absolute inset-0 opacity-20 dark:opacity-30" style={{ backgroundColor: avatar.color }} />
                                                                <div className="w-10 h-10 z-10">{avatar.component}</div>
                                                            </div>
                                                            <span className="mt-1 text-[10px] font-black uppercase bg-black dark:bg-slate-700 text-white px-2 py-0.5 rounded-full max-w-[90px] truncate">{p.name || 'Anonymous'}</span>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="w-full flex justify-center max-w-sm mx-auto">
                                                <AvatarSelector
                                                    currentAvatarId={gameState.players.find(p => p.id === peerId)?.avatarId || avatarId}
                                                    onSelect={handleAvatarChange}
                                                />
                                            </div>

                                            <div className="pt-2 border-t-2 border-dashed border-gray-200 dark:border-slate-600 w-full flex flex-col items-center gap-1.5">
                                                <div className="flex items-center gap-2 flex-wrap justify-center">
                                                    <span className="text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400">
                                                        Invite Friends
                                                    </span>
                                                    {streamerMode && (
                                                        <span className="text-[10px] font-black bg-yellow-100 border border-black px-2 py-0.5 rounded-full text-black">
                                                            Code Masked
                                                        </span>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={copyRoomLink}
                                                    className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2 text-sm"
                                                >
                                                    <span>{hasCopied ? 'COPIED!' : 'COPY JOIN LINK'}</span>
                                                    {!hasCopied && <Copy className="w-4 h-4" />}
                                                </button>
                                                {isHost && (
                                                    <button
                                                        type="button"
                                                        onClick={() => hostLogic.updateSettings({ isPublic: !isPublicRoom })}
                                                        aria-pressed={isPublicRoom}
                                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-black text-[11px] font-black transition-colors ${
                                                            isPublicRoom
                                                                ? 'bg-green-200 text-green-950'
                                                                : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700'
                                                        }`}
                                                    >
                                                        {isPublicRoom ? (
                                                            <>
                                                                <Globe className="w-3 h-3" />
                                                                Public · Listed in Lobby
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Lock className="w-3 h-3" />
                                                                Private · Invite Only
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="w-full space-y-3 text-left md:border-l-2 md:border-dashed md:border-gray-200 dark:md:border-slate-600 md:pl-5 pt-3 md:pt-0 border-t-2 md:border-t-0 border-dashed border-gray-200 dark:border-slate-600">
                                    {isHost ? (
                                        <div className="w-full space-y-3 text-left">
                                            {/* Host-only Mode Selector */}
                                            <div className="space-y-1.5">
                                                <span className="block text-[11px] font-black uppercase tracking-wider text-gray-500 dark:text-slate-400 text-center">
                                                    Game Mode (Host Only)
                                                </span>
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => hostLogic.setGameMode('CLASSIC')}
                                                        aria-pressed={gameState.gameMode === 'CLASSIC'}
                                                        className={`p-2.5 rounded-xl border-[3px] border-black font-black text-center transition-transform ${
                                                            gameState.gameMode === 'CLASSIC'
                                                                ? 'bg-green-300 text-black shadow-cartoon-sm -translate-y-0.5'
                                                                : 'bg-white dark:bg-slate-800 dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                                        }`}
                                                    >
                                                        <div className="text-sm">CLASSIC</div>
                                                        <div className="text-[10px] font-bold opacity-75">Draw &amp; Guess (2+)</div>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => hostLogic.setGameMode('FAKE_ARTIST')}
                                                        aria-pressed={gameState.gameMode === 'FAKE_ARTIST'}
                                                        className={`p-2.5 rounded-xl border-[3px] border-black font-black text-center transition-transform ${
                                                            gameState.gameMode === 'FAKE_ARTIST'
                                                                ? 'bg-red-300 text-black shadow-cartoon-sm -translate-y-0.5'
                                                                : 'bg-white dark:bg-slate-800 dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                                                        }`}
                                                    >
                                                        <div className="text-sm">FAKE ARTIST</div>
                                                        <div className="text-[10px] font-bold opacity-75">Shared Topic, 1 Spy (3+)</div>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Host-only Rounds, Draw Time & Difficulty Controls */}
                                            <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/80 border-2 border-black dark:border-slate-500 rounded-2xl p-2.5">
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <div className="flex flex-col items-center gap-1">
                                                        <span className="text-[10px] font-black uppercase text-gray-500 dark:text-slate-400">Rounds</span>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                aria-label="Decrease rounds"
                                                                onClick={() => hostLogic.updateSettings({ rounds: gameState.settings.rounds - 1 })}
                                                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="font-mono font-black text-sm w-6 text-center text-black dark:text-slate-100">{gameState.settings.rounds}</span>
                                                            <button
                                                                type="button"
                                                                aria-label="Increase rounds"
                                                                onClick={() => hostLogic.updateSettings({ rounds: gameState.settings.rounds + 1 })}
                                                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-center gap-1">
                                                        <span className="text-[10px] font-black uppercase text-gray-500 dark:text-slate-400">Draw Time</span>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                aria-label="Decrease draw time"
                                                                onClick={() => hostLogic.updateSettings({ drawTime: gameState.settings.drawTime - 15 })}
                                                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="font-mono font-black text-sm w-9 text-center text-black dark:text-slate-100">{gameState.settings.drawTime}s</span>
                                                            <button
                                                                type="button"
                                                                aria-label="Increase draw time"
                                                                onClick={() => hostLogic.updateSettings({ drawTime: gameState.settings.drawTime + 15 })}
                                                                className="w-7 h-7 rounded-lg border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-700 text-black dark:text-slate-100 font-black hover:bg-yellow-100 dark:hover:bg-slate-600"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200 dark:border-slate-600">
                                                    <span className="text-[10px] font-black text-gray-600 dark:text-slate-300 pl-1">Difficulty</span>
                                                    <div className="grid grid-cols-4 gap-1 flex-1 max-w-[240px]">
                                                        {(['mix', 'easy', 'medium', 'hard'] as const).map(diff => (
                                                            <button
                                                                key={diff}
                                                                type="button"
                                                                onClick={() => hostLogic.updateSettings({ difficulty: diff })}
                                                                className={`py-1 rounded-lg text-[10px] font-black uppercase border-2 transition-colors ${
                                                                    (gameState.settings.difficulty || 'mix') === diff
                                                                        ? 'bg-primary border-black text-black'
                                                                        : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-500 text-gray-600 dark:text-slate-200 hover:border-black dark:hover:border-slate-300'
                                                                }`}
                                                            >
                                                                {diff}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="flex items-start justify-between gap-2 pt-2 border-t border-gray-200 dark:border-slate-600">
                                                    <span className="text-[10px] font-black text-gray-600 dark:text-slate-300 pl-1 pt-1">Topic</span>
                                                    <div className="flex flex-wrap justify-end gap-1 flex-1">
                                                        {WORD_CATEGORIES.map(cat => (
                                                            <button
                                                                key={cat}
                                                                type="button"
                                                                onClick={() => hostLogic.updateSettings({ category: cat })}
                                                                className={`px-2 py-0.5 rounded-lg text-[10px] font-black border-2 transition-colors ${
                                                                    (gameState.settings.category || 'Mix') === cat
                                                                        ? 'bg-secondary border-black text-black'
                                                                        : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-500 text-gray-600 dark:text-slate-200 hover:border-black dark:hover:border-slate-300'
                                                                }`}
                                                            >
                                                                {cat === 'Mix' ? 'All' : cat}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Start Game CTA */}
                                            {(() => {
                                                const minPlayers = gameState.gameMode === 'FAKE_ARTIST' ? 3 : 2;
                                                const needed = Math.max(0, minPlayers - gameState.players.length);
                                                return (
                                                    <div className="space-y-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => hostLogic.startGame(gameState.gameMode)}
                                                            disabled={needed > 0}
                                                            className="w-full btn-bubble bg-primary text-black border-[3px] border-black rounded-xl font-black text-base shadow-cartoon transition-transform px-4 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            {needed > 0
                                                                ? `START ${gameState.gameMode === 'FAKE_ARTIST' ? 'FAKE ARTIST' : 'CLASSIC'} (NEED ${needed} MORE)`
                                                                : `START ${gameState.gameMode === 'FAKE_ARTIST' ? 'FAKE ARTIST' : 'CLASSIC'}`}
                                                        </button>
                                                        {gameState.players.length === 1 && gameState.gameMode === 'CLASSIC' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => hostLogic.startGame('CLASSIC')}
                                                                className="w-full py-2 text-xs font-black uppercase tracking-wider text-gray-600 dark:text-slate-300 hover:text-black dark:hover:text-white underline"
                                                            >
                                                                Test Drawing Solo
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    ) : (
                                        <div className="w-full space-y-2 text-center py-4">
                                            <div className="inline-flex flex-wrap justify-center items-center gap-2 bg-slate-100 dark:bg-slate-800 border-2 border-black dark:border-slate-500 rounded-xl px-3 py-1.5 text-xs font-black text-black dark:text-slate-100">
                                                <span>{gameState.gameMode === 'FAKE_ARTIST' ? 'Fake Artist' : 'Classic'}</span>
                                                <span>·</span>
                                                <span>{gameState.settings.rounds} Rounds</span>
                                                <span>·</span>
                                                <span>{gameState.settings.drawTime}s</span>
                                                <span>·</span>
                                                <span className="capitalize">{gameState.settings.difficulty || 'mix'}</span>
                                                <span>·</span>
                                                <span>{gameState.settings.category || 'Mix'}</span>
                                            </div>
                                            <p className="text-xs text-gray-600 dark:text-slate-300 font-bold animate-pulse">
                                                Host controls room settings and will start soon
                                            </p>
                                        </div>
                                    )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    }


                    {/* WORD SELECTION VIEW */}
                    {
                        gameState.currentState === 'WORD_SELECTION' && (
                            <motion.div
                                key="word-selection"
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.97 }}
                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                className="flex-1 flex flex-col items-center p-4 md:p-8 absolute inset-0 z-20 bg-black/50 backdrop-blur-sm overflow-y-auto"
                            >
                                <div className="my-auto w-full flex justify-center">
                                    <WordSelectionPanel
                                        words={gameState.wordChoices || []}
                                        choiceMeta={gameState.wordChoiceMeta}
                                        topicLabel={gameState.settings.category}
                                        onSelect={(word) => isHost ? hostLogic.selectWord(word) : clientLogic.selectWord(word)}
                                        isDrawer={peerId === gameState.currentDrawerId}
                                        drawerName={gameState.players.find(p => p.id === gameState.currentDrawerId)?.name}
                                    />
                                </div>
                            </motion.div>
                        )
                    }

                    {/* DRAWING/GUESSING VIEW */}
                    {
                        (gameState.currentState === 'DRAWING' || gameState.currentState === 'GUESSING') && (
                            <motion.div
                                key="drawing"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                className="flex-1 flex flex-col relative h-full min-h-0"
                            >
                                {/* Game Status, Role Clue & Hints - Outside canvas */}
                                <div className="px-3 sm:px-4 pt-2 pb-1 flex flex-col items-center gap-1.5">
                                    <div className="flex justify-center items-center gap-2 sm:gap-3 flex-wrap">
                                        {gameState.currentState === 'DRAWING' && isSpectator ? (
                                            <div className="bg-blue-100 border-[3px] border-black px-4 sm:px-5 py-1.5 rounded-full shadow-cartoon-sm flex items-center gap-2">
                                                <Eye className="w-4 h-4 text-black shrink-0" />
                                                <span className="text-xs sm:text-sm font-black text-black">
                                                    Spectator Mode · Watching Live (you&apos;ll join next match)
                                                </span>
                                            </div>
                                        ) : gameState.currentState === 'DRAWING' && (
                                            <div className={`${peerId === gameState.fakeArtistId ? 'bg-red-100 border-red-500' : 'bg-yellow-100 border-black'} border-[3px] px-4 sm:px-5 py-1.5 rounded-full shadow-cartoon-sm flex flex-col items-center min-w-[160px] animate-in slide-in-from-top-4`}>
                                                <span className={`text-[11px] font-bold ${peerId === gameState.fakeArtistId ? 'text-red-800' : 'text-gray-700'} leading-none mb-1`}>
                                                    {peerId === gameState.fakeArtistId
                                                        ? `Fake Artist · Blend into ${gameState.category || 'Mix'}`
                                                        : peerId === gameState.currentDrawerId
                                                        ? `Your Turn to Draw${gameState.category && gameState.category !== 'Mix' ? ` · ${gameState.category}` : ''}`
                                                        : gameState.gameMode === 'FAKE_ARTIST'
                                                        ? `Secret Word · ${gameState.category || 'Mix'}`
                                                        : `Guess the Drawing${gameState.category && gameState.category !== 'Mix' ? ` · ${gameState.category}` : ''}`}
                                                </span>
                                                <span className="text-lg sm:text-xl font-black text-black uppercase tracking-wider leading-none">
                                                    {gameState.gameMode === 'FAKE_ARTIST'
                                                        ? (peerId === gameState.fakeArtistId ? '???' : (gameState.wordToGuess || gameState.prompt))
                                                        : (peerId === gameState.currentDrawerId ? (gameState.wordToGuess || gameState.prompt) : '???')}
                                                </span>
                                            </div>
                                        )}
                                        {!isSpectator &&
                                            gameState.currentState === 'DRAWING' &&
                                            gameState.gameMode === 'FAKE_ARTIST' &&
                                            peerId === gameState.currentDrawerId && (
                                                <button
                                                    type="button"
                                                    onClick={() => (isHost ? hostLogic.endTurn() : clientLogic.endTurn())}
                                                    className="bg-primary text-black border-[3px] border-black px-3.5 py-2 rounded-full text-xs font-black shadow-cartoon-sm hover:brightness-105 active:translate-y-[1px] transition-transform inline-flex items-center gap-1.5"
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                    Done Stroke
                                                </button>
                                            )}
                                        {(() => {
                                            const hintMeta =
                                                !isSpectator &&
                                                gameState.currentState === 'DRAWING' &&
                                                gameState.gameMode === 'CLASSIC' &&
                                                peerId !== gameState.currentDrawerId
                                                    ? getHintMeta(gameState.hint)
                                                    : null;
                                            if (!hintMeta) return null;
                                            return (
                                                <div className="bg-white dark:bg-[#162036] border-[3px] border-black dark:border-slate-500 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl shadow-cartoon-sm flex items-center gap-2.5">
                                                    <div className="flex items-center gap-3 flex-wrap justify-center">
                                                        {hintMeta.words.map((segment, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="text-lg sm:text-2xl font-black font-mono tracking-[0.25em] sm:tracking-[0.35em] text-black dark:text-slate-100"
                                                            >
                                                                {segment}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <span
                                                        title={`${hintMeta.totalLetters} letters`}
                                                        aria-label={`${hintMeta.countLabel} letters`}
                                                        className="bg-primary border-2 border-black rounded-lg px-2 py-0.5 text-xs sm:text-sm font-black font-mono text-black leading-none shrink-0"
                                                    >
                                                        {hintMeta.countLabel}
                                                    </span>
                                                </div>
                                            );
                                        })()}
                                    </div>

                                    {gameState.currentState === 'DRAWING' &&
                                        gameState.gameMode === 'FAKE_ARTIST' &&
                                        gameState.turnOrder &&
                                        gameState.turnOrder.length > 0 && (
                                            <div className="flex items-center justify-center gap-1.5 flex-wrap" aria-label="Artist turn order">
                                                {(() => {
                                                    const order = gameState.turnOrder!;
                                                    const currentIdx = gameState.currentDrawerId ? order.indexOf(gameState.currentDrawerId) : -1;
                                                    return order.map((pid, idx) => {
                                                        const p = gameState.players.find(pl => pl.id === pid);
                                                        if (!p) return null;
                                                        const isDone = currentIdx > -1 && idx < currentIdx;
                                                        const isActive = pid === gameState.currentDrawerId;
                                                        return (
                                                            <span
                                                                key={pid}
                                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black border-2 border-black ${
                                                                    isActive
                                                                        ? 'bg-primary text-black'
                                                                        : isDone
                                                                          ? 'bg-green-200 text-green-950'
                                                                          : 'bg-white dark:bg-slate-800 dark:border-slate-500 text-gray-600 dark:text-slate-200'
                                                                }`}
                                                            >
                                                                {isDone && <Check className="w-3 h-3" />}
                                                                {p.name}
                                                            </span>
                                                        );
                                                    });
                                                })()}
                                            </div>
                                        )}
                                </div>

                                <div className="flex-1 min-h-0 mx-2 sm:mx-4 mb-2 bg-white border-[3px] border-black rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,0.1)] overflow-hidden relative cursor-crosshair touch-none">
                                    <GameCanvas
                                        ref={canvasRef}
                                        onStroke={isHost ? hostLogic.sendStroke : clientLogic.sendStroke}
                                        onStrokeBatch={isHost ? hostLogic.sendStrokeBatch : clientLogic.sendStrokeBatch}
                                        color={drawingColor}
                                        brushSize={brushSize}
                                        tool={drawingTool}
                                        onPickColor={(hex) => {
                                            setDrawingColor(hex);
                                            setDrawingTool('brush');
                                        }}
                                        onStrokeStart={() => isHost ? hostLogic.broadcastStrokeStart() : clientLogic.sendStrokeStart()}
                                        onUnmountSnapshot={handleCanvasUnmountSnapshot}
                                        isAdmin={isSpectator || peerId !== gameState.currentDrawerId || gameState.currentState !== 'DRAWING'}
                                    />
                                </div>

                                {/* Fake Artist Voting Overlay with Canvas Inspection Mode (Spectators watch canvas uninterrupted) */}
                                <AnimatePresence>
                                    {gameState.currentState === 'GUESSING' && gameState.gameMode === 'FAKE_ARTIST' && (
                                        isSpectator ? (
                                            <motion.div
                                                key="spec-vote-banner"
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.16 }}
                                                className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white dark:bg-[#162036] border-[3px] border-black dark:border-slate-500 px-4 py-2 rounded-full shadow-cartoon"
                                            >
                                                <Eye className="w-4 h-4 text-black dark:text-slate-100 shrink-0" />
                                                <span className="text-xs font-black text-black dark:text-slate-100">
                                                    Players voting for the Fake Artist · {gameState.timer}s
                                                </span>
                                            </motion.div>
                                        ) : isInspectingVoteCanvas ? (
                                            <motion.div
                                                key="inspect-vote-banner"
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.16 }}
                                                className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white dark:bg-[#162036] border-[3px] border-black dark:border-slate-500 px-4 py-2 rounded-full shadow-cartoon"
                                            >
                                                <span className="text-xs font-black text-black dark:text-slate-100">
                                                    Inspecting Drawing · {gameState.timer}s
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setIsInspectingVoteCanvas(false)}
                                                    className="bg-primary text-black border-2 border-black px-3 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 shadow-cartoon-sm"
                                                >
                                                    <Vote className="w-3.5 h-3.5" />
                                                    Back to Vote
                                                </button>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="vote-modal"
                                                initial={{ opacity: 0, scale: 0.96 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.96 }}
                                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                                className="absolute inset-0 z-20 bg-black/40 backdrop-blur-[2px] flex flex-col items-center p-4 overflow-y-auto"
                                            >
                                                <div className="my-auto w-full flex justify-center">
                                                    <VotingPanel
                                                        players={gameState.players}
                                                        myId={peerId}
                                                        timer={gameState.timer}
                                                        hasVoted={Boolean(gameState.players.find(p => p.id === peerId)?.hasVoted)}
                                                        category={gameState.category}
                                                        wordReminder={gameState.wordToGuess || gameState.prompt}
                                                        isFakeArtist={peerId === gameState.fakeArtistId}
                                                        onPeekCanvas={() => setIsInspectingVoteCanvas(true)}
                                                        onVote={(targetId) => isHost ? hostLogic.submitVote(targetId) : clientLogic.submitVote(targetId)}
                                                    />
                                                </div>
                                            </motion.div>
                                        )
                                    )}
                                </AnimatePresence>

                                {/* Toolbar - Only for active drawer */}
                                {gameState.currentState === 'DRAWING' && peerId === gameState.currentDrawerId && (
                                    <div className="pb-3 sm:pb-4 px-2 sm:px-4 flex justify-center shrink-0">
                                        <DrawingToolbar
                                            color={drawingColor}
                                            setColor={setDrawingColor}
                                            brushSize={brushSize}
                                            setBrushSize={setBrushSize}
                                            tool={drawingTool}
                                            setTool={setDrawingTool}
                                            onClear={handleClear}
                                            onUndo={handleUndo}
                                            onRedo={handleRedo}
                                        />
                                    </div>
                                )}

                                {/* Mobile Quick Guess Bar - Lets phone guessers type while watching the canvas */}
                                {!isSpectator && gameState.currentState === 'DRAWING' && peerId !== gameState.currentDrawerId && (
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            if (!quickGuess.trim()) return;
                                            handleSendMessage(quickGuess.trim());
                                            setQuickGuess('');
                                        }}
                                        className="lg:hidden px-2 pb-2 flex items-center gap-2 shrink-0"
                                    >
                                        <div className="relative flex-1 flex items-center">
                                            <input
                                                type="text"
                                                value={quickGuess}
                                                onChange={(e) => setQuickGuess(e.target.value)}
                                                placeholder="Type your guess..."
                                                className={`w-full bg-white dark:bg-slate-800 border-[3px] border-black dark:border-slate-500 rounded-xl py-2.5 pl-3.5 ${
                                                    gameState.gameMode === 'CLASSIC' && gameState.hint ? 'pr-14' : 'pr-3.5'
                                                } text-sm font-bold text-black dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-300`}
                                            />
                                            {gameState.gameMode === 'CLASSIC' && gameState.hint && (
                                                <span
                                                    className={`absolute right-2.5 px-1.5 py-0.5 rounded-md border font-mono font-black text-[11px] pointer-events-none ${
                                                        quickGuess.trim().length === gameState.hint.length
                                                            ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                                                            : 'bg-slate-100 dark:bg-slate-700 border-gray-300 dark:border-slate-500 text-gray-600 dark:text-slate-200'
                                                    }`}
                                                >
                                                    {quickGuess.trim().length}/{gameState.hint.length}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            type="submit"
                                            aria-label="Send guess"
                                            className="btn-primary px-4 py-2.5 flex items-center justify-center shrink-0"
                                        >
                                            <Send className="w-4 h-4 text-black" />
                                        </button>
                                    </form>
                                )}
                            </motion.div>
                        )
                    }

                    {/* TURN RESULTS VIEW (Intermediate Scoreboard) */}
                    {
                        gameState.currentState === 'TURN_RESULTS' && (
                            <motion.div
                                key="turn-results"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                className="flex-1 bg-black/80 backdrop-blur-md absolute inset-0 z-30 flex flex-col items-center p-4 md:p-8 overflow-y-auto"
                            >
                                <div className="my-auto bg-white dark:bg-[#162036] border-[4px] border-black dark:border-slate-500 rounded-3xl p-4 md:p-8 shadow-[8px_8px_0px_#FFF] dark:shadow-[8px_8px_0px_#020617] text-center max-w-2xl w-full text-black dark:text-slate-100">
                                    <h2 className="text-lg md:text-2xl font-black text-gray-600 dark:text-slate-300 mb-1">The word was</h2>
                                    <h1 className="text-4xl md:text-6xl font-black text-purple-600 dark:text-yellow-300 uppercase tracking-tighter mb-2">
                                        {gameState.prompt || "???"}
                                    </h1>
                                    {gameState.category && gameState.category !== 'Mix' && (
                                        <div className="mb-3">
                                            <span className="inline-block text-xs font-black bg-blue-100 text-black border-2 border-black px-3 py-0.5 rounded-full">
                                                Topic: {gameState.category}
                                            </span>
                                        </div>
                                    )}
                                    {gameState.roundSummary && (
                                        <p className="text-sm md:text-base font-black text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border-2 border-red-300 dark:border-red-700 rounded-xl px-4 py-2 mb-4 inline-block">
                                            {gameState.roundSummary}
                                        </p>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 mb-4 md:mb-8 max-h-[40vh] overflow-y-auto">
                                        {[...gameState.players].sort((a, b) => b.score - a.score).slice(0, 6).map((p, i) => {
                                            const playerAvatar = getAvatarById(p.avatarId);
                                            const isFake = gameState.gameMode === 'FAKE_ARTIST' && p.id === gameState.fakeArtistId;
                                            return (
                                                <div key={p.id} className="flex items-center justify-between bg-gray-50 dark:bg-slate-800 p-3 rounded-xl border-2 border-black dark:border-slate-500 text-black dark:text-slate-100 shadow-[2px_2px_0px_var(--shadow-ink)]">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <div className={`w-7 h-7 rounded-full border-2 border-black flex items-center justify-center font-black text-xs shrink-0 ${i === 0 ? 'bg-[#FFEB3B] text-black' : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-200'}`}>
                                                            {i + 1}
                                                        </div>
                                                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border-2 border-black flex items-center justify-center relative overflow-hidden shrink-0">
                                                            <div className="w-7 h-7">{playerAvatar.component}</div>
                                                        </div>
                                                        <span className="font-black text-sm truncate">
                                                            {p.name}
                                                        </span>
                                                        {isFake && (
                                                            <span className="text-[10px] font-black uppercase bg-red-100 text-red-700 border border-red-400 px-1.5 py-0.5 rounded shrink-0">
                                                                Fake
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="font-mono font-black text-lg shrink-0">{p.score}</span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="flex flex-col items-center gap-2">
                                        <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-gray-400">Next round in</span>
                                        <div className="text-3xl md:text-4xl font-black font-mono text-black dark:text-slate-100">{gameState.timer}</div>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    }

                    {/* FINAL RESULTS VIEW */}
                    {
                        gameState.currentState === 'RESULTS' && (
                            <motion.div
                                key="results"
                                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                className="flex-1 overflow-y-auto bg-white dark:bg-[#0f172a] absolute inset-0 z-30 flex justify-center items-start"
                            >
                                <ResultsView
                                    players={gameState.players}
                                    onPlayAgain={() => hostLogic.startGame(gameState.gameMode)}
                                    isHost={isHost}
                                    gameMode={gameState.gameMode}
                                    artworks={matchArtworks}
                                />
                            </motion.div>
                        )
                    }
                    </AnimatePresence>
                </div>

                {/* RIGHT SIDEBAR - CHAT (Desktop >=1024px: Always Visible, Mobile/Tablet: Tab) */}
                <div className={`${mobileTab === 'CHAT' ? 'absolute inset-3 z-40 flex bg-white dark:bg-[#162036] rounded-2xl border-[3px] border-black dark:border-slate-500 overflow-hidden' : 'hidden'} lg:flex lg:relative lg:w-72 xl:w-80 lg:border-l-[3px] lg:border-black dark:lg:border-slate-600 flex-col z-10 shrink-0 bg-white dark:bg-[#162036] transition-colors duration-200`}>
                    <ChatPanel
                        messages={gameState.chatMessages}
                        onSendMessage={handleSendMessage}
                        myPlayerId={peerId}
                        drawerId={gameState.currentDrawerId}
                        isSpectator={isSpectator}
                        hint={
                            !isSpectator &&
                            gameState.currentState === 'DRAWING' &&
                            gameState.gameMode === 'CLASSIC' &&
                            peerId !== gameState.currentDrawerId
                                ? gameState.hint
                                : undefined
                        }
                    />
                </div>
            </div>

            {/* MOBILE/TABLET TABS */}
            <MobileTabs
                activeTab={mobileTab}
                onTabChange={setMobileTab}
                unreadCount={unreadChatCount}
            />

            {/* Onboarding tooltip only while actively drawing */}
            {gameState.currentState === 'DRAWING' && peerId === gameState.currentDrawerId && (
                <OnboardingTooltip />
            )}
        </div>
    );
};

export default GameRoom;
