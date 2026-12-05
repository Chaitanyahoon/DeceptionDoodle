import { describe, expect, test } from 'vitest';
import {
    buildClassicDrawerQueue,
    buildFakeArtistRoundPlan,
    calculateGuessScores,
    getHintMeta,
    isCloseGuess,
    normalizeGuessText,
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
            prompt: 'Penguin',
            category: 'Animals'
        };

        const forRealArtist = sanitizeStateForPlayer(state, 'p1');
        const forFakeArtist = sanitizeStateForPlayer(state, 'p2');
        const onReveal = sanitizeStateForPlayer({ ...state, currentState: 'TURN_RESULTS' }, 'p1');

        expect(forRealArtist.wordToGuess).toBe('Penguin');
        expect(forRealArtist.fakeArtistId).toBeUndefined();
        expect(forFakeArtist.wordToGuess).toBe('???');
        expect(forFakeArtist.category).toBe('Animals');
        expect(forFakeArtist.fakeArtistId).toBe('p2');
        expect(onReveal.fakeArtistId).toBe('p2');
    });

    test('masks wordChoiceMeta for guessers during Classic WORD_SELECTION', () => {
        const state: GameContextState = {
            ...INITIAL_GAME_STATE,
            gameMode: 'CLASSIC',
            currentState: 'WORD_SELECTION',
            currentDrawerId: 'drawer',
            wordChoices: ['Cat', 'Sushi', 'Castle'],
            wordChoiceMeta: [
                { word: 'Cat', category: 'Animals', difficulty: 'easy' },
                { word: 'Sushi', category: 'Food & Drink', difficulty: 'easy' },
                { word: 'Castle', category: 'Places & Nature', difficulty: 'easy' }
            ]
        };

        const forDrawer = sanitizeStateForPlayer(state, 'drawer');
        const forGuesser = sanitizeStateForPlayer(state, 'guesser');
        expect(forDrawer.wordChoiceMeta).toHaveLength(3);
        expect(forGuesser.wordChoiceMeta).toBeUndefined();
    });

    test('masks secret words, hints, and fakeArtistId for spectators until reveal phases', () => {
        const spectator = { id: 'spec-1', name: 'Watcher', avatarId: 'hero-iron', isConnected: true };
        const classicState: GameContextState = {
            ...INITIAL_GAME_STATE,
            gameMode: 'CLASSIC',
            currentState: 'DRAWING',
            currentDrawerId: 'drawer',
            wordToGuess: 'Volcano',
            prompt: 'Volcano',
            hint: 'V _ _ c _ _ _',
            spectators: [spectator]
        };

        const forClassicSpec = sanitizeStateForPlayer(classicState, 'spec-1');
        expect(forClassicSpec.wordToGuess).toBeUndefined();
        expect(forClassicSpec.prompt).toBe('');
        expect(forClassicSpec.hint).toBeUndefined();

        const fakeState: GameContextState = {
            ...INITIAL_GAME_STATE,
            gameMode: 'FAKE_ARTIST',
            currentState: 'DRAWING',
            currentDrawerId: 'p1',
            fakeArtistId: 'p2',
            wordToGuess: 'Penguin',
            prompt: 'Penguin',
            spectators: [spectator]
        };

        const forFakeSpec = sanitizeStateForPlayer(fakeState, 'spec-1');
        expect(forFakeSpec.wordToGuess).toBeUndefined();
        expect(forFakeSpec.prompt).toBe('');
        expect(forFakeSpec.fakeArtistId).toBeUndefined();

        const onReveal = sanitizeStateForPlayer({ ...fakeState, currentState: 'TURN_RESULTS' }, 'spec-1');
        expect(onReveal.prompt).toBe('Penguin');
        expect(onReveal.fakeArtistId).toBe('p2');
    });
});

describe('isCloseGuess & normalization', () => {
    test('detects near-misses without matching exact answer and normalizes spaces', () => {
        expect(isCloseGuess('penquin', 'Penguin')).toBe(true);
        expect(isCloseGuess('Penguin', 'Penguin')).toBe(false);
        expect(isCloseGuess('banana', 'Penguin')).toBe(false);
        expect(normalizeGuessText('  Ice   Cream ')).toBe('ice cream');
    });
});

describe('turn rotation and Fake Artist fairness', () => {
    test('rotates Classic drawer queue across rounds', () => {
        expect(buildClassicDrawerQueue(['a', 'b', 'c'], 1)).toEqual(['a', 'b', 'c']);
        expect(buildClassicDrawerQueue(['a', 'b', 'c'], 2)).toEqual(['b', 'c', 'a']);
        expect(buildClassicDrawerQueue(['a', 'b', 'c'], 3)).toEqual(['c', 'a', 'b']);
    });

    test('places Fake Artist after first drawer and avoids back-to-back spy repeats', () => {
        const ids = ['p1', 'p2', 'p3', 'p4'];
        for (let round = 1; round <= 12; round++) {
            const plan = buildFakeArtistRoundPlan(ids, round, 'p1');
            expect(plan.fakeArtistId).toBeDefined();
            expect(plan.fakeArtistId).not.toBe('p1');
            expect(plan.turnOrder[0]).not.toBe(plan.fakeArtistId);
            expect(new Set(plan.turnOrder)).toEqual(new Set(ids));
        }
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
