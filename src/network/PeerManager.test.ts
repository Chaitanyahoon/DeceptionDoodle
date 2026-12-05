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

    constructor(peer: string) {
        super();
        this.peer = peer;
    }

    close(): void {
        this.closedCount += 1;
        this.open = false;
    }

    send(): void {
        // no-op for unit tests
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
});
