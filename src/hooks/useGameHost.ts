import { useState, useEffect, useCallback, useRef } from 'react';
import { peerManager } from '../network/PeerManager';
import type {
    GameContextState,
    Player,
    Spectator,
    ProtocolMessage,
    GameSettings,
    ChatMessage,
    DrawStroke,
    StrokeBatch,
    GameMode,
    StrokeAction
} from '../network/types';
import { INITIAL_GAME_STATE } from '../network/types';
import { OFFLINE_FALLBACK_WORDS, type WordCategory } from '../data/words';
import { fetchWordEntries } from '../utils/wordService';
import {
    ALL_GUESSED_DRAWER_BONUS,
    buildClassicDrawerQueue,
    buildFakeArtistRoundPlan,
    calculateGuessScores,
    isCloseGuess,
    normalizeGuessText,
    sanitizeStateForPlayer,
    tallyFakeArtistVotes
} from '../utils/gameLogic';
import { RateLimiter, sanitizeAvatarId, sanitizeMessage, sanitizeName, validateDrawStroke, validateGuess, validateWordSelection } from '../utils/validation';
import { v4 as uuidv4 } from 'uuid';

const RECENT_WORDS_STORAGE_KEY = 'deception-doodle-recent-words';
const MAX_TRACKED_WORDS = 350;
const DISCONNECT_GRACE_MS = 5000;
const MAX_PLAYERS = 16;
const MAX_SPECTATORS = 24;

const forEachRemoteRecipient = (
    state: GameContextState,
    excludeId: string | undefined,
    fn: (peerId: string) => void
) => {
    state.players.forEach(p => {
        if (p.id !== peerManager.myId && p.id !== excludeId && p.isConnected !== false) {
            fn(p.id);
        }
    });
    (state.spectators || []).forEach(s => {
        if (s.id !== peerManager.myId && s.id !== excludeId && s.isConnected !== false) {
            fn(s.id);
        }
    });
};

const loadRecentWords = (): Set<string> => {
    try {
        const raw = localStorage.getItem(RECENT_WORDS_STORAGE_KEY);
        if (!raw) return new Set();
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return new Set();
        return new Set(
            parsed
                .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
                .map(w => w.trim().toLowerCase())
                .slice(-MAX_TRACKED_WORDS)
        );
    } catch {
        return new Set();
    }
};

