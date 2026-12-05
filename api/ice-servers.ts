import type { IncomingMessage, ServerResponse } from 'node:http';

export interface IceServerConfig {
    urls: string | string[];
    username?: string;
    credential?: string;
}

export interface SignalingServerConfig {
    host: string;
    port?: number;
    path?: string;
    secure?: boolean;
    key?: string;
}

export interface IceServerResponse {
    iceServers: IceServerConfig[];
    hasTurn: boolean;
    signaling?: SignalingServerConfig;
    allowCloudFallback?: boolean;
}

export const DEFAULT_STUN_SERVERS: IceServerConfig[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
];

const ICE_SCHEME_RE = /^(turns?|stuns?):/i;
const TURN_SCHEME_RE = /^turns?:/i;

const entryHasTurn = (entry: IceServerConfig): boolean => {
    const urls = Array.isArray(entry.urls) ? entry.urls : [entry.urls];
    return urls.some(u => typeof u === 'string' && TURN_SCHEME_RE.test(u.trim()));
};

const parseSignalingConfig = (
    env: Record<string, string | undefined>
): { signaling?: SignalingServerConfig; allowCloudFallback?: boolean } => {
    const rawHost = env.PEER_HOST?.trim();
    if (!rawHost) return {};

    const cleanHost = rawHost
        .replace(/^(https?|wss?):\/\//i, '')
        .replace(/\/.*$/, '')
        .split(':')[0]
        .trim();
    if (!cleanHost) return {};

    const secure = env.PEER_SECURE?.trim().toLowerCase() !== 'false';
    const rawPort = env.PEER_PORT?.trim();
    const parsedPort = rawPort ? Number.parseInt(rawPort, 10) : NaN;
    const port =
        Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535
            ? parsedPort
            : secure
              ? 443
              : 80;
    const rawPath = env.PEER_PATH?.trim() || '/';
    const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    const key = env.PEER_KEY?.trim() || 'peerjs';
    const allowCloudFallback = env.PEER_ALLOW_CLOUD_FALLBACK?.trim().toLowerCase() !== 'false';

    return {
        signaling: { host: cleanHost, port, path, secure, key },
        allowCloudFallback
    };
};

interface ResolvedIceResult {
    payload: IceServerResponse;
    usedEphemeralTurn: boolean;
}

const resolveInternalIceServers = async (
    env: Record<string, string | undefined> = process.env
): Promise<ResolvedIceResult> => {
    const iceServers: IceServerConfig[] = [...DEFAULT_STUN_SERVERS];
    let hasTurn = false;
    let usedEphemeralTurn = false;

    const rawTurnUrls = env.TURN_URLS || env.TURN_URL;
    if (rawTurnUrls) {
        const urls = rawTurnUrls
            .split(',')
            .map(u => u.trim())
            .filter(u => u.length > 0 && ICE_SCHEME_RE.test(u));

        if (urls.length > 0) {
            const entry: IceServerConfig = {
                urls: urls.length === 1 ? urls[0] : urls,
                ...(env.TURN_USERNAME?.trim() ? { username: env.TURN_USERNAME.trim() } : {}),
                ...(env.TURN_CREDENTIAL ? { credential: env.TURN_CREDENTIAL } : {})
            };
            iceServers.push(entry);
            hasTurn = entryHasTurn(entry);
        }
    }

    const rawMeteredDomain = env.METERED_TURN_DOMAIN?.trim();
    const meteredDomain = rawMeteredDomain
        ? rawMeteredDomain.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim()
        : '';
    const meteredKey = env.METERED_TURN_SECRET_KEY?.trim();
    if (meteredDomain && meteredKey) {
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
                        if (validEntries.some(entryHasTurn)) {
                            hasTurn = true;
                        }
                        usedEphemeralTurn = true;
                    }
                }
            }
        } catch {
            // Fall back to existing STUN/static TURN list if Metered lookup fails
        }
    }

    const { signaling, allowCloudFallback } = parseSignalingConfig(env);
    return {
        payload: {
            iceServers,
            hasTurn,
            ...(signaling ? { signaling, allowCloudFallback } : {})
        },
        usedEphemeralTurn
    };
};

/**
 * Parse ICE/TURN servers and optional signaling endpoint from server environment variables.
 */
export const resolveServerIceServers = async (
    env: Record<string, string | undefined> = process.env
): Promise<IceServerResponse> => (await resolveInternalIceServers(env)).payload;

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
    }

    const { payload, usedEphemeralTurn } = await resolveInternalIceServers(process.env);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    // Ephemeral REST credentials must never be shared across visitors at CDN edge
    res.setHeader(
        'Cache-Control',
        usedEphemeralTurn ? 'no-store' : 'public, max-age=60, s-maxage=300'
    );
    res.end(JSON.stringify(payload));
}
