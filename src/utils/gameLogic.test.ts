import { describe, expect, test } from 'vitest';
import {
    calculateGuessScores,
    getHintMeta,
    isCloseGuess,
    sanitizeStateForPlayer,
    tallyFakeArtistVotes
} from './gameLogic';
import { INITIAL_GAME_STATE, type GameContextState, type Player } from '../network/types';

const makePlayer = (id: string, name: string): Player => ({
    id,
    name,
    avatarId: 'detective',
    isHost: id === 'host',
    score: 0,
    hasSubmittedDrawing: false,
    hasVoted: false,
    isConnected: true
});

describe('sanitizeStateForPlayer', () => {
    test('masks secret word for guessers in CLASSIC mode', () => {
        const state: GameContextState = {
            ...INITIAL_GAME_STATE,
            gameMode: 'CLASSIC',
            currentState: 'DRAWING',
            currentDrawerId: 'drawer',
            wordToGuess: 'Volcano',
            prompt: 'Volcano'
        };

        const forDrawer = sanitizeStateForPlayer(state, 'drawer');
        const forGuesser = sanitizeStateForPlayer(state, 'guesser');

        expect(forDrawer.wordToGuess).toBe('Volcano');
        expect(forGuesser.wordToGuess).toBeUndefined();
        expect(forGuesser.prompt).toBe('');
    });

    test('masks fakeArtistId from non-fake-artists and hides word from fake artist until TURN_RESULTS', () => {
        const state: GameContextState = {
            ...INITIAL_GAME_STATE,
            gameMode: 'FAKE_ARTIST',
            currentState: 'DRAWING',
            currentDrawerId: 'p1',
            fakeArtistId: 'p2',
            wordToGuess: 'Penguin',
            prompt: 'Penguin'
        };

        const forRealArtist = sanitizeStateForPlayer(state, 'p1');
        const forFakeArtist = sanitizeStateForPlayer(state, 'p2');
        const onReveal = sanitizeStateForPlayer({ ...state, currentState: 'TURN_RESULTS' }, 'p1');

        expect(forRealArtist.wordToGuess).toBe('Penguin');
        expect(forRealArtist.fakeArtistId).toBeUndefined();
        expect(forFakeArtist.wordToGuess).toBe('???');
        expect(forFakeArtist.fakeArtistId).toBe('p2');
        expect(onReveal.fakeArtistId).toBe('p2');
    });
});

describe('isCloseGuess', () => {
    test('detects near-misses without matching exact answer', () => {
        expect(isCloseGuess('penquin', 'Penguin')).toBe(true);
        expect(isCloseGuess('Penguin', 'Penguin')).toBe(false);
        expect(isCloseGuess('banana', 'Penguin')).toBe(false);
    });
});

describe('calculateGuessScores', () => {
    test('awards balanced guesser and drawer scores normalized by guesser count', () => {
        const first = calculateGuessScores(60, 60, 0, 1);
        const second = calculateGuessScores(60, 30, 1, 3);
        const fourth = calculateGuessScores(60, 0, 3, 4);
        const zeroTime = calculateGuessScores(0, 0, 2, 1);

        expect(first.guesserPoints).toBe(450);
        expect(first.drawerPoints).toBe(375);
        expect(second.guesserPoints).toBe(275);
        expect(second.drawerPoints).toBe(75);
        expect(fourth.guesserPoints).toBe(100);
        expect(fourth.drawerPoints).toBe(38);
        expect(zeroTime.guesserPoints).toBe(125);
    });
});

describe('tallyFakeArtistVotes', () => {
    const players = [makePlayer('p1', 'Alice'), makePlayer('p2', 'Bob'), makePlayer('p3', 'Cara')];

    test('rewards detectives when fake artist has strict plurality', () => {
        const votes = new Map<string, string>([
            ['p1', 'p2'],
            ['p3', 'p2'],
            ['p2', 'p1']
        ]);

        const result = tallyFakeArtistVotes(players, votes, 'p2');
        expect(result.caught).toBe(true);
        expect(result.pointDeltas['p1']).toBe(200);
        expect(result.pointDeltas['p3']).toBe(200);
        expect(result.pointDeltas['p2']).toBeUndefined();
    });

    test('rewards fake artist on tie or wrong suspect', () => {
        const votes = new Map<string, string>([
            ['p1', 'p2'],
            ['p2', 'p1'],
            ['p3', 'p1']
        ]);

        const result = tallyFakeArtistVotes(players, votes, 'p2');
        expect(result.caught).toBe(false);
        expect(result.pointDeltas['p2']).toBe(300);
    });
});

describe('getHintMeta', () => {
    test('parses single and multi-word masked hints into segment lengths', () => {
        expect(getHintMeta(undefined)).toBeNull();
        expect(getHintMeta('_____h__')).toEqual({
            words: ['_____h__'],
            counts: [8],
            totalLetters: 8,
            countLabel: '8'
        });
        expect(getHintMeta('___ _____')).toEqual({
            words: ['___', '_____'],
            counts: [3, 5],
            totalLetters: 8,
            countLabel: '3 / 5'
        });
    });
});
