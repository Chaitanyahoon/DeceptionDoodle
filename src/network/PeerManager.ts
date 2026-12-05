import { Peer } from 'peerjs';
import type { DataConnection } from 'peerjs';
import type { ProtocolMessage } from './types';

export type PeerEvent = 'CONNECT' | 'DISCONNECT' | 'DATA' | 'SIGNALING_CHANGE';

export interface SignalingServerConfig {
    host: string;
    port?: number;
    path?: string;
    secure?: boolean;
    key?: string;
}

export interface PeerNetworkConfig {
    iceServers: RTCIceServer[];
    hasTurn: boolean;
    signaling?: SignalingServerConfig;
    allowCloudFallback: boolean;
}

export interface PeerInitializeOptions {
    forceCloudSignaling?: boolean;
    preserveConnections?: boolean;
}

export interface PeerConnectOptions {
    force?: boolean;
    timeoutMs?: number;
}

export interface PeerNetworkInfo {
    signalingHost: string;
    usingFallbackSignaling: boolean;
    hasTurn: boolean;
    iceServerCount: number;
}

type EventPayload<E extends PeerEvent> = E extends 'CONNECT' | 'DISCONNECT'
    ? string
    : E extends 'DATA'
    ? { peerId: string; data: ProtocolMessage }
    : E extends 'SIGNALING_CHANGE'
    ? PeerNetworkInfo
    : never;

type EventCallback<E extends PeerEvent> = (payload: EventPayload<E>) => void;

type PeerFactory = (id: string, options: Record<string, unknown>) => Peer;

const DEFAULT_STUN_SERVERS: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
];

const TURN_SCHEME_RE = /^turns?:/i;

const iceServerHasTurn = (server: RTCIceServer): boolean => {
    const urls = Array.isArray(server.urls) ? server.urls : [server.urls];
    return urls.some(u => typeof u === 'string' && TURN_SCHEME_RE.test(u.trim()));
};

