import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Peer } from 'peerjs';
import { PeerManager } from './PeerManager';

type Listener = (...args: unknown[]) => void;

class FakeEmitter {
    private listeners = new Map<string, Listener[]>();

    on(event: string, fn: Listener): this {
        const list = this.listeners.get(event) || [];
        list.push(fn);
        this.listeners.set(event, list);
        return this;
    }

    emit(event: string, ...args: unknown[]): void {
        for (const fn of this.listeners.get(event) || []) {
            fn(...args);
        }
    }
}

class FakeDataConnection extends FakeEmitter {
    public open = false;
    public peer: string;
    public closedCount = 0;
    public sent: unknown[] = [];

    constructor(peer: string) {
        super();
        this.peer = peer;
    }

    close(): void {
        this.closedCount += 1;
        this.open = false;
    }

    send(data: unknown): void {
        this.sent.push(data);
    }
}

class FakePeer extends FakeEmitter {
    public destroyed = false;
    public disconnected = false;
    public reconnectCalls = 0;
    public connectCalls: FakeDataConnection[] = [];
    public id: string;
    public options: Record<string, unknown>;

    constructor(id: string, options: Record<string, unknown>) {
        super();
        this.id = id;
        this.options = options;
    }

    reconnect(): void {
        this.reconnectCalls += 1;
    }

    destroy(): void {
        this.destroyed = true;
    }

    connect(peerId: string): FakeDataConnection {
        const conn = new FakeDataConnection(peerId);
        this.connectCalls.push(conn);
        return conn;
    }
}

