import type { IncomingMessage, ServerResponse } from 'node:http';

export interface IceServerConfig {
    urls: string | string[];
    username?: string;
    credential?: string;
}

export interface IceServerResponse {
    iceServers: IceServerConfig[];
    hasTurn: boolean;
}

export const DEFAULT_STUN_SERVERS: IceServerConfig[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
];

/**
 * Parse ICE/TURN servers from server environment variables (or optional Metered TURN REST endpoint).
 */
export const resolveServerIceServers = async (
    env: Record<string, string | undefined> = process.env
): Promise<IceServerResponse> => {
    const iceServers: IceServerConfig[] = [...DEFAULT_STUN_SERVERS];
    let hasTurn = false;

    const rawTurnUrls = env.TURN_URLS || env.TURN_URL;
    if (rawTurnUrls) {
        const urls = rawTurnUrls
            .split(',')
            .map(u => u.trim())
            .filter(Boolean);

        if (urls.length > 0) {
            iceServers.push({
                urls: urls.length === 1 ? urls[0] : urls,
                ...(env.TURN_USERNAME ? { username: env.TURN_USERNAME } : {}),
                ...(env.TURN_CREDENTIAL ? { credential: env.TURN_CREDENTIAL } : {})
            });
            hasTurn = true;
        }
    }

    const meteredDomain = env.METERED_TURN_DOMAIN?.trim();
    const meteredKey = env.METERED_TURN_SECRET_KEY?.trim();
    if (!hasTurn && meteredDomain && meteredKey) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3000);
            const resp = await fetch(
                `https://${meteredDomain}/api/v1/turn/credentials?apiKey=${encodeURIComponent(meteredKey)}`,
                { signal: controller.signal }
            );
            clearTimeout(timer);

            if (resp.ok) {
                const payload = (await resp.json()) as unknown;
                if (Array.isArray(payload)) {
                    const validEntries = payload.filter(
                        (entry): entry is IceServerConfig =>
                            typeof entry === 'object' &&
                            entry !== null &&
                            'urls' in entry
                    );
                    if (validEntries.length > 0) {
                        iceServers.push(...validEntries);
                        hasTurn = true;
                    }
                }
            }
        } catch {
            // Fall back to default STUN list if TURN REST lookup fails
        }
    }

    return { iceServers, hasTurn };
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
    }

    const result = await resolveServerIceServers(process.env);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(result));
}
