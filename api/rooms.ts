import type { IncomingMessage, ServerResponse } from 'node:http';

export interface PublicRoomListing {
    roomId: string;
    hostName: string;
    gameMode: 'CLASSIC' | 'FAKE_ARTIST';
    category: string;
    playerCount: number;
    maxPlayers: number;
    spectatorCount: number;
    currentState: 'LOBBY' | 'PLAYING';
    round: number;
    totalRounds: number;
    sigCloud?: boolean;
    updatedAt: number;
}

interface StoredPublicRoom extends PublicRoomListing {
    hostToken: string;
}

const ROOM_TTL_MS = 55_000;
const ROOM_TTL_SEC = 55;
const MAX_LISTED_ROOMS = 25;
const MAX_STORED_ROOMS = 200;
const RATE_WINDOW_MS = 60_000;
const MAX_WRITES_PER_IP = 30;
const MAX_TRACKED_IPS = 1000;
const MAX_BODY_BYTES = 16 * 1024;
const INDEX_KEY = 'dd:pubrooms';
const roomKey = (roomId: string) => `dd:pubroom:${roomId}`;

const memoryRooms = new Map<string, StoredPublicRoom>();
const memoryWriteRates = new Map<string, number[]>();

const sanitizeRoomId = (raw: unknown): string => {
    if (typeof raw !== 'string') return '';
    return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
};

const sanitizeText = (raw: unknown, maxLen: number, fallback: string): string => {
    if (typeof raw !== 'string') return fallback;
    const clean = raw.trim().replace(/\s+/g, ' ').slice(0, maxLen);
    return clean || fallback;
};

const clampInt = (raw: unknown, min: number, max: number, fallback: number): number => {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(raw)));
};

const toPublicListing = (stored: StoredPublicRoom): PublicRoomListing => ({
    roomId: stored.roomId,
    hostName: stored.hostName,
    gameMode: stored.gameMode,
    category: stored.category,
    playerCount: stored.playerCount,
    maxPlayers: stored.maxPlayers,
    spectatorCount: stored.spectatorCount,
    currentState: stored.currentState,
    round: stored.round,
    totalRounds: stored.totalRounds,
    ...(stored.sigCloud ? { sigCloud: true } : {}),
    updatedAt: stored.updatedAt
});

const sortListings = (rooms: PublicRoomListing[]): PublicRoomListing[] =>
    [...rooms]
        .sort((a, b) => {
            if (a.currentState !== b.currentState) {
                return a.currentState === 'LOBBY' ? -1 : 1;
            }
            return b.updatedAt - a.updatedAt;
        })
        .slice(0, MAX_LISTED_ROOMS);

const getRedisCreds = (
    env: Record<string, string | undefined> = process.env
): { url: string; token: string } | null => {
    const url = (env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
    const token = (env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN || '').trim();
    if (!url || !token) return null;
    return { url, token };
};

const runRedisPipeline = async (
    creds: { url: string; token: string },
    commands: Array<Array<string | number>>
): Promise<Array<{ result?: unknown; error?: string }>> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
        const resp = await fetch(`${creds.url}/pipeline`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${creds.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(commands),
            signal: controller.signal
        });
        if (!resp.ok) {
            throw new Error(`Redis REST HTTP ${resp.status}`);
        }
        return (await resp.json()) as Array<{ result?: unknown; error?: string }>;
    } finally {
        clearTimeout(timer);
    }
};

const parseStoredRoom = (raw: unknown): StoredPublicRoom | null => {
    try {
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!obj || typeof obj !== 'object') return null;
        const rec = obj as Record<string, unknown>;
        const roomId = sanitizeRoomId(rec.roomId);
        if (!roomId || typeof rec.hostToken !== 'string') return null;
        return {
            roomId,
            hostToken: rec.hostToken,
            hostName: sanitizeText(rec.hostName, 20, 'Host'),
            gameMode: rec.gameMode === 'FAKE_ARTIST' ? 'FAKE_ARTIST' : 'CLASSIC',
            category: sanitizeText(rec.category, 24, 'Mix'),
            playerCount: clampInt(rec.playerCount, 1, 16, 1),
            maxPlayers: clampInt(rec.maxPlayers, 2, 16, 16),
            spectatorCount: clampInt(rec.spectatorCount, 0, 24, 0),
            currentState: rec.currentState === 'PLAYING' ? 'PLAYING' : 'LOBBY',
            round: clampInt(rec.round, 1, 20, 1),
            totalRounds: clampInt(rec.totalRounds, 1, 20, 3),
            sigCloud: rec.sigCloud === true,
            updatedAt: typeof rec.updatedAt === 'number' ? rec.updatedAt : Date.now()
        };
    } catch {
        return null;
    }
};

export interface RoomsStore {
    list: (now?: number) => Promise<{ rooms: PublicRoomListing[]; sharedStore: boolean }>;
    upsert: (
        body: Record<string, unknown>,
        now?: number,
        clientIp?: string
    ) => Promise<{ status: number; body: Record<string, unknown> }>;
    remove: (roomId: string, hostToken: string) => Promise<{ status: number; body: Record<string, unknown> }>;
}