export const useGameHost = (
    enabled: boolean,
    myName: string,
    myAvatarId: string,
    initialSettings?: GameSettings,
    onStrokeReceived?: (stroke: StrokeAction) => void,
    getCanvasSnapshot?: () => string
) => {
    const [gameState, setGameState] = useState<GameContextState>(() => ({
        ...INITIAL_GAME_STATE,
        gameMode: initialSettings?.gameMode || INITIAL_GAME_STATE.gameMode,
        settings: initialSettings ? { ...INITIAL_GAME_STATE.settings, ...initialSettings } : INITIAL_GAME_STATE.settings
    }));
    const stateRef = useRef<GameContextState>(gameState);
    const lastBroadcastRef = useRef<number>(0);
    const broadcastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const turnEndTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const usedWordsRef = useRef<Set<string>>(loadRecentWords());
    const turnRequestIdRef = useRef<number>(0);

    const recordUsedWords = useCallback((...words: string[]) => {
        const set = usedWordsRef.current;
        let changed = false;
        for (const w of words) {
            const key = w.trim().toLowerCase();
            if (!key) continue;
            if (set.has(key)) {
                set.delete(key);
            }
            set.add(key);
            changed = true;
        }
        while (set.size > MAX_TRACKED_WORDS) {
            const oldest = set.values().next().value;
            if (!oldest) break;
            set.delete(oldest);
        }
        if (changed) {
            try {
                localStorage.setItem(RECENT_WORDS_STORAGE_KEY, JSON.stringify(Array.from(set)));
            } catch {
                // Ignore quota/storage errors
            }
        }
    }, []);
    const drawerQueueRef = useRef<string[]>([]);
    const lastFakeArtistRef = useRef<string | undefined>(undefined);
    const currentRoundRef = useRef(1);
    const votesRef = useRef<Map<string, string>>(new Map());
    const rateLimitersRef = useRef<Map<string, RateLimiter>>(new Map());
    const disconnectGraceTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
    const turnSettledRef = useRef(false);

    const onStrokeReceivedRef = useRef(onStrokeReceived);
    const getCanvasSnapshotRef = useRef(getCanvasSnapshot);

    useEffect(() => {
        onStrokeReceivedRef.current = onStrokeReceived;
    }, [onStrokeReceived]);

    useEffect(() => {
        getCanvasSnapshotRef.current = getCanvasSnapshot;
    }, [getCanvasSnapshot]);

    useEffect(() => {
        stateRef.current = gameState;
    }, [gameState]);

    // Sync initialSettings while still in LOBBY (depend on primitives to prevent render loops)
    const initialRounds = initialSettings?.rounds;
    const initialDrawTime = initialSettings?.drawTime;
    const initialCategory = initialSettings?.category;
    const initialGameMode = initialSettings?.gameMode;
    const initialDifficulty = initialSettings?.difficulty;
    const initialIsPublic = initialSettings?.isPublic;

    useEffect(() => {
        if (
            !enabled ||
            (initialRounds === undefined &&
                initialDrawTime === undefined &&
                initialCategory === undefined &&
                initialGameMode === undefined &&
                initialDifficulty === undefined &&
                initialIsPublic === undefined)
        ) {
            return;
        }
        setGameState(prev => {
            if (prev.currentState !== 'LOBBY') return prev;
            const nextRounds = initialRounds ?? prev.settings.rounds;
            const nextDrawTime = initialDrawTime ?? prev.settings.drawTime;
            const nextCategory = initialCategory ?? prev.settings.category;
            const nextGameMode = initialGameMode ?? prev.gameMode;
            const nextDifficulty = initialDifficulty ?? prev.settings.difficulty;
            const nextIsPublic = initialIsPublic ?? prev.settings.isPublic;
            if (
                prev.settings.rounds === nextRounds &&
                prev.settings.drawTime === nextDrawTime &&
                prev.settings.category === nextCategory &&
                prev.settings.difficulty === nextDifficulty &&
                prev.settings.isPublic === nextIsPublic &&
                prev.gameMode === nextGameMode
            ) {
                return prev;
            }
            return {
                ...prev,
                gameMode: nextGameMode,
                settings: {
                    ...prev.settings,
                    rounds: nextRounds,
                    drawTime: nextDrawTime,
                    category: nextCategory,
                    difficulty: nextDifficulty,
                    isPublic: nextIsPublic
                }
            };
        });
    }, [enabled, initialRounds, initialDrawTime, initialCategory, initialGameMode, initialDifficulty, initialIsPublic]);

    // Cleanup timers on unmount
    useEffect(() => {
        const graceTimers = disconnectGraceTimersRef.current;
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (turnEndTimeoutRef.current) clearTimeout(turnEndTimeoutRef.current);
            if (broadcastTimeoutRef.current) clearTimeout(broadcastTimeoutRef.current);
            graceTimers.forEach(t => clearTimeout(t));
            graceTimers.clear();
        };
    }, []);

    const broadcastState = useCallback((state: GameContextState, immediate = false) => {
        const now = Date.now();
        const MIN_BROADCAST_INTERVAL = 100;

        const performBroadcast = () => {
            forEachRemoteRecipient(state, undefined, recipientId => {
                const sanitizedState = sanitizeStateForPlayer(state, recipientId);
                peerManager.send(recipientId, { type: 'GAME_STATE_UPDATE', payload: sanitizedState });
            });
            lastBroadcastRef.current = Date.now();
            if (broadcastTimeoutRef.current) {
                clearTimeout(broadcastTimeoutRef.current);
                broadcastTimeoutRef.current = null;
            }
        };

        if (immediate || (now - lastBroadcastRef.current > MIN_BROADCAST_INTERVAL)) {
            performBroadcast();
        } else if (!broadcastTimeoutRef.current) {
            broadcastTimeoutRef.current = setTimeout(performBroadcast, MIN_BROADCAST_INTERVAL);
        }
    }, []);

    useEffect(() => {
        if (!enabled) return;
        broadcastState(gameState);
    }, [gameState, enabled, broadcastState]);

    const clearAllCanvases = useCallback(() => {
        forEachRemoteRecipient(stateRef.current, undefined, pid => {
            peerManager.send(pid, { type: 'CLEAR_CANVAS', payload: {} });
        });
        onStrokeReceivedRef.current?.({ type: 'CLEAR' });
    }, []);

    const broadcastClear = useCallback((fromId?: string) => {
        const senderId = fromId || peerManager.myId;
        if (fromId && fromId !== stateRef.current.currentDrawerId) return;

        forEachRemoteRecipient(stateRef.current, senderId, pid => {
            peerManager.send(pid, { type: 'CLEAR_CANVAS', payload: {} });
        });
        if (fromId && fromId !== peerManager.myId) {
            onStrokeReceivedRef.current?.({ type: 'CLEAR' });
        }
    }, []);

    const broadcastStroke = useCallback((fromId: string, stroke: DrawStroke) => {
        const currentState = stateRef.current;
        if (fromId !== currentState.currentDrawerId) return;
        const safeStroke = validateDrawStroke(stroke);
        if (!safeStroke) return;

        forEachRemoteRecipient(currentState, fromId, pid => {
            peerManager.send(pid, { type: 'DRAW_STROKE', payload: safeStroke });
        });
        if (fromId !== peerManager.myId) {
            onStrokeReceivedRef.current?.(safeStroke);
        }
    }, []);

    const broadcastStrokeBatch = useCallback((fromId: string, batch: StrokeBatch) => {
        const currentState = stateRef.current;
        if (fromId !== currentState.currentDrawerId) return;
        if (!batch || !Array.isArray(batch.strokes)) return;

        const safeStrokes = batch.strokes
            .slice(0, 64)
            .map(validateDrawStroke)
            .filter((s): s is DrawStroke => s !== null);
        if (safeStrokes.length === 0) return;

        const safeBatch: StrokeBatch = {
            strokes: safeStrokes,
            timestamp: typeof batch.timestamp === 'number' ? batch.timestamp : Date.now()
        };

        forEachRemoteRecipient(currentState, fromId, pid => {
            peerManager.send(pid, { type: 'STROKE_BATCH', payload: safeBatch });
        });
        if (fromId !== peerManager.myId) {
            onStrokeReceivedRef.current?.({ type: 'BATCH', batch: safeBatch });
        }
    }, []);

    const startTurnResults = useCallback((summary?: string) => {
        if (turnSettledRef.current) return;
        turnSettledRef.current = true;
        if (timerRef.current) clearInterval(timerRef.current);
        if (turnEndTimeoutRef.current) {
            clearTimeout(turnEndTimeoutRef.current);
            turnEndTimeoutRef.current = null;
        }

        const duration = stateRef.current.gameMode === 'FAKE_ARTIST' ? 6 : 5;

        setGameState(prev => ({
            ...prev,
            currentState: 'TURN_RESULTS',
            timer: duration,
            prompt: prev.wordToGuess || prev.prompt,
            roundSummary: summary
        }));

        let timeLeft = duration;
        timerRef.current = window.setInterval(() => {
            timeLeft--;
            setGameState(prev => ({ ...prev, timer: timeLeft }));

            if (timeLeft <= 0) {
                if (timerRef.current) clearInterval(timerRef.current);
                startNextTurnRef.current();
            }
        }, 1000);
    }, []);

    const finishFakeArtistVoting = useCallback(() => {
        if (turnSettledRef.current) return;
        const current = stateRef.current;
        const fakeId = current.fakeArtistId || '';
        const result = tallyFakeArtistVotes(current.players, votesRef.current, fakeId);

        setGameState(prev => ({
            ...prev,
            players: prev.players.map(p => ({
                ...p,
                score: p.score + (result.pointDeltas[p.id] || 0)
            })),
            chatMessages: [
                ...prev.chatMessages,
                {
                    id: String(Date.now()),
                    playerId: 'SYSTEM',
                    playerName: 'System',
                    text: result.summary,
                    type: 'SYSTEM',
                    timestamp: Date.now()
                }
            ]
        }));

        votesRef.current.clear();
        startTurnResults(result.summary);
    }, [startTurnResults]);

    const startTimer = useCallback((seconds: number, totalTime: number, wordForHints?: string) => {
        if (timerRef.current) clearInterval(timerRef.current);
        let timeLeft = seconds;
        const revealThresholds = [0.75, 0.50, 0.25];

        timerRef.current = window.setInterval(() => {
            timeLeft = Math.max(0, timeLeft - 1);

            setGameState(prev => {
                let next = { ...prev, timer: timeLeft };

                if (wordForHints && prev.gameMode === 'CLASSIC' && prev.hint && timeLeft > 0) {
                    const isThreshold = revealThresholds.some(t => Math.floor(totalTime * t) === timeLeft);
                    if (isThreshold) {
                        const unrevealedIndices = prev.hint
                            .split('')
                            .map((c, i) => (c === '_' ? i : -1))
                            .filter(i => i !== -1);
                        if (unrevealedIndices.length > 0) {
                            const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
                            const newHintArr = prev.hint.split('');
                            newHintArr[randomIndex] = wordForHints[randomIndex];
                            next = { ...next, hint: newHintArr.join('') };
                        }
                    }
                }
                return next;
            });

            if (timeLeft <= 0) {
                if (timerRef.current) clearInterval(timerRef.current);
                const latestState = stateRef.current;
                if (latestState.currentState === 'WORD_SELECTION') {
                    const fallbackPool =
                        latestState.wordChoices && latestState.wordChoices.length > 0
                            ? latestState.wordChoices
                            : OFFLINE_FALLBACK_WORDS;
                    const randomWord = fallbackPool[Math.floor(Math.random() * fallbackPool.length)] || 'Rocket';
                    if (latestState.currentDrawerId) {
                        handleWordSelectionRef.current(latestState.currentDrawerId, randomWord);
                    }
                } else if (latestState.currentState === 'DRAWING') {
                    if (latestState.gameMode === 'FAKE_ARTIST') {
                        startNextTurnRef.current();
                    } else {
                        startTurnResults();
                    }
                } else if (latestState.currentState === 'GUESSING') {
                    if (latestState.gameMode === 'FAKE_ARTIST') {
                        finishFakeArtistVoting();
                    } else {
                        startTurnResults();
                    }
                }
            }
        }, 1000);
    }, [finishFakeArtistVoting, startTurnResults]);

    const handleWordSelection = useCallback((playerId: string, word: string) => {
        if (!validateWordSelection(word)) return;
        recordUsedWords(word);
        turnSettledRef.current = false;
        clearAllCanvases();

        setGameState(prev => {
            if (prev.currentDrawerId !== playerId || prev.currentState !== 'WORD_SELECTION') return prev;

            const initialHint = word.split('').map(char => (char === ' ' ? ' ' : '_')).join('');
            const chosenMeta = prev.wordChoiceMeta?.find(
                item => item.word.toLowerCase() === word.trim().toLowerCase()
            );

            return {
                ...prev,
                currentState: 'DRAWING',
                prompt: word,
                wordToGuess: word,
                hint: initialHint,
                category: chosenMeta?.category || prev.settings.category || 'Mix',
                roundSummary: undefined,
                timer: prev.settings.drawTime,
                players: prev.players.map(p => ({ ...p, hasGuessed: false })),
                chatMessages: [
                    ...prev.chatMessages,
                    {
                        id: String(Date.now()),
                        playerId: 'SYSTEM',
                        playerName: 'System',
                        text: `${prev.players.find(p => p.id === playerId)?.name || 'Someone'} is drawing!`,
                        type: 'SYSTEM',
                        timestamp: Date.now()
                    }
                ]
            };
        });

        const drawTime = stateRef.current.settings.drawTime;
        startTimer(drawTime, drawTime, word);
    }, [clearAllCanvases, recordUsedWords, startTimer]);

    const handleWordSelectionRef = useRef(handleWordSelection);
    useEffect(() => {
        handleWordSelectionRef.current = handleWordSelection;
    }, [handleWordSelection]);

    const popConnectedDrawer = (players: Player[]): string | undefined => {
        while (drawerQueueRef.current.length > 0) {
            const candidate = drawerQueueRef.current.shift()!;
            const player = players.find(p => p.id === candidate);
            if (player && player.isConnected !== false) {
                return candidate;
            }
        }
        return undefined;
    };

    const startNextTurn = useCallback(() => {
        const currentState = stateRef.current;
        if (turnEndTimeoutRef.current) {
            clearTimeout(turnEndTimeoutRef.current);
            turnEndTimeoutRef.current = null;
        }
        turnSettledRef.current = false;

        // FAKE ARTIST MODE LOGIC
        if (currentState.gameMode === 'FAKE_ARTIST') {
            const strokeTime = Math.max(12, Math.min(25, Math.round((currentState.settings.drawTime || 60) / 3)));

            // Coming from TURN_RESULTS -> advance round or end game
            if (currentState.currentState === 'TURN_RESULTS') {
                if (currentRoundRef.current < currentState.settings.rounds) {
                    currentRoundRef.current += 1;
                    drawerQueueRef.current = [];
                } else {
                    setGameState(prev => ({ ...prev, currentState: 'RESULTS', roundSummary: undefined }));
                    return;
                }
            }

            // If still in DRAWING and queue is empty -> move to Voting ('GUESSING')
            if (currentState.currentState === 'DRAWING' && drawerQueueRef.current.length === 0) {
                votesRef.current.clear();
                setGameState(prev => ({
                    ...prev,
                    currentState: 'GUESSING',
                    currentDrawerId: undefined,
                    timer: 30,
                    players: prev.players.map(p => ({ ...p, hasVoted: false })),
                    chatMessages: [
                        ...prev.chatMessages,
                        {
                            id: String(Date.now()),
                            playerId: 'SYSTEM',
                            playerName: 'System',
                            text: 'All strokes are in! Vote for the Fake Artist!',
                            type: 'SYSTEM',
                            timestamp: Date.now()
                        }
                    ]
                }));
                startTimer(30, 30);
                return;
            }

            const isNewRound = currentState.currentState !== 'DRAWING';
            if (isNewRound) {
                const connectedIds = currentState.players
                    .filter(p => p.isConnected !== false)
                    .map(p => p.id);
                const plan = buildFakeArtistRoundPlan(connectedIds, currentRoundRef.current, lastFakeArtistRef.current);
                if (!plan.fakeArtistId || plan.turnOrder.length === 0) {
                    setGameState(prev => ({ ...prev, currentState: 'RESULTS' }));
                    return;
                }

                lastFakeArtistRef.current = plan.fakeArtistId;
                drawerQueueRef.current = [...plan.turnOrder];
                const firstDrawerId = popConnectedDrawer(currentState.players);
                if (!firstDrawerId) {
                    setGameState(prev => ({ ...prev, currentState: 'RESULTS' }));
                    return;
                }

                clearAllCanvases();
                const reqId = ++turnRequestIdRef.current;
                const difficulty = currentState.settings.difficulty || 'mix';
                const category: WordCategory = currentState.settings.category || 'Mix';

                void fetchWordEntries(difficulty, 1, usedWordsRef.current, category).then((entries) => {
                    if (turnRequestIdRef.current !== reqId || stateRef.current.currentState === 'LOBBY') {
                        return;
                    }
                    const chosen = entries[0] || { word: 'Rocket', category: 'Objects & Tech', difficulty: 'easy' as const };
                    recordUsedWords(chosen.word);

                    setGameState(prev => ({
                        ...prev,
                        currentState: 'DRAWING',
                        round: currentRoundRef.current,
                        currentDrawerId: firstDrawerId,
                        turnOrder: plan.turnOrder,
                        fakeArtistId: plan.fakeArtistId,
                        wordToGuess: chosen.word,
                        prompt: chosen.word,
                        category: chosen.category,
                        hint: undefined,
                        roundSummary: undefined,
                        timer: strokeTime,
                        players: prev.players.map(p => ({ ...p, hasGuessed: false, hasVoted: false })),
                        chatMessages: [
                            ...prev.chatMessages,
                            {
                                id: String(Date.now()),
                                playerId: 'SYSTEM',
                                playerName: 'System',
                                text: `Round ${currentRoundRef.current} (${chosen.category}): ${prev.players.find(p => p.id === firstDrawerId)?.name || 'Artist'} is adding a stroke!`,
                                type: 'SYSTEM',
                                timestamp: Date.now()
                            }
                        ]
                    }));
                    startTimer(strokeTime, strokeTime);
                });
            } else {
                const nextDrawerId = popConnectedDrawer(currentState.players);
                if (!nextDrawerId) {
                    votesRef.current.clear();
                    setGameState(prev => ({
                        ...prev,
                        currentState: 'GUESSING',
                        currentDrawerId: undefined,
                        timer: 30,
                        players: prev.players.map(p => ({ ...p, hasVoted: false }))
                    }));
                    startTimer(30, 30);
                    return;
                }

                setGameState(prev => ({
                    ...prev,
                    currentState: 'DRAWING',
                    currentDrawerId: nextDrawerId,
                    timer: strokeTime,
                    chatMessages: [
                        ...prev.chatMessages,
                        {
                            id: String(Date.now()),
                            playerId: 'SYSTEM',
                            playerName: 'System',
                            text: `${prev.players.find(p => p.id === nextDrawerId)?.name || 'Artist'} is drawing next!`,
                            type: 'SYSTEM',
                            timestamp: Date.now()
                        }
                    ]
                }));
                startTimer(strokeTime, strokeTime);
            }
            return;
        }

        // CLASSIC MODE LOGIC
        let nextDrawerId = popConnectedDrawer(currentState.players);
        if (!nextDrawerId) {
            if (currentRoundRef.current < currentState.settings.rounds) {
                currentRoundRef.current += 1;
                const roundQueue = buildClassicDrawerQueue(
                    currentState.players.filter(p => p.isConnected !== false).map(p => p.id),
                    currentRoundRef.current
                );
                drawerQueueRef.current = [...roundQueue];
                nextDrawerId = popConnectedDrawer(currentState.players);
            }
            if (!nextDrawerId) {
                setGameState(prev => ({ ...prev, currentState: 'RESULTS', roundSummary: undefined }));
                return;
            }
        }

        clearAllCanvases();
        const reqId = ++turnRequestIdRef.current;
        const difficulty = currentState.settings.difficulty || 'mix';
        const category: WordCategory = currentState.settings.category || 'Mix';
        void fetchWordEntries(difficulty, 3, usedWordsRef.current, category).then((entries) => {
            if (turnRequestIdRef.current !== reqId || stateRef.current.currentState === 'LOBBY') {
                return;
            }
            const words = entries.map(e => e.word);
            // Mark all 3 offered choices used immediately so unpicked words don't bounce to the next player
            recordUsedWords(...words);

            const roundOrder = buildClassicDrawerQueue(
                stateRef.current.players.filter(p => p.isConnected !== false).map(p => p.id),
                currentRoundRef.current
            );

            setGameState(prev => ({
                ...prev,
                currentState: 'WORD_SELECTION',
                currentDrawerId: nextDrawerId,
                turnOrder: roundOrder,
                round: currentRoundRef.current,
                wordChoices: words,
                wordChoiceMeta: entries,
                timer: 30,
                prompt: '',
                wordToGuess: '',
                category: category === 'Mix' ? undefined : category,
                hint: undefined,
                roundSummary: undefined,
                players: prev.players.map(p => ({ ...p, hasGuessed: false, hasVoted: false })),
                chatMessages: [
                    ...prev.chatMessages,
                    {
                        id: String(Date.now()),
                        playerId: 'SYSTEM',
                        playerName: 'System',
                        text: `Round ${currentRoundRef.current}. ${prev.players.find(p => p.id === nextDrawerId)?.name || 'Someone'} is choosing a word!`,
                        type: 'SYSTEM',
                        timestamp: Date.now()
                    }
                ]
            }));

            startTimer(30, 30);
        });
    }, [clearAllCanvases, recordUsedWords, startTimer]);

    const startNextTurnRef = useRef(startNextTurn);
    useEffect(() => {
        startNextTurnRef.current = startNextTurn;
    }, [startNextTurn]);

    // Auto-end Classic DRAWING turn when all connected guessers have guessed
    useEffect(() => {
        if (!enabled) return;
        if (gameState.gameMode !== 'CLASSIC' || gameState.currentState !== 'DRAWING') return;
        if (turnSettledRef.current || turnEndTimeoutRef.current) return;

        const connectedGuessers = gameState.players.filter(
            p => p.id !== gameState.currentDrawerId && p.isConnected !== false
        );
        if (connectedGuessers.length > 0 && connectedGuessers.every(p => p.hasGuessed)) {
            turnEndTimeoutRef.current = setTimeout(() => {
                turnEndTimeoutRef.current = null;
                setGameState(prev => ({
                    ...prev,
                    players: prev.players.map(p =>
                        p.id === prev.currentDrawerId
                            ? { ...p, score: p.score + ALL_GUESSED_DRAWER_BONUS }
                            : p
                    )
                }));
                startTurnResults(`Everyone guessed the word! (+${ALL_GUESSED_DRAWER_BONUS} drawer bonus)`);
            }, 1500);
        }
    }, [enabled, gameState.gameMode, gameState.currentState, gameState.currentDrawerId, gameState.players, startTurnResults]);

    // Auto-finish Fake Artist voting when all connected players have voted
    useEffect(() => {
        if (!enabled) return;
        if (gameState.gameMode !== 'FAKE_ARTIST' || gameState.currentState !== 'GUESSING') return;
        if (turnSettledRef.current) return;

        const connectedPlayers = gameState.players.filter(p => p.isConnected !== false);
        if (connectedPlayers.length > 0 && connectedPlayers.every(p => p.hasVoted)) {
            const timeout = setTimeout(() => finishFakeArtistVoting(), 600);
            return () => clearTimeout(timeout);
        }
    }, [enabled, gameState.gameMode, gameState.currentState, gameState.players, finishFakeArtistVoting]);

    const clearDisconnectGrace = useCallback((peerId: string) => {
        const timer = disconnectGraceTimersRef.current.get(peerId);
        if (timer) {
            clearTimeout(timer);
            disconnectGraceTimersRef.current.delete(peerId);
        }
    }, []);

    const addPlayer = useCallback((id: string, rawName: string, isHostPlayer: boolean = false, playerAvatarId?: string) => {
        clearDisconnectGrace(id);
        const cleanName = sanitizeName(rawName) || 'Anonymous';
        const safeAvatar = sanitizeAvatarId(playerAvatarId);
        setGameState((prev: GameContextState) => {
            const existingPlayer = prev.players.find(p => p.id === id);
            if (existingPlayer) {
                return {
                    ...prev,
                    players: prev.players.map(p =>
                        p.id === id
                            ? {
                                ...p,
                                isConnected: true,
                                name: cleanName || p.name,
                                avatarId: playerAvatarId ? safeAvatar : p.avatarId
                            }
                            : p
                    )
                };
            }

            // Reclaim seat + score if a disconnected or reloading player reconnects with a rotated peerId
            const reconnectingSeat = !isHostPlayer
                ? prev.players.find(
                      p =>
                          !p.isHost &&
                          p.name.toLowerCase() === cleanName.toLowerCase() &&
                          (p.isConnected === false || disconnectGraceTimersRef.current.has(p.id))
                  )
                : undefined;
            if (reconnectingSeat) {
                const oldId = reconnectingSeat.id;
                clearDisconnectGrace(oldId);
                drawerQueueRef.current = drawerQueueRef.current.map(qid => (qid === oldId ? id : qid));
                const prevVote = votesRef.current.get(oldId);
                if (prevVote !== undefined) {
                    votesRef.current.delete(oldId);
                    votesRef.current.set(id, prevVote);
                }
                return {
                    ...prev,
                    currentDrawerId: prev.currentDrawerId === oldId ? id : prev.currentDrawerId,
                    fakeArtistId: prev.fakeArtistId === oldId ? id : prev.fakeArtistId,
                    turnOrder: prev.turnOrder?.map(tid => (tid === oldId ? id : tid)),
                    players: prev.players.map(p =>
                        p.id === oldId
                            ? {
                                ...p,
                                id,
                                isConnected: true,
                                avatarId: playerAvatarId ? safeAvatar : p.avatarId
                            }
                            : p
                    )
                };
            }

            const existingSpectators = prev.spectators || [];
            const existingSpec = existingSpectators.find(s => s.id === id);
            if (existingSpec) {
                return {
                    ...prev,
                    spectators: existingSpectators.map(s =>
                        s.id === id
                            ? {
                                ...s,
                                isConnected: true,
                                name: cleanName || s.name,
                                avatarId: playerAvatarId ? safeAvatar : s.avatarId
                            }
                            : s
                    )
                };
            }

            // Late arrivals (or overflow beyond MAX_PLAYERS) enter read-only Spectator Mode
            if (!isHostPlayer && (prev.currentState !== 'LOBBY' || prev.players.length >= MAX_PLAYERS)) {
                if (existingSpectators.length >= MAX_SPECTATORS) return prev;
                const newSpectator: Spectator = {
                    id,
                    name: cleanName,
                    avatarId: safeAvatar,
                    isConnected: true
                };
                return {
                    ...prev,
                    spectators: [...existingSpectators, newSpectator],
                    chatMessages: [
                        ...prev.chatMessages,
                        {
                            id: String(Date.now()),
                            playerId: 'SYSTEM',
                            playerName: 'System',
                            text: `${cleanName} joined as spectator.`,
                            type: 'SYSTEM',
                            timestamp: Date.now()
                        }
                    ]
                };
            }

            const newPlayer: Player = {
                id,
                name: cleanName,
                isHost: isHostPlayer,
                avatarId: safeAvatar,
                score: 0,
                hasSubmittedDrawing: false,
                hasVoted: false,
                isConnected: true
            };
            return { ...prev, players: [...prev.players, newPlayer] };
        });

        if (!isHostPlayer) {
            // Force-push latest sanitized state and canvas snapshot so late/reconnecting peers sync immediately
            setTimeout(() => {
                const latest = stateRef.current;
                peerManager.send(id, {
                    type: 'GAME_STATE_UPDATE',
                    payload: sanitizeStateForPlayer(latest, id)
                });
                if (
                    latest.currentState === 'DRAWING' ||
                    latest.currentState === 'GUESSING' ||
                    latest.currentState === 'TURN_RESULTS'
                ) {
                    const snapshot = getCanvasSnapshotRef.current?.();
                    if (snapshot) {
                        peerManager.send(id, { type: 'CANVAS_SYNC', payload: { dataUrl: snapshot } });
                    }
                }
            }, 100);
        }
    }, [clearDisconnectGrace]);

    useEffect(() => {
        if (enabled && peerManager.myId && myName) {
            addPlayer(peerManager.myId, myName, true, myAvatarId);
        }
    }, [enabled, myName, myAvatarId, addPlayer]);

    const finalizeDisconnect = useCallback((peerId: string) => {
        const currentSpectators = stateRef.current.spectators || [];
        if (currentSpectators.some(s => s.id === peerId)) {
            setGameState(prev => ({
                ...prev,
                spectators: (prev.spectators || []).filter(s => s.id !== peerId)
            }));
            return;
        }

        const disconnectedPlayer = stateRef.current.players.find(p => p.id === peerId);
        if (!disconnectedPlayer || disconnectedPlayer.isConnected === false) return;

        const wasCurrentDrawer = stateRef.current.currentDrawerId === peerId;
        const activeDrawingPhase = stateRef.current.currentState === 'WORD_SELECTION' || stateRef.current.currentState === 'DRAWING';

        setGameState(prev => ({
            ...prev,
            players: prev.players.map(p => (p.id === peerId ? { ...p, isConnected: false } : p)),
            chatMessages: [
                ...prev.chatMessages,
                {
                    id: String(Date.now()),
                    playerId: 'SYSTEM',
                    playerName: 'System',
                    text: `${disconnectedPlayer.name} disconnected.`,
                    type: 'SYSTEM',
                    timestamp: Date.now()
                }
            ]
        }));

        if (wasCurrentDrawer && activeDrawingPhase) {
            if (stateRef.current.gameMode === 'FAKE_ARTIST') {
                startNextTurnRef.current();
            } else {
                startTurnResults('Drawer disconnected!');
            }
        }
    }, [startTurnResults]);

    const handleDisconnect = useCallback((peerId: string) => {
        const isActivePlayer = stateRef.current.players.some(
            p => p.id === peerId && p.isConnected !== false
        );
        const isActiveSpectator = (stateRef.current.spectators || []).some(
            s => s.id === peerId && s.isConnected !== false
        );
        if (!isActivePlayer && !isActiveSpectator) return;
        if (disconnectGraceTimersRef.current.has(peerId)) return;

        // Allow brief mobile app-switches / ICE restarts to recover without disrupting the turn
        const graceTimer = setTimeout(() => {
            disconnectGraceTimersRef.current.delete(peerId);
            finalizeDisconnect(peerId);
        }, DISCONNECT_GRACE_MS);

        disconnectGraceTimersRef.current.set(peerId, graceTimer);
    }, [finalizeDisconnect]);

    const startGame = (mode: GameMode = 'CLASSIC') => {
        const safeMode: GameMode = mode === 'FAKE_ARTIST' ? 'FAKE_ARTIST' : 'CLASSIC';
        turnRequestIdRef.current += 1;
        if (timerRef.current) clearInterval(timerRef.current);
        if (turnEndTimeoutRef.current) {
            clearTimeout(turnEndTimeoutRef.current);
            turnEndTimeoutRef.current = null;
        }
        turnSettledRef.current = false;
        votesRef.current.clear();
        lastFakeArtistRef.current = undefined;
        currentRoundRef.current = 1;

        const basePlayers = stateRef.current.players.map(p => ({
            ...p,
            score: 0,
            hasGuessed: false,
            hasVoted: false,
            hasSubmittedDrawing: false
        }));

        // Promote active spectators into the new match up to MAX_PLAYERS
        const openSlots = Math.max(0, MAX_PLAYERS - basePlayers.length);
        const activeSpectators = (stateRef.current.spectators || []).filter(s => s.isConnected !== false);
        const promotedSpectators: Player[] = activeSpectators.slice(0, openSlots).map(s => ({
            id: s.id,
            name: s.name,
            avatarId: s.avatarId,
            isHost: false,
            score: 0,
            hasSubmittedDrawing: false,
            hasVoted: false,
            hasGuessed: false,
            isConnected: true
        }));
        const remainingSpectators = activeSpectators.slice(openSlots);

        const resetPlayers = [...basePlayers, ...promotedSpectators];
        const connectedIds = resetPlayers
            .filter(p => p.isConnected !== false)
            .map(p => p.id);
        drawerQueueRef.current = buildClassicDrawerQueue(connectedIds, 1);

        const nextBaseState: GameContextState = {
            ...stateRef.current,
            round: 1,
            gameMode: safeMode,
            currentState: 'STARTING',
            fakeArtistId: undefined,
            currentDrawerId: undefined,
            turnOrder: undefined,
            wordToGuess: undefined,
            wordChoices: undefined,
            wordChoiceMeta: undefined,
            prompt: '',
            hint: undefined,
            roundSummary: undefined,
            players: resetPlayers,
            spectators: remainingSpectators,
            chatMessages: [
                ...stateRef.current.chatMessages,
                {
                    id: String(Date.now()),
                    playerId: 'SYSTEM',
                    playerName: 'System',
                    text: `Game Started! Mode: ${safeMode === 'FAKE_ARTIST' ? 'Fake Artist' : 'Classic'}`,
                    type: 'SYSTEM',
                    timestamp: Date.now()
                }
            ]
        };

        stateRef.current = nextBaseState;
        setGameState(nextBaseState);
        startNextTurnRef.current();
    };

    const handleDrawingSubmission = (playerId: string, dataUrl: string) => {
        setGameState(prev => ({
            ...prev,
            drawings: [...prev.drawings, { playerId, dataUrl }]
        }));
    };

    const handleVote = (voterId: string, votedForId: string) => {
        if (stateRef.current.currentState !== 'GUESSING') return;
        if (voterId === votedForId) return;

        setGameState(prev => {
            const voter = prev.players.find(p => p.id === voterId);
            const target = prev.players.find(p => p.id === votedForId && p.isConnected !== false);
            if (!voter || voter.hasVoted || !target) return prev;

            votesRef.current.set(voterId, votedForId);
            return {
                ...prev,
                players: prev.players.map(p => (p.id === voterId ? { ...p, hasVoted: true } : p))
            };
        });
    };

    const handleChatMessage = (msg: ChatMessage) => {
        const senderId = msg.playerId;
        if (!validateGuess(msg.text)) return;

        let limiter = rateLimitersRef.current.get(senderId);
        if (!limiter) {
            limiter = new RateLimiter(5, 1000);
            rateLimitersRef.current.set(senderId, limiter);
        }
        if (!limiter.canSend()) return;

        const cleanText = sanitizeMessage(msg.text);
        const current = stateRef.current;
        const sender = current.players.find(p => p.id === senderId);
        const isDrawer = senderId === current.currentDrawerId;

        if (
            current.gameMode === 'FAKE_ARTIST' &&
            (current.currentState === 'DRAWING' || current.currentState === 'GUESSING') &&
            current.wordToGuess &&
            normalizeGuessText(cleanText) === normalizeGuessText(current.wordToGuess)
        ) {
            setGameState(prev => ({
                ...prev,
                chatMessages: [
                    ...prev.chatMessages,
                    {
                        id: uuidv4(),
                        playerId: 'SYSTEM',
                        playerName: 'System',
                        text: `Message blocked to protect the secret word!`,
                        type: 'SYSTEM',
                        timestamp: Date.now()
                    }
                ]
            }));
            return;
        }

        const isCorrect = Boolean(
            current.gameMode === 'CLASSIC' &&
            current.currentState === 'DRAWING' &&
            current.wordToGuess &&
            normalizeGuessText(cleanText) === normalizeGuessText(current.wordToGuess)
        );

        if (isCorrect) {
            // Never broadcast the secret word in chat from drawer or already-guessed players
            if (!sender || isDrawer || sender.hasGuessed) return;

            const alreadyGuessedCount = current.players.filter(p => p.hasGuessed).length;
            const totalGuessers = current.players.filter(
                p => p.id !== current.currentDrawerId && p.isConnected !== false
            ).length;
            const { guesserPoints, drawerPoints } = calculateGuessScores(
                current.settings.drawTime,
                current.timer,
                alreadyGuessedCount,
                totalGuessers
            );

            const successMsg: ChatMessage = {
                id: uuidv4(),
                playerId: 'SYSTEM',
                playerName: 'System',
                text: `${sender.name} guessed the word! (+${guesserPoints})`,
                type: 'SYSTEM',
                isCorrect: true,
                timestamp: Date.now()
            };

            setGameState(prev => ({
                ...prev,
                players: prev.players.map(p => {
                    if (p.id === senderId) return { ...p, score: p.score + guesserPoints, hasGuessed: true };
                    if (p.id === prev.currentDrawerId) return { ...p, score: p.score + drawerPoints };
                    return p;
                }),
                chatMessages: [...prev.chatMessages, successMsg]
            }));
            return;
        }

        const sanitizedMsg: ChatMessage = {
            id: uuidv4(),
            playerId: senderId,
            playerName: sender?.name || 'Player',
            text: cleanText,
            type: 'CHAT',
            timestamp: Date.now()
        };

        const close =
            current.gameMode === 'CLASSIC' &&
            current.currentState === 'DRAWING' &&
            Boolean(current.wordToGuess) &&
            !isDrawer &&
            !sender?.hasGuessed &&
            isCloseGuess(cleanText, current.wordToGuess!);

        setGameState(prev => {
            const messages = [...prev.chatMessages, sanitizedMsg];
            if (close && sender) {
                messages.push({
                    id: `${Date.now()}-close`,
                    playerId: 'SYSTEM',
                    playerName: 'System',
                    text: `${sender.name} is very close!`,
                    type: 'SYSTEM',
                    timestamp: Date.now()
                });
            }
            return { ...prev, chatMessages: messages };
        });
    };

    const handleAvatarUpdate = (playerId: string, newAvatarId: string) => {
        const safeAvatar = sanitizeAvatarId(newAvatarId);
        setGameState(prev => ({
            ...prev,
            players: prev.players.map(p => (p.id === playerId ? { ...p, avatarId: safeAvatar } : p)),
            spectators: (prev.spectators || []).map(s => (s.id === playerId ? { ...s, avatarId: safeAvatar } : s))
        }));
    };

    const setGameMode = (mode: GameMode) => {
        const safeMode: GameMode = mode === 'FAKE_ARTIST' ? 'FAKE_ARTIST' : 'CLASSIC';
        setGameState(prev => (prev.currentState === 'LOBBY' ? { ...prev, gameMode: safeMode } : prev));
    };

    const updateSettings = (nextSettings: Partial<GameSettings>) => {
        setGameState(prev => {
            if (prev.currentState !== 'LOBBY') return prev;
            const rounds =
                typeof nextSettings.rounds === 'number'
                    ? Math.max(1, Math.min(10, nextSettings.rounds))
                    : prev.settings.rounds;
            const drawTime =
                typeof nextSettings.drawTime === 'number'
                    ? Math.max(30, Math.min(120, nextSettings.drawTime))
                    : prev.settings.drawTime;
            return {
                ...prev,
                gameMode: nextSettings.gameMode ?? prev.gameMode,
                settings: {
                    ...prev.settings,
                    ...nextSettings,
                    rounds,
                    drawTime,
                    isPublic: nextSettings.isPublic ?? prev.settings.isPublic ?? false
                }
            };
        });
    };

    const handleData = useCallback(({ peerId, data }: { peerId: string; data: ProtocolMessage }) => {
        const isSpectator = Boolean(stateRef.current.spectators?.some(s => s.id === peerId));

        switch (data.type) {
            case 'PING': {
                clearDisconnectGrace(peerId);
                const sender = stateRef.current.players.find(p => p.id === peerId);
                const specSender = (stateRef.current.spectators || []).find(s => s.id === peerId);
                if (sender && sender.isConnected === false) {
                    setGameState(prev => ({
                        ...prev,
                        players: prev.players.map(p => (p.id === peerId ? { ...p, isConnected: true } : p))
                    }));
                } else if (specSender && specSender.isConnected === false) {
                    setGameState(prev => ({
                        ...prev,
                        spectators: (prev.spectators || []).map(s =>
                            s.id === peerId ? { ...s, isConnected: true } : s
                        )
                    }));
                }
                peerManager.send(peerId, { type: 'PONG', payload: {} });
                break;
            }
            case 'JOIN_REQUEST':
                addPlayer(peerId, data.payload.name, false, data.payload.avatarId);
                break;
            case 'AVATAR_UPDATE':
                handleAvatarUpdate(peerId, data.payload.avatarId);
                break;
            case 'SUBMIT_DRAWING':
                if (isSpectator) break;
                handleDrawingSubmission(peerId, data.payload);
                break;
            case 'SUBMIT_VOTE':
                if (isSpectator) break;
                handleVote(peerId, data.payload);
                break;
            case 'CHAT_MESSAGE':
                if (isSpectator) break;
                handleChatMessage({ ...data.payload, playerId: peerId });
                break;
            case 'SELECT_WORD':
                if (isSpectator) break;
                handleWordSelectionRef.current(peerId, data.payload);
                break;
            case 'END_TURN':
                if (
                    !isSpectator &&
                    peerId === stateRef.current.currentDrawerId &&
                    stateRef.current.currentState === 'DRAWING' &&
                    stateRef.current.gameMode === 'FAKE_ARTIST'
                ) {
                    if (timerRef.current) clearInterval(timerRef.current);
                    startNextTurnRef.current();
                }
                break;
            case 'DRAW_STROKE':
                if (!isSpectator) broadcastStroke(peerId, data.payload);
                break;
            case 'STROKE_BATCH':
                if (!isSpectator) broadcastStrokeBatch(peerId, data.payload);
                break;
            case 'CLEAR_CANVAS':
                if (!isSpectator) broadcastClear(peerId);
                break;
            case 'UNDO_STROKE':
                if (isSpectator || peerId !== stateRef.current.currentDrawerId) break;
                forEachRemoteRecipient(stateRef.current, peerId, pid => {
                    peerManager.send(pid, { type: 'UNDO_STROKE', payload: {} });
                });
                onStrokeReceivedRef.current?.({ type: 'UNDO' });
                break;
            case 'REDO_STROKE':
                if (isSpectator || peerId !== stateRef.current.currentDrawerId) break;
                forEachRemoteRecipient(stateRef.current, peerId, pid => {
                    peerManager.send(pid, { type: 'REDO_STROKE', payload: {} });
                });
                onStrokeReceivedRef.current?.({ type: 'REDO' });
                break;
            case 'STROKE_START':
                if (isSpectator || peerId !== stateRef.current.currentDrawerId) break;
                forEachRemoteRecipient(stateRef.current, peerId, pid => {
                    peerManager.send(pid, { type: 'STROKE_START', payload: {} });
                });
                onStrokeReceivedRef.current?.({ type: 'START' });
                break;
        }
    }, [addPlayer, broadcastClear, broadcastStroke, broadcastStrokeBatch, clearDisconnectGrace]);

    useEffect(() => {
        if (!enabled) return;
        peerManager.on('DATA', handleData);
        peerManager.on('DISCONNECT', handleDisconnect);
        return () => {
            peerManager.off('DATA', handleData);
            peerManager.off('DISCONNECT', handleDisconnect);
        };
    }, [enabled, handleData, handleDisconnect]);

    return {
        gameState,
        startGame,
        setGameMode,
        updateSettings,
        handleDrawingSubmission,
        handleChatMessage,
        submitVote: (targetId: string) => handleVote(peerManager.myId || 'host', targetId),
        endTurn: () => {
            const current = stateRef.current;
            const myId = peerManager.myId || 'host';
            if (
                myId === current.currentDrawerId &&
                current.currentState === 'DRAWING' &&
                current.gameMode === 'FAKE_ARTIST'
            ) {
                if (timerRef.current) clearInterval(timerRef.current);
                startNextTurnRef.current();
            }
        },
        sendStroke: (stroke: DrawStroke) => broadcastStroke(peerManager.myId || 'host', stroke),
        sendStrokeBatch: (batch: StrokeBatch) => broadcastStrokeBatch(peerManager.myId || 'host', batch),
        selectWord: (word: string) => handleWordSelection(peerManager.myId || 'host', word),
        updateAvatar: (avatarId: string) => handleAvatarUpdate(peerManager.myId || 'host', avatarId),
        broadcastClear: () => broadcastClear(),
        broadcastUndo: () => {
            forEachRemoteRecipient(stateRef.current, undefined, pid => {
                peerManager.send(pid, { type: 'UNDO_STROKE', payload: {} });
            });
        },
        broadcastRedo: () => {
            forEachRemoteRecipient(stateRef.current, undefined, pid => {
                peerManager.send(pid, { type: 'REDO_STROKE', payload: {} });
            });
        },
        broadcastStrokeStart: () => {
            forEachRemoteRecipient(stateRef.current, undefined, pid => {
                peerManager.send(pid, { type: 'STROKE_START', payload: {} });
            });
        }
    };
};
