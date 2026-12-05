import { useState, useEffect, useRef, useCallback } from 'react';
import { peerManager } from '../network/PeerManager';
import type { GameContextState, ProtocolMessage, ChatMessage, DrawStroke, StrokeBatch, StrokeAction } from '../network/types';
import { INITIAL_GAME_STATE } from '../network/types';
import { ConnectionMonitor, retryWithBackoff } from '../utils/networkUtils';

type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';

export const useGameClient = (
    hostId: string | undefined,
    myName: string,
    myAvatarId: string,
    isHost: boolean,
    onRemoteStroke?: (stroke: StrokeAction) => void
) => {
    const [gameState, setGameState] = useState<GameContextState>(INITIAL_GAME_STATE);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(isHost ? 'connected' : 'disconnected');
    const [isConnected, setIsConnected] = useState(isHost);

    const monitorRef = useRef<ConnectionMonitor | null>(null);
    const isConnectingRef = useRef(false);
    const connectRunIdRef = useRef(0);
    const isUnmountedRef = useRef(false);
    const onRemoteStrokeRef = useRef(onRemoteStroke);
    const joinInfoRef = useRef({ name: myName, avatarId: myAvatarId });

    useEffect(() => {
        onRemoteStrokeRef.current = onRemoteStroke;
    }, [onRemoteStroke]);

    useEffect(() => {
        joinInfoRef.current = { name: myName, avatarId: myAvatarId };
    }, [myName, myAvatarId]);

    useEffect(() => {
        isUnmountedRef.current = false;
        if (!isHost) {
            monitorRef.current = new ConnectionMonitor(4000, 15000);
        }
        return () => {
            isUnmountedRef.current = true;
            monitorRef.current?.stop();
        };
    }, [isHost]);

    const joinGame = useCallback((name: string, avatarId: string) => {
        if (hostId) {
            peerManager.send(hostId, {
                type: 'JOIN_REQUEST',
                payload: { name, avatarId }
            });
        }
    }, [hostId]);

    const connectToHost = useCallback(async (forceReconnect: boolean = false) => {
        if (!hostId || isHost) {
            if (isHost) setConnectionStatus('connected');
            return;
        }
        if ((isConnectingRef.current && !forceReconnect) || isUnmountedRef.current) {
            return;
        }

        const runId = ++connectRunIdRef.current;
        const isStaleRun = () => isUnmountedRef.current || connectRunIdRef.current !== runId;

        isConnectingRef.current = true;
        setConnectionStatus('connecting');
        monitorRef.current?.stop();

        try {
            if (!peerManager.isReady() || !peerManager.ensureSignalingConnected()) {
                await peerManager.initialize(peerManager.myId || undefined);
            }
            if (isStaleRun()) return;

            let attempt = 0;
            let switchedToCloud = false;
            await retryWithBackoff(
                async () => {
                    if (isStaleRun()) throw new Error('Superseded');
                    const shouldForce = forceReconnect || attempt > 0;
                    attempt++;
                    peerManager.ensureSignalingConnected();

                    if (
                        !switchedToCloud &&
                        peerManager.isSignalingDisconnected() &&
                        peerManager.canFallbackToCloud()
                    ) {
                        switchedToCloud = true;
                        console.warn('Primary signaling disconnected; switching to PeerJS cloud before dialing host...');
                        await peerManager.initialize(peerManager.myId || undefined, { forceCloudSignaling: true });
                    }

                    const dialTimeout = peerManager.canFallbackToCloud() ? 4500 : 8000;
                    try {
                        await peerManager.connect(hostId, { force: shouldForce, timeoutMs: dialTimeout });
                    } catch (connectErr) {
                        if (isStaleRun()) throw connectErr;
                        if (!switchedToCloud && peerManager.canFallbackToCloud()) {
                            switchedToCloud = true;
                            console.warn(`Host ${hostId} unreachable on primary signaling; retrying via PeerJS cloud...`, connectErr);
                            await peerManager.initialize(peerManager.myId || undefined, { forceCloudSignaling: true });
                            await peerManager.connect(hostId, { force: true, timeoutMs: 8000 });
                            return;
                        }
                        throw connectErr;
                    }
                },
                5,
                350
            );

            if (isStaleRun()) return;

            setIsConnected(true);
            setConnectionStatus('connected');

            monitorRef.current?.start(
                () => {
                    if (hostId) peerManager.send(hostId, { type: 'PING', payload: {} });
                },
                () => {
                    console.warn('Connection heartbeat timed out. Reconnecting...');
                    monitorRef.current?.stop();
                    void connectToHost(true);
                }
            );

            const { name, avatarId } = joinInfoRef.current;
            if (name) {
                joinGame(name, avatarId);
            }
        } catch (err) {
            if (!isStaleRun()) {
                console.error('Connection failed after retries', err);
                setIsConnected(false);
                setConnectionStatus('error');
            }
        } finally {
            if (connectRunIdRef.current === runId) {
                isConnectingRef.current = false;
            }
        }
    }, [hostId, isHost, joinGame]);

    useEffect(() => {
        if (!hostId || isHost) return;

        const handleConnect = (peerId: string) => {
            if (peerId === hostId) {
                setIsConnected(true);
                setConnectionStatus('connected');
                monitorRef.current?.recordHeartbeat();
            }
        };

        const handleDisconnect = (peerId: string) => {
            if (peerId === hostId) {
                setIsConnected(false);
                setConnectionStatus('connecting');
                monitorRef.current?.stop();
                void connectToHost(true);
            }
        };

        const handleResume = () => {
            if (typeof document !== 'undefined' && document.hidden) return;
            peerManager.ensureSignalingConnected();
            if (!peerManager.hasOpenConnection(hostId) || monitorRef.current?.isLikelyDisconnected()) {
                void connectToHost(true);
            } else {
                peerManager.send(hostId, { type: 'PING', payload: {} });
            }
        };

        peerManager.on('CONNECT', handleConnect);
        peerManager.on('DISCONNECT', handleDisconnect);
        if (typeof document !== 'undefined') {
            document.addEventListener('visibilitychange', handleResume);
        }
        if (typeof window !== 'undefined') {
            window.addEventListener('online', handleResume);
        }

        void connectToHost();

        return () => {
            peerManager.off('CONNECT', handleConnect);
            peerManager.off('DISCONNECT', handleDisconnect);
            if (typeof document !== 'undefined') {
                document.removeEventListener('visibilitychange', handleResume);
            }
            if (typeof window !== 'undefined') {
                window.removeEventListener('online', handleResume);
            }
            monitorRef.current?.stop();
        };
    }, [hostId, isHost, connectToHost]);

    const handleData = useCallback(({ peerId, data }: { peerId: string; data: ProtocolMessage }) => {
        if (peerId !== hostId) return;

        monitorRef.current?.recordHeartbeat();
        const strokeHandler = onRemoteStrokeRef.current;

        switch (data.type) {
            case 'PING':
                if (hostId) peerManager.send(hostId, { type: 'PONG', payload: {} });
                break;
            case 'GAME_STATE_UPDATE':
                setGameState(data.payload);
                break;
            case 'PLAYER_UPDATE':
                if (data.payload.prompt) {
                    setGameState(prev => ({
                        ...prev,
                        prompt: data.payload.prompt || '',
                        category: data.payload.category
                    }));
                }
                break;
            case 'DRAW_STROKE':
                strokeHandler?.(data.payload);
                break;
            case 'STROKE_BATCH':
                strokeHandler?.({ type: 'BATCH', batch: data.payload });
                break;
            case 'UNDO_STROKE':
                strokeHandler?.({ type: 'UNDO' });
                break;
            case 'REDO_STROKE':
                strokeHandler?.({ type: 'REDO' });
                break;
            case 'STROKE_START':
                strokeHandler?.({ type: 'START' });
                break;
            case 'CLEAR_CANVAS':
                strokeHandler?.({ type: 'CLEAR' });
                break;
            case 'CANVAS_SYNC':
                strokeHandler?.({ type: 'SYNC', dataUrl: data.payload.dataUrl });
                break;
        }
    }, [hostId]);

    useEffect(() => {
        if (!hostId || isHost) return;
        peerManager.on('DATA', handleData);
        return () => {
            peerManager.off('DATA', handleData);
        };
    }, [hostId, isHost, handleData]);

    const submitDrawing = (dataUrl: string) => {
        if (hostId) {
            peerManager.send(hostId, { type: 'SUBMIT_DRAWING', payload: dataUrl });
        }
    };

    const selectWord = (word: string) => {
        if (hostId) {
            peerManager.send(hostId, { type: 'SELECT_WORD', payload: word });
        }
    };

    const submitVote = (votedForId: string) => {
        if (hostId) {
            peerManager.send(hostId, { type: 'SUBMIT_VOTE', payload: votedForId });
        }
    };

    const sendChatMessage = (msg: ChatMessage) => {
        if (hostId) {
            peerManager.send(hostId, { type: 'CHAT_MESSAGE', payload: msg });
        }
    };

    const sendStroke = (stroke: DrawStroke) => {
        if (hostId) {
            peerManager.send(hostId, { type: 'DRAW_STROKE', payload: stroke });
        }
    };

    const sendStrokeBatch = (batch: StrokeBatch) => {
        if (hostId) {
            peerManager.send(hostId, { type: 'STROKE_BATCH', payload: batch });
        }
    };

    const changeAvatar = (avatarId: string) => {
        const myId = peerManager.myId;
        if (myId) {
            setGameState(prev => ({
                ...prev,
                players: prev.players.map(p => (p.id === myId ? { ...p, avatarId } : p))
            }));
        }
        if (hostId) {
            peerManager.send(hostId, { type: 'AVATAR_UPDATE', payload: { avatarId } });
        }
    };

    return {
        gameState,
        isConnected,
        connectionStatus,
        connectToHost,
        joinGame,
        submitDrawing,
        submitVote,
        sendChatMessage,
        selectWord,
        sendStroke,
        sendStrokeBatch,
        changeAvatar,
        endTurn: () => {
            if (hostId) peerManager.send(hostId, { type: 'END_TURN', payload: {} });
        },
        sendUndo: () => {
            if (hostId) peerManager.send(hostId, { type: 'UNDO_STROKE', payload: {} });
        },
        sendRedo: () => {
            if (hostId) peerManager.send(hostId, { type: 'REDO_STROKE', payload: {} });
        },
        sendStrokeStart: () => {
            if (hostId) peerManager.send(hostId, { type: 'STROKE_START', payload: {} });
        },
        sendClear: () => {
            if (hostId) peerManager.send(hostId, { type: 'CLEAR_CANVAS', payload: {} });
        }
    };
};