export const createRoomsStore = (
    env: Record<string, string | undefined> = process.env,
    localMap: Map<string, StoredPublicRoom> = memoryRooms,
    localRateMap: Map<string, number[]> = memoryWriteRates
): RoomsStore => {
    const pruneMemory = (now: number) => {
        for (const [id, entry] of localMap.entries()) {
            if (now - entry.updatedAt > ROOM_TTL_MS) {
                localMap.delete(id);
            }
        }
    };

    const consumeRateBudget = (clientIp: string | undefined, now: number): boolean => {
        if (!clientIp) return true;
        const cutoff = now - RATE_WINDOW_MS;
        if (localRateMap.size >= MAX_TRACKED_IPS) {
            for (const [ip, stamps] of localRateMap.entries()) {
                if (stamps.length === 0 || stamps[stamps.length - 1] <= cutoff) {
                    localRateMap.delete(ip);
                }
            }
            if (localRateMap.size >= MAX_TRACKED_IPS) {
                const oldestKey = localRateMap.keys().next().value;
                if (oldestKey !== undefined) localRateMap.delete(oldestKey);
            }
        }

        const recent = (localRateMap.get(clientIp) || []).filter(ts => ts > cutoff);
        if (recent.length >= MAX_WRITES_PER_IP) {
            localRateMap.set(clientIp, recent);
            return false;
        }
        recent.push(now);
        localRateMap.set(clientIp, recent);
        return true;
    };

    const list: RoomsStore['list'] = async (now = Date.now()) => {
        const redis = getRedisCreds(env);
        if (redis) {
            try {
                const membersRes = await runRedisPipeline(redis, [['SMEMBERS', INDEX_KEY]]);
                const ids = Array.isArray(membersRes[0]?.result)
                    ? (membersRes[0].result as unknown[]).map(sanitizeRoomId).filter(Boolean)
                    : [];
                if (ids.length === 0) return { rooms: [], sharedStore: true };

                const getCmds = ids.map(id => ['GET', roomKey(id)]);
                const valuesRes = await runRedisPipeline(redis, getCmds);
                const listings: PublicRoomListing[] = [];
                const expiredIds: string[] = [];

                ids.forEach((id, idx) => {
                    const parsed = parseStoredRoom(valuesRes[idx]?.result);
                    if (!parsed || now - parsed.updatedAt > ROOM_TTL_MS) {
                        expiredIds.push(id);
                    } else {
                        listings.push(toPublicListing(parsed));
                    }
                });

                if (expiredIds.length > 0) {
                    void runRedisPipeline(redis, [['SREM', INDEX_KEY, ...expiredIds]]).catch(() => {});
                }
                return { rooms: sortListings(listings), sharedStore: true };
            } catch {
                // Fall back cleanly to local memory map if Redis endpoint is unreachable
            }
        }

        pruneMemory(now);
        const listings = Array.from(localMap.values()).map(toPublicListing);
        return { rooms: sortListings(listings), sharedStore: false };
    };

    const remove: RoomsStore['remove'] = async (rawRoomId, rawToken) => {
        const roomId = sanitizeRoomId(rawRoomId);
        const hostToken = typeof rawToken === 'string' ? rawToken.trim() : '';
        if (!roomId || hostToken.length < 8) {
            return { status: 400, body: { error: 'roomId and hostToken are required' } };
        }

        const redis = getRedisCreds(env);
        if (redis) {
            try {
                const existingRes = await runRedisPipeline(redis, [['GET', roomKey(roomId)]]);
                const existing = parseStoredRoom(existingRes[0]?.result);
                if (existing && existing.hostToken !== hostToken) {
                    return { status: 403, body: { error: 'Forbidden' } };
                }
                await runRedisPipeline(redis, [
                    ['DEL', roomKey(roomId)],
                    ['SREM', INDEX_KEY, roomId]
                ]);
                return { status: 200, body: { ok: true, removed: true } };
            } catch {
                // Fall back to memory map
            }
        }

        const existing = localMap.get(roomId);
        if (existing && existing.hostToken !== hostToken) {
            return { status: 403, body: { error: 'Forbidden' } };
        }
        localMap.delete(roomId);
        return { status: 200, body: { ok: true, removed: true } };
    };

    const upsert: RoomsStore['upsert'] = async (body, now = Date.now(), clientIp?: string) => {
        if (body.action === 'delete') {
            return remove(
                typeof body.roomId === 'string' ? body.roomId : '',
                typeof body.hostToken === 'string' ? body.hostToken : ''
            );
        }

        if (!consumeRateBudget(clientIp, now)) {
            return {
                status: 429,
                body: { error: 'Too many room updates. Please wait a moment and try again.' }
            };
        }

        const roomId = sanitizeRoomId(body.roomId);
        const hostToken = typeof body.hostToken === 'string' ? body.hostToken.trim().slice(0, 64) : '';
        if (!roomId || hostToken.length < 8) {
            return { status: 400, body: { error: 'roomId and valid hostToken are required' } };
        }

        const entry: StoredPublicRoom = {
            roomId,
            hostToken,
            hostName: sanitizeText(body.hostName, 20, 'Host'),
            gameMode: body.gameMode === 'FAKE_ARTIST' ? 'FAKE_ARTIST' : 'CLASSIC',
            category: sanitizeText(body.category, 24, 'Mix'),
            playerCount: clampInt(body.playerCount, 1, 16, 1),
            maxPlayers: clampInt(body.maxPlayers, 2, 16, 16),
            spectatorCount: clampInt(body.spectatorCount, 0, 24, 0),
            currentState: body.currentState === 'PLAYING' ? 'PLAYING' : 'LOBBY',
            round: clampInt(body.round, 1, 20, 1),
            totalRounds: clampInt(body.totalRounds, 1, 20, 3),
            sigCloud: body.sigCloud === true,
            updatedAt: now
        };

        const redis = getRedisCreds(env);
        if (redis) {
            try {
                const existingRes = await runRedisPipeline(redis, [
                    ['GET', roomKey(roomId)],
                    ['SCARD', INDEX_KEY]
                ]);
                const existing = parseStoredRoom(existingRes[0]?.result);
                if (existing && existing.hostToken !== hostToken) {
                    return { status: 403, body: { error: 'Room owned by another host token' } };
                }
                const activeCount = typeof existingRes[1]?.result === 'number' ? existingRes[1].result : 0;
                if (!existing && activeCount >= MAX_STORED_ROOMS) {
                    return {
                        status: 429,
                        body: { error: 'Public room directory is busy right now. Try Private mode or retry shortly.' }
                    };
                }
                await runRedisPipeline(redis, [
                    ['SET', roomKey(roomId), JSON.stringify(entry), 'EX', ROOM_TTL_SEC],
                    ['SADD', INDEX_KEY, roomId]
                ]);
                return { status: 200, body: { ok: true, room: toPublicListing(entry), sharedStore: true } };
            } catch {
                // Fall back cleanly to memory map
            }
        }

        pruneMemory(now);
        const existing = localMap.get(roomId);
        if (existing && existing.hostToken !== hostToken) {
            return { status: 403, body: { error: 'Room owned by another host token' } };
        }
        if (!existing && localMap.size >= MAX_STORED_ROOMS) {
            return {
                status: 429,
                body: { error: 'Public room directory is busy right now. Try Private mode or retry shortly.' }
            };
        }
        localMap.set(roomId, entry);
        return { status: 200, body: { ok: true, room: toPublicListing(entry), sharedStore: false } };
    };

    return { list, upsert, remove };
};

