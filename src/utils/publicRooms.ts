import type { GameMode } from '../network/types';

export interface PublicRoomListing {
    roomId: string;
    hostName: string;
    gameMode: GameMode;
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

export interface PublishPublicRoomInput {
    roomId: string;
    hostToken: string;
    hostName: string;
    gameMode: GameMode;
    category: string;
    playerCount: number;
    maxPlayers: number;
    spectatorCount: number;
    currentState: 'LOBBY' | 'PLAYING';
    round: number;
    totalRounds: number;
    sigCloud?: boolean;
}

export const getHostPublishToken = (roomId: string): string => {
    const key = `deception-doodle-pub-token-${roomId}`;
    try {
        const existing = sessionStorage.getItem(key);
        if (existing && existing.length >= 8) return existing;
        const fresh =
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
        sessionStorage.setItem(key, fresh);
        return fresh;
    } catch {
        return `tok-${roomId}-${Date.now()}`;
    }
};

/**
 * Pick the best public room for Quick Play: prefers open LOBBY rooms with space, sorted by fullest first.
 */
export const pickQuickPlayRoom = (rooms: PublicRoomListing[]): PublicRoomListing | null => {
    if (!rooms || rooms.length === 0) return null;

    const openLobbies = rooms
        .filter(r => r.currentState === 'LOBBY' && r.playerCount < r.maxPlayers)
        .sort((a, b) => b.playerCount - a.playerCount || b.updatedAt - a.updatedAt);
    if (openLobbies.length > 0) return openLobbies[0];

    const watchable = [...rooms].sort((a, b) => b.playerCount - a.playerCount || b.updatedAt - a.updatedAt);
    return watchable[0] ?? null;
};

export const fetchPublicRooms = async (): Promise<{
    rooms: PublicRoomListing[];
    sharedStore: boolean;
}> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
        const resp = await fetch('/api/rooms', { cache: 'no-store', signal: controller.signal });
        if (!resp.ok) return { rooms: [], sharedStore: false };
        const data = (await resp.json()) as { rooms?: unknown; sharedStore?: unknown };
        const rooms = Array.isArray(data.rooms) ? (data.rooms as PublicRoomListing[]) : [];
        return { rooms, sharedStore: Boolean(data.sharedStore) };
    } catch {
        return { rooms: [], sharedStore: false };
    } finally {
        clearTimeout(timer);
    }
};

export const publishPublicRoom = async (input: PublishPublicRoomInput): Promise<void> => {
    try {
        await fetch('/api/rooms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify(input)
        });
    } catch {
        // Ignore transient publish failure; next heartbeat retries automatically
    }
};

export const unpublishPublicRoom = async (
    roomId: string,
    hostToken: string,
    useBeacon = false
): Promise<void> => {
    const payload = JSON.stringify({ action: 'delete', roomId, hostToken });
    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        try {
            const blob = new Blob([payload], { type: 'application/json' });
            navigator.sendBeacon('/api/rooms', blob);
            return;
        } catch {
            // Fall through to fetch
        }
    }

    try {
        await fetch(`/api/rooms?roomId=${encodeURIComponent(roomId)}&hostToken=${encodeURIComponent(hostToken)}`, {
            method: 'DELETE',
            keepalive: true
        });
    } catch {
        // Ignore cleanup errors
    }
};