const parseClientEnvSignaling = (): {
    signaling?: SignalingServerConfig;
    allowCloudFallback: boolean;
} => {
    const env = import.meta.env as Record<string, string | boolean | undefined> | undefined;
    const rawHost = typeof env?.VITE_PEER_HOST === 'string' ? env.VITE_PEER_HOST.trim() : '';
    const allowCloudFallback =
        String(env?.VITE_PEER_ALLOW_CLOUD_FALLBACK ?? 'true').toLowerCase() !== 'false';
    if (!rawHost) return { allowCloudFallback };

    const cleanHost = rawHost
        .replace(/^(https?|wss?):\/\//i, '')
        .replace(/\/.*$/, '')
        .split(':')[0]
        .trim();
    if (!cleanHost) return { allowCloudFallback };

    const secure = String(env?.VITE_PEER_SECURE ?? 'true').toLowerCase() !== 'false';
    const rawPort = typeof env?.VITE_PEER_PORT === 'string' ? env.VITE_PEER_PORT.trim() : '';
    const parsedPort = rawPort ? Number.parseInt(rawPort, 10) : NaN;
    const port =
        Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535
            ? parsedPort
            : secure
              ? 443
              : 80;
    const rawPath = (typeof env?.VITE_PEER_PATH === 'string' ? env.VITE_PEER_PATH.trim() : '') || '/';
    const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    const key = (typeof env?.VITE_PEER_KEY === 'string' ? env.VITE_PEER_KEY.trim() : '') || 'peerjs';

    return {
        signaling: { host: cleanHost, port, path, secure, key },
        allowCloudFallback
    };
};

export class PeerManager {
    private peer: Peer | null = null;
    private retiredPeers: Peer[] = [];
    private peerFactory: PeerFactory;
    private connections: Map<string, DataConnection> = new Map();
    private pendingConnects: Map<string, Promise<void>> = new Map();
    private connectRejectors: Map<string, (err: Error) => void> = new Map();
    private handlers: Map<PeerEvent, EventCallback<PeerEvent>[]> = new Map();
    private reconnectAttempts: number = 0;
    private maxReconnectAttempts: number = 5;
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private hostFailoverTimer: ReturnType<typeof setTimeout> | null = null;
    private initPromise: Promise<string> | null = null;
    private networkConfigPromise: Promise<PeerNetworkConfig> | null = null;
    private lastNetworkConfig: PeerNetworkConfig | null = null;
    private activeSignalingHost: string = '0.peerjs.com';
    private _usingFallbackSignaling: boolean = false;
    private _isDestroyed: boolean = false;
    public myId: string = '';
    public isHost: boolean = false;

    constructor(peerFactory?: PeerFactory) {
        this.peerFactory =
            peerFactory || ((id, options) => new Peer(id, options as ConstructorParameters<typeof Peer>[1]));
    }

    /**
     * Check whether the underlying PeerJS instance is initialized and ready
     */
    isReady(): boolean {
        return Boolean(this.peer && !this._isDestroyed && !this.peer.destroyed && this.myId);
    }

    isUsingFallbackSignaling(): boolean {
        return this._usingFallbackSignaling;
    }

    canFallbackToCloud(): boolean {
        return (
            this.activeSignalingHost !== '0.peerjs.com' &&
            (this.lastNetworkConfig?.allowCloudFallback ?? true)
        );
    }

    getNetworkInfo(): PeerNetworkInfo {
        return {
            signalingHost: this.activeSignalingHost,
            usingFallbackSignaling: this._usingFallbackSignaling,
            hasTurn: this.lastNetworkConfig?.hasTurn ?? false,
            iceServerCount: this.lastNetworkConfig?.iceServers.length ?? DEFAULT_STUN_SERVERS.length
        };
    }

    isSignalingDisconnected(): boolean {
        return !this.peer || this.peer.destroyed || Boolean(this.peer.disconnected);
    }

    hasOpenConnection(peerId?: string): boolean {
        if (peerId) {
            const conn = this.connections.get(peerId);
            return Boolean(conn && conn.open);
        }
        for (const conn of this.connections.values()) {
            if (conn.open) return true;
        }
        return false;
    }

    /**
     * Nudge signaling WebSocket reconnect immediately if socket dropped while browser tab slept.
     */
    ensureSignalingConnected(): boolean {
        if (!this.peer || this._isDestroyed || this.peer.destroyed) {
            return false;
        }
        if (this.peer.disconnected) {
            this.clearReconnectTimer();
            this.reconnectAttempts = 0;
            try {
                this.peer.reconnect();
            } catch (err) {
                console.warn('Signaling reconnect attempt failed:', err);
                this.attemptReconnection();
            }
            this.scheduleHostCloudFailover();
        }
        return true;
    }

    private clearReconnectTimer(): void {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }

    private clearHostFailoverTimer(): void {
        if (this.hostFailoverTimer) {
            clearTimeout(this.hostFailoverTimer);
            this.hostFailoverTimer = null;
        }
    }

    private scheduleHostCloudFailover(delayMs = 2500): void {
        if (this._isDestroyed || !this.isHost || !this.myId || !this.canFallbackToCloud()) {
            return;
        }
        if (this.hostFailoverTimer || this.initPromise) {
            return;
        }
        this.hostFailoverTimer = setTimeout(() => {
            this.hostFailoverTimer = null;
            if (
                this._isDestroyed ||
                !this.isHost ||
                !this.myId ||
                !this.canFallbackToCloud() ||
                !this.isSignalingDisconnected()
            ) {
                return;
            }
            console.warn(
                `Host signaling (${this.activeSignalingHost}) unreachable mid-game; activating PeerJS cloud standby...`
            );
            void this.initialize(this.myId, { forceCloudSignaling: true, preserveConnections: true }).catch(err => {
                console.warn('Host cloud failover failed:', err);
            });
        }, delayMs);
    }

    /**
     * Resolve STUN/TURN ICE servers and optional custom signaling config from /api/ice-servers with env fallback.
     */
    private resolveNetworkConfig(): Promise<PeerNetworkConfig> {
        if (this.networkConfigPromise) return this.networkConfigPromise;

        const fallbackIceServers: RTCIceServer[] = [...DEFAULT_STUN_SERVERS];
        const env = import.meta.env as Record<string, string | undefined> | undefined;
        const envTurnUrls = env?.VITE_TURN_URLS || env?.VITE_TURN_URL;
        if (envTurnUrls) {
            const urls = String(envTurnUrls).split(',').map(u => u.trim()).filter(Boolean);
            if (urls.length > 0) {
                fallbackIceServers.push({
                    urls: urls.length === 1 ? urls[0] : urls,
                    username: env?.VITE_TURN_USERNAME || undefined,
                    credential: env?.VITE_TURN_CREDENTIAL || undefined
                });
            }
        }
        const envSig = parseClientEnvSignaling();
        const fallbackConfig: PeerNetworkConfig = {
            iceServers: fallbackIceServers,
            hasTurn: fallbackIceServers.some(iceServerHasTurn),
            signaling: envSig.signaling,
            allowCloudFallback: envSig.allowCloudFallback
        };

        this.networkConfigPromise = (async () => {
            if (typeof fetch === 'undefined') {
                this.lastNetworkConfig = fallbackConfig;
                return fallbackConfig;
            }
            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 2500);
                const resp = await fetch('/api/ice-servers', {
                    signal: controller.signal
                });
                clearTimeout(timer);

                if (resp.ok) {
                    const data = (await resp.json()) as {
                        iceServers?: unknown;
                        signaling?: unknown;
                        allowCloudFallback?: unknown;
                    };
                    const iceServers =
                        Array.isArray(data.iceServers) && data.iceServers.length > 0
                            ? (data.iceServers as RTCIceServer[])
                            : fallbackIceServers;
                    const serverSignaling =
                        data.signaling &&
                        typeof data.signaling === 'object' &&
                        typeof (data.signaling as SignalingServerConfig).host === 'string'
                            ? (data.signaling as SignalingServerConfig)
                            : envSig.signaling;
                    const allowCloudFallback =
                        typeof data.allowCloudFallback === 'boolean'
                            ? data.allowCloudFallback
                            : envSig.allowCloudFallback;

                    const resolved: PeerNetworkConfig = {
                        iceServers,
                        hasTurn: iceServers.some(iceServerHasTurn),
                        signaling: serverSignaling,
                        allowCloudFallback
                    };
                    this.lastNetworkConfig = resolved;
                    return resolved;
                }
            } catch {
                // Fall back cleanly to default STUN + static env config
            }
            this.lastNetworkConfig = fallbackConfig;
            return fallbackConfig;
        })();

        return this.networkConfigPromise;
    }

    private attemptInitializeOnTarget(
        idToClaim: string,
        iceServers: RTCIceServer[],
        target: SignalingServerConfig | undefined,
        timeoutMs: number,
        preserveConnections = false
    ): Promise<string> {
        return new Promise((resolve, reject) => {
            if (this.peer) {
                if (preserveConnections && this.hasOpenConnection()) {
                    // Close dead signaling socket while leaving open P2P DataChannels uninterrupted
                    try {
                        if (typeof this.peer.disconnect === 'function') {
                            this.peer.disconnect();
                        }
                    } catch {
                        // Ignore disconnect errors on retired peer
                    }
                    this.retiredPeers.push(this.peer);
                } else {
                    try {
                        this.peer.destroy();
                    } catch {
                        // Ignore cleanup errors on re-init
                    }
                }
                this.peer = null;
            }
            this.clearReconnectTimer();
            this.clearHostFailoverTimer();

            const peerOptions: Record<string, unknown> = {
                debug: 1,
                config: {
                    iceServers,
                    iceCandidatePoolSize: 2
                },
                ...(target
                    ? {
                          host: target.host,
                          port: target.port ?? (target.secure === false ? 80 : 443),
                          path: target.path ?? '/',
                          secure: target.secure !== false,
                          key: target.key ?? 'peerjs'
                      }
                    : {})
            };

            const peer = this.peerFactory(idToClaim, peerOptions);
            this.peer = peer;
            let settled = false;

            const openTimer = setTimeout(() => {
                if (settled) return;
                settled = true;
                try {
                    peer.destroy();
                } catch {
                    // Ignore timeout cleanup failure
                }
                if (this.peer === peer) {
                    this.peer = null;
                }
                const timeoutErr = new Error(
                    `Signaling timeout after ${timeoutMs}ms (${target ? target.host : '0.peerjs.com'})`
                ) as Error & { type?: string };
                timeoutErr.type = 'server-error';
                reject(timeoutErr);
            }, timeoutMs);

            peer.on('open', (id: string) => {
                clearTimeout(openTimer);
                if (this.peer !== peer) return;
                this.myId = id;
                this.reconnectAttempts = 0;
                this.clearHostFailoverTimer();
                if (!settled) {
                    settled = true;
                    resolve(id);
                }
            });

            peer.on('connection', (conn: DataConnection) => {
                if (this.peer !== peer) return;
                this.handleConnection(conn);
            });

            peer.on('error', (err: unknown) => {
                console.error('Peer error:', err);
                const errType = (err as { type?: string } | null)?.type;
                if (!settled) {
                    clearTimeout(openTimer);
                    settled = true;
                    try {
                        peer.destroy();
                    } catch {
                        // Ignore cleanup error
                    }
                    if (this.peer === peer) {
                        this.peer = null;
                    }
                    reject(err instanceof Error ? err : new Error(String(err || 'Peer error')));
                    return;
                }

                if (
                    peer === this.peer &&
                    !this._isDestroyed &&
                    errType === 'peer-unavailable'
                ) {
                    const errMsg = err instanceof Error ? err.message : String(err || 'Peer unavailable');
                    const unavailableErr = new Error(errMsg) as Error & { type?: string };
                    unavailableErr.type = 'peer-unavailable';
                    for (const [targetId, rejectPending] of Array.from(this.connectRejectors.entries())) {
                        if (errMsg.includes(targetId) || this.connectRejectors.size === 1) {
                            rejectPending(unavailableErr);
                        }
                    }
                    return;
                }

                if (
                    peer === this.peer &&
                    !this._isDestroyed &&
                    (errType === 'network' || errType === 'server-error' || errType === 'socket-error')
                ) {
                    if (this.isHost && this.canFallbackToCloud()) {
                        this.scheduleHostCloudFailover(500);
                    } else {
                        this.attemptReconnection();
                    }
                }
            });

            peer.on('disconnected', () => {
                if (peer !== this.peer || this._isDestroyed) return;
                console.warn('Peer disconnected from signaling server. Attempting to reconnect...');
                this.attemptReconnection();
                if (this.isHost && this.canFallbackToCloud()) {
                    this.scheduleHostCloudFailover(2500);
                }
            });

            peer.on('close', () => {
                if (peer !== this.peer) return;
                console.warn('Peer signaling session closed');
                this.clearReconnectTimer();
            });
        });
    }

    /**
     * Initialize peer connection with optional host ID and automatic signaling failover.
     */
    initialize(hostId?: string, options?: PeerInitializeOptions): Promise<string> {
        const forceCloud = Boolean(options?.forceCloudSignaling);
        const preserveConnections = Boolean(options?.preserveConnections);
        if (
            this.isReady() &&
            (!hostId || hostId === this.myId) &&
            !(forceCloud && this.activeSignalingHost !== '0.peerjs.com')
        ) {
            this.ensureSignalingConnected();
            return Promise.resolve(this.myId);
        }
        if (this.initPromise) {
            return this.initPromise;
        }

        this._isDestroyed = false;

        this.initPromise = this.resolveNetworkConfig()
            .then(async (config) => {
                const idToClaim = hostId || this.generateShortId();
                const targets: Array<SignalingServerConfig | undefined> =
                    forceCloud || !config.signaling
                        ? [undefined]
                        : config.allowCloudFallback
                          ? [config.signaling, undefined]
                          : [config.signaling];

                let lastError: unknown = null;

                for (let idx = 0; idx < targets.length; idx++) {
                    const target = targets[idx];
                    const hasFallbackRemaining = idx < targets.length - 1;
                    const timeoutMs = hasFallbackRemaining ? 6000 : 10000;

                    try {
                        const openedId = await this.attemptInitializeOnTarget(
                            idToClaim,
                            config.iceServers,
                            target,
                            timeoutMs,
                            preserveConnections
                        );
                        const prevHost = this.activeSignalingHost;
                        const prevFallback = this._usingFallbackSignaling;
                        this.activeSignalingHost = target ? target.host : '0.peerjs.com';
                        this._usingFallbackSignaling = Boolean(config.signaling) && target === undefined;
                        if (
                            prevHost !== this.activeSignalingHost ||
                            prevFallback !== this._usingFallbackSignaling
                        ) {
                            this.emit('SIGNALING_CHANGE', this.getNetworkInfo());
                        }
                        return openedId;
                    } catch (err) {
                        lastError = err;
                        const errType = (err as { type?: string } | null)?.type;
                        // ID already taken means this signaling server IS up; let PeerContext rotate the ID
                        if (errType === 'unavailable-id' || !hasFallbackRemaining) {
                            throw err;
                        }
                        console.warn(
                            `Primary signaling server (${target?.host}) failed; falling back to PeerJS cloud`,
                            err
                        );
                    }
                }

                throw lastError instanceof Error ? lastError : new Error('Failed to initialize PeerJS signaling');
            })
            .finally(() => {
                this.initPromise = null;
            });

        return this.initPromise;
    }

    /**
     * Attempt to reconnect to signaling server
     */
    private attemptReconnection(): void {
        if (
            this._isDestroyed ||
            !this.peer ||
            this.peer.destroyed ||
            this.reconnectAttempts >= this.maxReconnectAttempts
        ) {
            return;
        }
        if (this.reconnectTimer) {
            return;
        }

        this.reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);

        console.log(`Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);

        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            if (this.peer && !this._isDestroyed && !this.peer.destroyed && this.peer.disconnected) {
                try {
                    this.peer.reconnect();
                } catch (err) {
                    console.warn('Peer reconnect threw:', err);
                }
            }
        }, delay);
    }

    /**
     * Generate a 5-character alphanumeric ID
     * @returns Random short ID
     */
    private generateShortId(): string {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let result = '';
        for (let i = 0; i < 5; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    /**
     * Connect to another peer, deduplicating in-flight dials and closing zombie sockets when forced.
     */
    connect(peerId: string, options?: PeerConnectOptions): Promise<void> {
        if (!this.peer || this.peer.destroyed) {
            return Promise.reject(new Error('Peer not initialized'));
        }

        const force = Boolean(options?.force);
        const timeoutMs = options?.timeoutMs ?? 8000;

        if (!force) {
            const existing = this.connections.get(peerId);
            if (existing && existing.open) {
                return Promise.resolve();
            }
            const inFlight = this.pendingConnects.get(peerId);
            if (inFlight) {
                return inFlight;
            }
        } else {
            const stale = this.connections.get(peerId);
            if (stale) {
                this.connections.delete(peerId);
                try {
                    stale.close();
                } catch {
                    // Ignore closing stale DataConnection
                }
            }
        }

        const connectPromise = new Promise<void>((resolve, reject) => {
            if (!this.peer || this.peer.destroyed) {
                reject(new Error('Peer not initialized'));
                return;
            }
            if (this.peer.disconnected) {
                this.ensureSignalingConnected();
            }

            const conn = this.peer.connect(peerId, { reliable: true });
            let settled = false;

            const cleanup = () => {
                clearTimeout(timeoutId);
                this.pendingConnects.delete(peerId);
                this.connectRejectors.delete(peerId);
            };

            this.connectRejectors.set(peerId, (err: Error) => {
                if (settled) return;
                settled = true;
                cleanup();
                try {
                    conn.close();
                } catch {
                    // Ignore cleanup error
                }
                reject(err);
            });

            const timeoutId = setTimeout(() => {
                if (settled) return;
                settled = true;
                cleanup();
                try {
                    conn.close();
                } catch {
                    // Ignore cleanup error
                }
                reject(new Error(`Connection attempt timed out (${Math.round(timeoutMs / 1000)}s)`));
            }, timeoutMs);

            const pc = (conn as DataConnection & { peerConnection?: RTCPeerConnection }).peerConnection;
            if (pc) {
                pc.addEventListener('iceconnectionstatechange', () => {
                    if (settled) return;
                    if (pc.iceConnectionState === 'failed') {
                        settled = true;
                        cleanup();
                        try {
                            conn.close();
                        } catch {
                            // Ignore cleanup error
                        }
                        reject(new Error('WebRTC ICE negotiation failed'));
                    }
                });
            }

            conn.on('open', () => {
                if (settled) return;
                settled = true;
                cleanup();
                this.handleConnection(conn);
                resolve();
            });

            conn.on('error', (err) => {
                if (settled) return;
                settled = true;
                cleanup();
                reject(err);
            });

            conn.on('close', () => {
                if (settled) return;
                settled = true;
                cleanup();
                reject(new Error('Peer connection closed before opening'));
            });
        });

        this.pendingConnects.set(peerId, connectPromise);
        return connectPromise;
    }

    /**
     * Handle incoming connection with improved error handling
     */
    private handleConnection(conn: DataConnection) {
        if (this._isDestroyed) return;

        console.log(`Connected to: ${conn.peer}`);
        const prev = this.connections.get(conn.peer);
        if (prev && prev !== conn) {
            try {
                prev.close();
            } catch {
                // Ignore closing superseded connection
            }
        }
        this.connections.set(conn.peer, conn);

        // Reset reconnection attempts on successful connection
        this.reconnectAttempts = 0;

        this.emit('CONNECT', conn.peer);

        conn.on('data', (data) => {
            if (this.connections.get(conn.peer) !== conn) return;
            try {
                this.emit('DATA', { peerId: conn.peer, data: data as ProtocolMessage });
            } catch (err) {
                console.error('Error processing data from peer:', conn.peer, err);
            }
        });

        conn.on('close', () => {
            if (this.connections.get(conn.peer) !== conn) return;
            console.log(`Connection closed: ${conn.peer}`);
            this.connections.delete(conn.peer);
            this.emit('DISCONNECT', conn.peer);
        });

        conn.on('error', (err) => {
            console.error(`Connection error with peer ${conn.peer}:`, err);
        });
    }

    /**
     * Broadcast message to all connected peers
     */
    broadcast(data: ProtocolMessage) {
        this.connections.forEach(conn => {
            if (conn.open) {
                conn.send(data);
            }
        });
    }

    /**
     * Send message to specific peer
     */
    send(peerId: string, data: ProtocolMessage) {
        const conn = this.connections.get(peerId);
        if (conn && conn.open) {
            conn.send(data);
        }
    }

    /**
     * Register event handler
     */
    on<E extends PeerEvent>(event: E, callback: EventCallback<E>) {
        const key = event as unknown as PeerEvent;
        if (!this.handlers.has(key)) {
            this.handlers.set(key, []);
        }
        const callbacks = this.handlers.get(key);
        if (callbacks) {
            callbacks.push(callback as unknown as EventCallback<PeerEvent>);
        }
    }

    /**
     * Unregister event handler
     */
    off<E extends PeerEvent>(event: E, callback: EventCallback<E>) {
        const key = event as unknown as PeerEvent;
        const callbacks = this.handlers.get(key);
        if (callbacks) {
            this.handlers.set(key, callbacks.filter(cb => cb !== callback as unknown as EventCallback<PeerEvent>));
        }
    }

    /**
     * Emit internal event
     */
    private emit<E extends PeerEvent>(event: E, payload: EventPayload<E>) {
        const callbacks = this.handlers.get(event as unknown as PeerEvent);
        callbacks?.forEach(cb => {
            (cb as EventCallback<E>)(payload);
        });
    }

    /**
     * Destroy the peer manager and clean up all resources
     */
    destroy(): void {
        this._isDestroyed = true;

        this.clearReconnectTimer();
        this.clearHostFailoverTimer();

        // Close all connections
        this.connections.forEach(conn => {
            try {
                conn.close();
            } catch (err) {
                console.warn('Error closing connection:', err);
            }
        });
        this.connections.clear();
        this.pendingConnects.clear();
        this.connectRejectors.clear();

        // Destroy retired peers and active peer
        this.retiredPeers.forEach(oldPeer => {
            try {
                oldPeer.destroy();
            } catch {
                // Ignore retired peer cleanup error
            }
        });
        this.retiredPeers = [];

        if (this.peer) {
            try {
                this.peer.destroy();
            } catch (err) {
                console.warn('Error destroying peer:', err);
            }
            this.peer = null;
        }

        // Clear handlers
        this.handlers.clear();

        // Reset state
        this.myId = '';
        this.isHost = false;
        this.reconnectAttempts = 0;
        this.activeSignalingHost = '0.peerjs.com';
        this._usingFallbackSignaling = false;
    }

    /**
     * Check if peer manager is destroyed
     */
    isDestroyed(): boolean {
        return this._isDestroyed;
    }
}

export const peerManager = new PeerManager();