describe('PeerManager', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    test('falls back to 0.peerjs.com when custom signaling server fails', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => ({
                iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'turn:relay.example.com:3478' }],
                signaling: { host: 'sleepy-peer.onrender.com', port: 443, path: '/myapp', secure: true, key: 'peerjs' },
                allowCloudFallback: true
            })
        } as Response);

        const createdPeers: FakePeer[] = [];
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            createdPeers.push(fake);
            queueMicrotask(() => {
                if (options.host === 'sleepy-peer.onrender.com') {
                    const err = new Error('Socket failed') as Error & { type?: string };
                    err.type = 'server-error';
                    fake.emit('error', err);
                } else {
                    fake.emit('open', id);
                }
            });
            return fake as unknown as Peer;
        });

        const openedId = await manager.initialize('ROOM1');
        expect(openedId).toBe('ROOM1');
        expect(createdPeers).toHaveLength(2);
        expect(createdPeers[0].options.host).toBe('sleepy-peer.onrender.com');
        expect(createdPeers[1].options.host).toBeUndefined();
        expect(manager.isUsingFallbackSignaling()).toBe(true);
        expect(manager.getNetworkInfo()).toEqual({
            signalingHost: '0.peerjs.com',
            usingFallbackSignaling: true,
            hasTurn: true,
            iceServerCount: 2
        });

        manager.destroy();
    });

    test('propagates unavailable-id without switching signaling server', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => ({
                iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }],
                signaling: { host: 'custom-peer.onrender.com', port: 443, path: '/', secure: true, key: 'peerjs' },
                allowCloudFallback: true
            })
        } as Response);

        const createdPeers: FakePeer[] = [];
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            createdPeers.push(fake);
            queueMicrotask(() => {
                const err = new Error('ID already taken') as Error & { type?: string };
                err.type = 'unavailable-id';
                fake.emit('error', err);
            });
            return fake as unknown as Peer;
        });

        await expect(manager.initialize('TAKEN')).rejects.toThrow('ID already taken');
        expect(createdPeers).toHaveLength(1);
        manager.destroy();
    });

    test('deduplicates concurrent connect calls and closes stale channel when forced', async () => {
        vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

        let activePeer: FakePeer | null = null;
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            activePeer = fake;
            queueMicrotask(() => fake.emit('open', id));
            return fake as unknown as Peer;
        });

        await manager.initialize('GUEST1');

        const p1 = manager.connect('HOST1');
        const p2 = manager.connect('HOST1');
        expect(activePeer!.connectCalls).toHaveLength(1);

        const firstConn = activePeer!.connectCalls[0];
        firstConn.open = true;
        firstConn.emit('open');
        await Promise.all([p1, p2]);

        // Forced reconnect tears down the stale open channel before dialing again
        const pForce = manager.connect('HOST1', { force: true });
        expect(firstConn.closedCount).toBe(1);
        expect(activePeer!.connectCalls).toHaveLength(2);
        const secondConn = activePeer!.connectCalls[1];
        secondConn.open = true;
        secondConn.emit('open');
        await pForce;

        // ensureSignalingConnected wakes disconnected peer but skips destroyed peer
        activePeer!.disconnected = true;
        expect(manager.ensureSignalingConnected()).toBe(true);
        expect(activePeer!.reconnectCalls).toBe(1);

        activePeer!.destroyed = true;
        expect(manager.ensureSignalingConnected()).toBe(false);

        manager.destroy();
    });

    test('fails over to 0.peerjs.com when Render signaling hangs past 6s timeout', async () => {
        vi.useFakeTimers();
        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => ({
                iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }],
                signaling: { host: 'sleeping-render.onrender.com', port: 443, path: '/', secure: true, key: 'peerjs' },
                allowCloudFallback: true
            })
        } as Response);

        const createdPeers: FakePeer[] = [];
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            createdPeers.push(fake);
            if (!options.host) {
                queueMicrotask(() => fake.emit('open', id));
            }
            return fake as unknown as Peer;
        });

        const initPromise = manager.initialize('HOST9');
        await vi.advanceTimersByTimeAsync(6050);
        const openedId = await initPromise;

        expect(openedId).toBe('HOST9');
        expect(createdPeers).toHaveLength(2);
        expect(createdPeers[0].options.host).toBe('sleeping-render.onrender.com');
        expect(createdPeers[0].destroyed).toBe(true);
        expect(createdPeers[1].options.host).toBeUndefined();
        expect(manager.isUsingFallbackSignaling()).toBe(true);

        vi.useRealTimers();
        manager.destroy();
    });

    test('rejects peer-unavailable quickly and switches to PeerJS cloud cleanly', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => ({
                iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }],
                signaling: { host: 'awake-render.onrender.com', port: 443, path: '/', secure: true, key: 'peerjs' },
                allowCloudFallback: true
            })
        } as Response);

        const createdPeers: FakePeer[] = [];
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            createdPeers.push(fake);
            queueMicrotask(() => fake.emit('open', id));
            return fake as unknown as Peer;
        });

        await manager.initialize('GUEST9');
        expect(manager.canFallbackToCloud()).toBe(true);

        const pendingConnect = manager.connect('ROOM1');
        const renderPeer = createdPeers[0];
        const err = new Error('Could not connect to peer ROOM1') as Error & { type?: string };
        err.type = 'peer-unavailable';
        renderPeer.emit('error', err);

        await expect(pendingConnect).rejects.toThrow('Could not connect to peer ROOM1');

        await manager.initialize('GUEST9', { forceCloudSignaling: true });
        expect(manager.getNetworkInfo().signalingHost).toBe('0.peerjs.com');

        const cloudConnect = manager.connect('ROOM1');
        const cloudConn = createdPeers[1].connectCalls[0];
        cloudConn.open = true;
        cloudConn.emit('open');
        await expect(cloudConnect).resolves.toBeUndefined();

        manager.destroy();
    });

    test('relays live STROKE_BATCH packets across 10 connected players', async () => {
        vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

        let hostPeer: FakePeer | null = null;
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            hostPeer = fake;
            queueMicrotask(() => fake.emit('open', id));
            return fake as unknown as Peer;
        });

        await manager.initialize('HOST10');
        manager.isHost = true;

        const remoteConns: FakeDataConnection[] = [];
        for (let i = 2; i <= 10; i++) {
            const conn = new FakeDataConnection(`PLAYER_${i}`);
            conn.open = true;
            hostPeer!.emit('connection', conn);
            remoteConns.push(conn);
        }

        const sampleBatch = {
            type: 'STROKE_BATCH' as const,
            payload: {
                strokes: [{ x: 120, y: 240, lastX: 100, lastY: 200, color: '#000000', size: 6, isEraser: false }],
                timestamp: 123456
            }
        };

        // Relay from active drawer PLAYER_2 to the other 8 remote players (all 10 screens stay in sync)
        remoteConns
            .filter(conn => conn.peer !== 'PLAYER_2')
            .forEach(conn => manager.send(conn.peer, sampleBatch));

        const delivered = remoteConns.filter(conn => conn.peer !== 'PLAYER_2');
        expect(delivered).toHaveLength(8);
        delivered.forEach(conn => {
            expect(conn.sent).toEqual([sampleBatch]);
        });
        expect(remoteConns.find(c => c.peer === 'PLAYER_2')?.sent).toEqual([]);

        manager.destroy();
    });

    test('host fails over to 0.peerjs.com when Render drops mid-game while preserving active DataChannels', async () => {
        vi.useFakeTimers();
        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => ({
                iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }],
                signaling: { host: 'sleepy-render.onrender.com', port: 443, path: '/', secure: true, key: 'peerjs' },
                allowCloudFallback: true
            })
        } as Response);

        const createdPeers: FakePeer[] = [];
        const disconnectCalls: FakePeer[] = [];
        const manager = new PeerManager((id, options) => {
            const fake = new FakePeer(id, options);
            (fake as unknown as { disconnect?: () => void }).disconnect = () => {
                fake.disconnected = true;
                disconnectCalls.push(fake);
            };
            createdPeers.push(fake);
            queueMicrotask(() => fake.emit('open', id));
            return fake as unknown as Peer;
        });

        await manager.initialize('HOST_MID');
        manager.isHost = true;

        const liveConn = new FakeDataConnection('PLAYER_1');
        liveConn.open = true;
        createdPeers[0].emit('connection', liveConn);
        expect(manager.hasOpenConnection('PLAYER_1')).toBe(true);

        const signalingChanges: Array<{ signalingHost: string; usingFallbackSignaling: boolean }> = [];
        manager.on('SIGNALING_CHANGE', (info) => {
            signalingChanges.push({
                signalingHost: info.signalingHost,
                usingFallbackSignaling: info.usingFallbackSignaling
            });
        });

        // Simulate Render WebSocket dropping mid-game
        createdPeers[0].disconnected = true;
        createdPeers[0].emit('disconnected');
        expect(manager.isSignalingDisconnected()).toBe(true);

        await vi.advanceTimersByTimeAsync(2600);

        expect(createdPeers).toHaveLength(2);
        expect(createdPeers[1].id).toBe('HOST_MID');
        expect(createdPeers[1].options.host).toBeUndefined();
        expect(createdPeers[0].destroyed).toBe(false);
        expect(disconnectCalls).toContain(createdPeers[0]);
        expect(liveConn.closedCount).toBe(0);
        expect(manager.hasOpenConnection('PLAYER_1')).toBe(true);
        expect(manager.isUsingFallbackSignaling()).toBe(true);
        expect(signalingChanges).toEqual([{ signalingHost: '0.peerjs.com', usingFallbackSignaling: true }]);

        // Reconnecting/late-joining guest reaches Host via standby cloud Peer
        const cloudGuest = new FakeDataConnection('PLAYER_2');
        cloudGuest.open = true;
        createdPeers[1].emit('connection', cloudGuest);
        expect(manager.hasOpenConnection('PLAYER_2')).toBe(true);

        vi.useRealTimers();
        manager.destroy();
    });
});
