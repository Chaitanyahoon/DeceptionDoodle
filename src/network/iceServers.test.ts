import { afterEach, describe, expect, test, vi } from 'vitest';
import type { IncomingMessage, ServerResponse } from 'node:http';
import handler, { DEFAULT_STUN_SERVERS, resolveServerIceServers } from '../../api/ice-servers';

describe('api/ice-servers', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        delete process.env.PEER_HOST;
        delete process.env.METERED_TURN_DOMAIN;
        delete process.env.METERED_TURN_SECRET_KEY;
    });

    test('returns default STUN list when no TURN or signaling env vars are set', async () => {
        const result = await resolveServerIceServers({});
        expect(result.iceServers).toEqual(DEFAULT_STUN_SERVERS);
        expect(result.hasTurn).toBe(false);
        expect(result.signaling).toBeUndefined();
    });

    test('parses TURN_URLS alongside Metered TURN with sanitized domain', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => [{ urls: 'turn:relay.metered.ca:80', username: 'u', credential: 'p' }]
        } as Response);

        const result = await resolveServerIceServers({
            TURN_URLS: 'turns:custom.turn.example:5349?transport=tcp',
            TURN_USERNAME: 'static-user',
            TURN_CREDENTIAL: 'static-pass',
            METERED_TURN_DOMAIN: 'https://my-app.metered.live/',
            METERED_TURN_SECRET_KEY: 'secret-123'
        });

        expect(fetchMock).toHaveBeenCalledWith(
            'https://my-app.metered.live/api/v1/turn/credentials?apiKey=secret-123',
            expect.any(Object)
        );
        expect(result.hasTurn).toBe(true);
        expect(result.iceServers.some(s => s.urls === 'turns:custom.turn.example:5349?transport=tcp')).toBe(true);
        expect(result.iceServers.some(s => s.urls === 'turn:relay.metered.ca:80')).toBe(true);
    });

    test('parses optional custom signaling server config cleanly', async () => {
        const result = await resolveServerIceServers({
            PEER_HOST: 'https://dd-signal.onrender.com/',
            PEER_PATH: 'myapp',
            PEER_KEY: 'doodle',
            PEER_ALLOW_CLOUD_FALLBACK: 'true'
        });

        expect(result.signaling).toEqual({
            host: 'dd-signal.onrender.com',
            port: 443,
            path: '/myapp',
            secure: true,
            key: 'doodle'
        });
        expect(result.allowCloudFallback).toBe(true);
    });

    test('uses cacheable headers for static configs and no-store when Metered ephemeral creds are active', async () => {
        const makeMocks = () => {
            const headers: Record<string, string> = {};
            const res = {
                statusCode: 0,
                setHeader: (k: string, v: string) => {
                    headers[k.toLowerCase()] = v;
                },
                end: vi.fn()
            } as unknown as ServerResponse;
            return { req: { method: 'GET' } as IncomingMessage, res, headers };
        };

        const staticRun = makeMocks();
        await handler(staticRun.req, staticRun.res);
        expect(staticRun.headers['cache-control']).toBe('public, max-age=60, s-maxage=300');

        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            json: async () => [{ urls: 'turn:relay.metered.ca:80' }]
        } as Response);
        process.env.METERED_TURN_DOMAIN = 'my-app.metered.live';
        process.env.METERED_TURN_SECRET_KEY = 'secret-123';

        const ephemeralRun = makeMocks();
        await handler(ephemeralRun.req, ephemeralRun.res);
        expect(ephemeralRun.headers['cache-control']).toBe('no-store');
    });
});