const defaultStore = createRoomsStore();

const readJsonBody = async (req: IncomingMessage): Promise<Record<string, unknown>> => {
    const maybeBody = (req as IncomingMessage & { body?: unknown }).body;
    if (maybeBody && typeof maybeBody === 'object') {
        return maybeBody as Record<string, unknown>;
    }

    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                reject(new Error('Payload too large'));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            if (chunks.length === 0) {
                resolve({});
                return;
            }
            try {
                const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
                resolve(typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {});
            } catch {
                reject(new Error('Invalid JSON body'));
            }
        });
        req.on('error', reject);
    });
};

const sendJson = (res: ServerResponse, status: number, data: unknown) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(data));
};

const extractClientIp = (req: IncomingMessage): string => {
    const fwd = req.headers?.['x-forwarded-for'];
    if (typeof fwd === 'string' && fwd.trim()) {
        return fwd.split(',')[0].trim().slice(0, 64);
    }
    if (Array.isArray(fwd) && typeof fwd[0] === 'string' && fwd[0].trim()) {
        return fwd[0].split(',')[0].trim().slice(0, 64);
    }
    return req.socket?.remoteAddress?.slice(0, 64) || 'unknown';
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (req.method === 'GET') {
        const result = await defaultStore.list();
        sendJson(res, 200, result);
        return;
    }

    if (req.method === 'POST') {
        try {
            const body = await readJsonBody(req);
            const result = await defaultStore.upsert(body, Date.now(), extractClientIp(req));
            if (result.status === 429) {
                res.setHeader('Retry-After', '60');
            }
            sendJson(res, result.status, result.body);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Bad request';
            sendJson(res, 400, { error: message });
        }
        return;
    }

    if (req.method === 'DELETE') {
        try {
            const url = new URL(req.url || '/api/rooms', 'http://localhost');
            const body = await readJsonBody(req).catch(() => ({} as Record<string, unknown>));
            const roomId = url.searchParams.get('roomId') || (typeof body.roomId === 'string' ? body.roomId : '');
            const hostToken = url.searchParams.get('hostToken') || (typeof body.hostToken === 'string' ? body.hostToken : '');
            const result = await defaultStore.remove(roomId, hostToken);
            sendJson(res, result.status, result.body);
        } catch {
            sendJson(res, 400, { error: 'Invalid request' });
        }
        return;
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    sendJson(res, 405, { error: 'Method not allowed' });
}
