import { Peer } from 'peerjs';
import type { DataConnection } from 'peerjs';
import type { ProtocolMessage } from './types';

export type PeerEvent = 'CONNECT' | 'DISCONNECT' | 'DATA';

type EventPayload<E extends PeerEvent> = E extends 'CONNECT' | 'DISCONNECT'
    ? string
    : E extends 'DATA'
    ? { peerId: string; data: ProtocolMessage }
    : never;

type EventCallback<E extends PeerEvent> = (payload: EventPayload<E>) => void;

export class PeerManager {
    private peer: Peer | null = null;
    private connections: Map<string, DataConnection> = new Map();
    private handlers: Map<PeerEvent, EventCallback<PeerEvent>[]> = new Map();
    private reconnectAttempts: number = 0;
    private maxReconnectAttempts: number = 5;
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private initPromise: Promise<string> | null = null;
    private iceServersPromise: Promise<RTCIceServer[]> | null = null;
    private _isDestroyed: boolean = false;
    public myId: string = '';
    public isHost: boolean = false;

    constructor() {
        // Handlers initialized
    }

    /**
     * Check whether the underlying PeerJS instance is initialized and ready
     */
    isReady(): boolean {
        return Boolean(this.peer && !this._isDestroyed && this.myId);
    }

    /**
     * Resolve STUN + optional TURN ICE servers from /api/ice-servers with env fallback.
     */
    private resolveIceServers(): Promise<RTCIceServer[]> {
        if (this.iceServersPromise) return this.iceServersPromise;

        const fallbackServers: RTCIceServer[] = [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun.cloudflare.com:3478' }
        ];
        const envTurnUrls = import.meta.env?.VITE_TURN_URLS || import.meta.env?.VITE_TURN_URL;
        if (envTurnUrls) {
            const urls = String(envTurnUrls).split(',').map((u: string) => u.trim()).filter(Boolean);
            if (urls.length > 0) {
                fallbackServers.push({
                    urls: urls.length === 1 ? urls[0] : urls,
                    username: import.meta.env?.VITE_TURN_USERNAME || undefined,
                    credential: import.meta.env?.VITE_TURN_CREDENTIAL || undefined
                });
            }
        }

        this.iceServersPromise = (async () => {
            if (typeof fetch === 'undefined') return fallbackServers;
            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 2500);
                const resp = await fetch('/api/ice-servers', {
                    cache: 'no-store',
                    signal: controller.signal
                });
                clearTimeout(timer);

                if (resp.ok) {
                    const data = (await resp.json()) as { iceServers?: unknown };
                    if (Array.isArray(data.iceServers) && data.iceServers.length > 0) {
                        return data.iceServers as RTCIceServer[];
                    }
                }
            } catch {
                // Fall back cleanly to default STUN + static env TURN
            }
            return fallbackServers;
        })();

        return this.iceServersPromise;
    }

    /**
     * Initialize peer connection with optional host ID
     * @param hostId - Optional ID to claim (for host mode)
     * @returns Promise resolving to the peer ID
     */
    initialize(hostId?: string): Promise<string> {
        if (this.isReady() && (!hostId || hostId === this.myId)) {
            return Promise.resolve(this.myId);
        }
        if (this.initPromise) {
            return this.initPromise;
        }

        this._isDestroyed = false;

        this.initPromise = this.resolveIceServers().then((iceServers) => new Promise((resolve, reject) => {
            if (this.peer) {
                try {
                    this.peer.destroy();
                } catch {
                    // Ignore cleanup errors on re-init
                }
                this.peer = null;
            }

            const idToClaim = hostId || this.generateShortId();
            let settled = false;

            const peer = new Peer(idToClaim, {
                debug: 1,
                config: { iceServers }
            });
            this.peer = peer;

            peer.on('open', (id) => {
                this.myId = id;
                this.reconnectAttempts = 0;
                if (!settled) {
                    settled = true;
                    this.initPromise = null;
                    resolve(id);
                }
            });

            peer.on('connection', (conn) => {
                this.handleConnection(conn);
            });

            peer.on('error', (err) => {
                console.error('Peer error:', err);
                if (!settled) {
                    settled = true;
                    this.initPromise = null;
                    reject(err);
                }
            });

            // Keep alive logic with improved reconnection
            peer.on('disconnected', () => {
                console.warn('Peer disconnected from signaling server. Attempting to reconnect...');
                this.attemptReconnection();
            });

            peer.on('close', () => {
                console.warn('Peer connection closed');
                this.attemptReconnection();
            });
        }));

        return this.initPromise;
    }

    /**
     * Attempt to reconnect to signaling server
     */
    private attemptReconnection(): void {
        if (this._isDestroyed || this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached or peer manager destroyed');
            return;
        }

        this.reconnectAttempts++;
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000); // Exponential backoff

        console.log(`Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);

        this.reconnectTimer = setTimeout(() => {
            if (this.peer && !this._isDestroyed) {
                this.peer.reconnect();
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
     * Connect to another peer
     * @param peerId - ID of peer to connect to
     */
    connect(peerId: string): Promise<void> {
        if (!this.peer) throw new Error("Peer not initialized");

        const existing = this.connections.get(peerId);
        if (existing && existing.open) {
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            const conn = this.peer!.connect(peerId);

            // Timeout to prevent hanging forever
            const timeoutId = setTimeout(() => {
                conn.close();
                reject(new Error("Connection attempt timed out (5s)"));
            }, 5000);

            conn.on('open', () => {
                clearTimeout(timeoutId);
                this.handleConnection(conn);
                resolve();
            });

            conn.on('error', (err) => {
                clearTimeout(timeoutId);
                reject(err);
            });
        });
    }

    /**
     * Handle incoming connection with improved error handling
     */
    private handleConnection(conn: DataConnection) {
        if (this._isDestroyed) return;

        console.log(`Connected to: ${conn.peer}`);
        this.connections.set(conn.peer, conn);

        // Reset reconnection attempts on successful connection
        this.reconnectAttempts = 0;

        this.emit('CONNECT', conn.peer);

        conn.on('data', (data) => {
            try {
                this.emit('DATA', { peerId: conn.peer, data: data as ProtocolMessage });
            } catch (err) {
                console.error('Error processing data from peer:', conn.peer, err);
            }
        });

        conn.on('close', () => {
            console.log(`Connection closed: ${conn.peer}`);
            this.connections.delete(conn.peer);
            this.emit('DISCONNECT', conn.peer);
        });

        conn.on('error', (err) => {
            console.error(`Connection error with peer ${conn.peer}:`, err);
            // Don't emit disconnect here as close event will handle it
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

        // Clear reconnect timer
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }

        // Close all connections
        this.connections.forEach(conn => {
            try {
                conn.close();
            } catch (err) {
                console.warn('Error closing connection:', err);
            }
        });
        this.connections.clear();

        // Destroy peer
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
    }

    /**
     * Check if peer manager is destroyed
     */
    isDestroyed(): boolean {
        return this._isDestroyed;
    }
}

export const peerManager = new PeerManager();
