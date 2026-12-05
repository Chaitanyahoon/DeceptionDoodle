import { describe, expect, test } from 'vitest';
import { buildShareCardSpec, maskRoomCode, resolveShareHost } from './shareCard';
import type { Player } from '../network/types';

const makePlayer = (id: string, name: string, score: number): Player => ({
    id,
    name,
    avatarId: 'hero-iron',
    isHost: id === 'p1',
    score,
    hasSubmittedDrawing: false,
    hasVoted: false,
    isConnected: true
});

describe('shareCard helpers', () => {
    test('maskRoomCode returns bullet mask matching code length bounds', () => {
        expect(maskRoomCode('ABC12')).toBe('•••••');
        expect(maskRoomCode('LONGROOMID')).toBe('••••••••');
        expect(maskRoomCode(undefined)).toBe('•••••');
    });

    test('resolveShareHost keeps public domains and hides localhost', () => {
        expect(resolveShareHost('localhost:5173')).toBe('Deception Doodle');
        expect(resolveShareHost('localhost')).toBe('Deception Doodle');
        expect(resolveShareHost('deceptiondoodle.vercel.app')).toBe('deceptiondoodle.vercel.app');
    });

    test('buildShareCardSpec sorts top 4 players and includes mode/fake artist reveal', () => {
        const players = [
            makePlayer('p1', 'Alex', 200),
            makePlayer('p2', 'Blair', 550),
            makePlayer('p3', 'Casey', 120),
            makePlayer('p4', 'Devon', 380),
            makePlayer('p5', 'Eli', 50)
        ];

        const spec = buildShareCardSpec({
            players,
            gameMode: 'FAKE_ARTIST',
            artwork: {
                id: 'r1',
                round: 2,
                word: 'Volcano',
                mode: 'FAKE_ARTIST',
                dataUrl: 'data:image/png;base64,AAA',
                fakeArtistName: 'Alex'
            },
            hostname: 'deceptiondoodle.vercel.app'
        });

        expect(spec.title).toBe('Blair Wins!');
        expect(spec.modeLabel).toBe('Fake Artist Mode');
        expect(spec.wordBadge).toBe('Word: Volcano');
        expect(spec.subBadge).toBe('Fake Artist: Alex');
        expect(spec.topPlayers).toHaveLength(4);
        expect(spec.topPlayers.map(r => r.name)).toEqual(['Blair', 'Devon', 'Alex', 'Casey']);
        expect(spec.topPlayers[0].isWinner).toBe(true);
        expect(spec.footerHost).toBe('deceptiondoodle.vercel.app');
    });
});
