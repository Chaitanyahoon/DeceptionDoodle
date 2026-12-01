import type { IncomingMessage, ServerResponse } from 'node:http';
import { pickWords, type WordDifficulty } from '../server/wordBank';

const VALID_DIFFICULTIES = new Set<WordDifficulty>(['easy', 'medium', 'hard', 'mix']);
const MAX_BODY_BYTES = 32 * 1024;
const MAX_EXCLUDE = 1000;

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

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (req.method !== 'GET' && req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
    }

    try {
        const url = new URL(req.url || '/api/words', 'http://localhost');
        const body = req.method === 'POST' ? await readJsonBody(req) : {};

        const rawDifficulty = typeof body.difficulty === 'string'
            ? body.difficulty
            : url.searchParams.get('difficulty') || 'mix';
        const difficulty: WordDifficulty = VALID_DIFFICULTIES.has(rawDifficulty as WordDifficulty)
            ? (rawDifficulty as WordDifficulty)
            : 'mix';

        const rawCount = typeof body.count === 'number'
            ? body.count
            : Number(url.searchParams.get('count') || 3);
        const count = Number.isFinite(rawCount) ? Math.max(1, Math.min(10, Math.floor(rawCount))) : 3;

        const rawExclude = Array.isArray(body.exclude)
            ? body.exclude
            : (url.searchParams.get('exclude') || '').split(',').filter(Boolean);
        const exclude = rawExclude
            .filter((item): item is string => typeof item === 'string')
            .slice(0, MAX_EXCLUDE);

        const words = pickWords({ difficulty, count, exclude });
        sendJson(res, 200, { words });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Bad request';
        sendJson(res, 400, { error: message });
    }
}
