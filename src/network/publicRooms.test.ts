import { afterEach, describe, expect, test, vi } from 'vitest';
import { createRoomsStore } from '../../api/rooms';
import { pickQuickPlayRoom } from '../utils/publicRooms';

describe('Public Rooms store & Quick Play', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    test('lists LOBBY rooms before PLAYING, hides hostToken, and expires stale entries', async () => {
        const store = createRoomsStore({}, new Map());
        const t0 = 1_000_000;

        await store.upsert(
            {
                roomId: 'LIVE1',
                hostToken: 'host-token-live-1',
                hostName: 'Alice',
                gameMode: 'FAKE_ARTIST',
                category: 'Food',
                playerCount: 4,
                maxPlayers: 16,
                spectatorCount: 1,
                currentState: 'PLAYING',
                round: 2,
                totalRounds: 3
            },
            t0
        );

        await store.upsert(
            {
                roomId: 'LOBBY1',
                hostToken: 'host-token-lobby-1',
                hostName: 'Bob',
                gameMode: 'CLASSIC',
                category: 'Mix',
                playerCount: 2,
                maxPlayers: 16,
                spectatorCount: 0,
                currentState: 'LOBBY',
                round: 1,
                totalRounds: 3,
                sigCloud: true
            },
            t0 + 100
        );

        const active = await store.list(t0 + 5_000);
        expect(active.sharedStore).toBe(false);
        expect(active.rooms.map(r => r.roomId)).toEqual(['LOBBY1', 'LIVE1']);
        expect('hostToken' in (active.rooms[0] as unknown as Record<string, unknown>)).toBe(false);
        expect(active.rooms[0].sigCloud).toBe(true);

        // After 55s TTL, stale rooms are automatically pruned
        const expired = await store.list(t0 + 60_000);
        expect(expired.rooms).toEqual([]);
    });

    test('protects room updates and deletes using hostToken ownership', async () => {
        const store = createRoomsStore({}, new Map());
        await store.upsert({
            roomId: 'ROOM9',
            hostToken: 'secret-token-a',
            hostName: 'HostA',
            gameMode: 'CLASSIC',
            category: 'Mix',
            playerCount: 1,
            maxPlayers: 16,
            spectatorCount: 0,
            currentState: 'LOBBY',
            round: 1,
            totalRounds: 3
        });

        const hijackUpsert = await store.upsert({
            roomId: 'ROOM9',
            hostToken: 'wrong-token-b',
            hostName: 'Mallory'
        });
        expect(hijackUpsert.status).toBe(403);

        const hijackDelete = await store.remove('ROOM9', 'wrong-token-b');
        expect(hijackDelete.status).toBe(403);

        const validDelete = await store.remove('ROOM9', 'secret-token-a');
        expect(validDelete.status).toBe(200);
        expect((await store.list()).rooms).toEqual([]);
    });

    test('uses Redis REST pipeline cleanly when UPSTASH_REDIS_REST_* env vars exist', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => [{ result: 'OK' }, { result: 1 }]
        } as Response);

        const store = createRoomsStore({
            UPSTASH_REDIS_REST_URL: 'https://redis.upstash.example/',
            UPSTASH_REDIS_REST_TOKEN: 'tok-xyz'
        });

        const res = await store.upsert({
            roomId: 'PUB77',
            hostToken: 'secret-host-77',
            hostName: 'CloudHost',
            gameMode: 'CLASSIC',
            category: 'Animals',
            playerCount: 3,
            maxPlayers: 16,
            spectatorCount: 0,
            currentState: 'LOBBY',
            round: 1,
            totalRounds: 3
        });

        expect(res.status).toBe(200);
        expect(res.body.sharedStore).toBe(true);
        expect(fetchMock).toHaveBeenCalledWith(
            'https://redis.upstash.example/pipeline',
            expect.objectContaining({ method: 'POST' })
        );
    });

    test('pickQuickPlayRoom chooses fullest open LOBBY before live PLAYING room', () => {
        const selected = pickQuickPlayRoom([
            {
                roomId: 'LIVE',
                hostName: 'Active',
                gameMode: 'FAKE_ARTIST',
                category: 'Mix',
                playerCount: 5,
                maxPlayers: 16,
                spectatorCount: 0,
                currentState: 'PLAYING',
                round: 1,
                totalRounds: 3,
                updatedAt: 300
            },
            {
                roomId: 'SMALL',
                hostName: 'Small',
                gameMode: 'CLASSIC',
                category: 'Mix',
                playerCount: 1,
                maxPlayers: 16,
                spectatorCount: 0,
                currentState: 'LOBBY',
                round: 1,
                totalRounds: 3,
                updatedAt: 200
            },
            {
                roomId: 'BUSY',
                hostName: 'Busy',
                gameMode: 'CLASSIC',
                category: 'Mix',
                playerCount: 4,
                maxPlayers: 16,
                spectatorCount: 0,
                currentState: 'LOBBY',
                round: 1,
                totalRounds: 3,
                updatedAt: 100
            }
        ]);

        expect(selected?.roomId).toBe('BUSY');
    });

    test('rate-limits rapid POST floods per IP and bounds directory capacity', async () => {
        const store = createRoomsStore({}, new Map(), new Map());
        const t0 = 2_000_000;

        // Same IP saturates the 30/min write budget cleanly with HTTP 429
        for (let i = 0; i < 30; i++) {
            const res = await store.upsert(
                { roomId: 'RATE1', hostToken: 'host-token-rate-1', hostName: 'SpamHost' },
                t0 + i * 100,
                '203.0.113.10'
            );
            expect(res.status).toBe(200);
        }

        const throttled = await store.upsert(
            { roomId: 'RATE1', hostToken: 'host-token-rate-1', hostName: 'SpamHost' },
            t0 + 4_000,
            '203.0.113.10'
        );
        expect(throttled.status).toBe(429);

        // Another IP is unaffected until total directory hits MAX_STORED_ROOMS (200)
        for (let i = 1; i <= 199; i++) {
            const res = await store.upsert(
                { roomId: `RM${i}`, hostToken: `tok-room-${i}-1234`, hostName: `Host${i}` },
                t0 + i,
                `198.51.100.${i % 250}`
            );
            expect(res.status).toBe(200);
        }

        const overCapacity = await store.upsert(
            { roomId: 'RM999', hostToken: 'tok-room-999-1234', hostName: 'Overflow' },
            t0 + 500,
            '192.0.2.55'
        );
        expect(overCapacity.status).toBe(429);

        // Existing room heartbeats still succeed even when directory is full
        const existingHeartbeat = await store.upsert(
            { roomId: 'RATE1', hostToken: 'host-token-rate-1', hostName: 'SpamHost', playerCount: 5 },
            t0 + 600,
            '192.0.2.99'
        );
        expect(existingHeartbeat.status).toBe(200);
    });
});
