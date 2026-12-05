import type { GameContextState, Player } from '../network/types';

/**
 * Create a player-safe copy of GameContextState to prevent secret leaks over the wire.
 */
export const sanitizeStateForPlayer = (state: GameContextState, playerId: string): GameContextState => {
    const isDrawer = playerId === state.currentDrawerId;
    const isSpectator = Boolean(state.spectators?.some(s => s.id === playerId));
    const isRevealPhase = state.currentState === 'TURN_RESULTS' || state.currentState === 'RESULTS';
    const sanitizedState: GameContextState = { ...state };

    if (isSpectator) {
        // Late-joining spectators watch live drawings without seeing active words, hints, or spy roles
        if (!isRevealPhase) {
            sanitizedState.fakeArtistId = undefined;
            sanitizedState.wordChoices = undefined;
            sanitizedState.wordChoiceMeta = undefined;
            sanitizedState.wordToGuess = undefined;
            sanitizedState.prompt = '';
            sanitizedState.hint = undefined;
        }
        return sanitizedState;
    }

    if (state.gameMode === 'FAKE_ARTIST') {
        const isFakeArtist = playerId === state.fakeArtistId;

        if (!isRevealPhase) {
            // Only the Fake Artist knows they are the Fake Artist until TURN_RESULTS
            sanitizedState.fakeArtistId = isFakeArtist ? state.fakeArtistId : undefined;
        }

        if (isFakeArtist && !isRevealPhase) {
            sanitizedState.wordToGuess = '???';
            sanitizedState.prompt = '???';
            sanitizedState.wordChoices = undefined;
            sanitizedState.wordChoiceMeta = undefined;
        }
    } else if (!isDrawer) {
        if (state.currentState === 'WORD_SELECTION') {
            sanitizedState.wordChoices = undefined;
            sanitizedState.wordChoiceMeta = undefined;
        }
        if (state.currentState === 'DRAWING' || state.currentState === 'GUESSING') {
            sanitizedState.wordToGuess = undefined;
            sanitizedState.prompt = '';
        }
    }

    return sanitizedState;
};

export const normalizeGuessText = (text: string): string =>
    text.trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Compute Levenshtein edit distance between two strings.
 */
export const levenshteinDistance = (a: string, b: string): number => {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;

    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    let curr = new Array<number>(n + 1);

    for (let i = 1; i <= m; i++) {
        curr[0] = i;
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        }
        [prev, curr] = [curr, prev];
    }

    return prev[n];
};

/**
 * Return true if guess is very close to answer (but not an exact match).
 */
export const isCloseGuess = (guess: string, answer: string): boolean => {
    const g = normalizeGuessText(guess);
    const a = normalizeGuessText(answer);
    if (!g || !a || g === a) return false;

    const maxDist = a.length >= 6 ? 2 : a.length >= 3 ? 1 : 0;
    if (maxDist === 0 || Math.abs(g.length - a.length) > maxDist) return false;

    return levenshteinDistance(g, a) <= maxDist;
};

/**
 * Rotate drawer order fairly across rounds for Classic mode.
 */
export const buildClassicDrawerQueue = (connectedIds: string[], round: number): string[] => {
    if (connectedIds.length <= 1) return [...connectedIds];
    const offset = Math.max(0, round - 1) % connectedIds.length;
    return [...connectedIds.slice(offset), ...connectedIds.slice(0, offset)];
};

/**
 * Pick a Fake Artist (avoiding repeats when possible) and arrange turn order so the Fake Artist
 * never has to draw blind as the very first stroke when 2+ connected players exist.
 */
export const buildFakeArtistRoundPlan = (
    connectedIds: string[],
    round: number,
    previousFakeArtistId?: string
): { fakeArtistId: string | undefined; turnOrder: string[] } => {
    if (connectedIds.length === 0) {
        return { fakeArtistId: undefined, turnOrder: [] };
    }

    const rotated = buildClassicDrawerQueue(connectedIds, round);
    const candidatePool =
        rotated.length > 1 && previousFakeArtistId
            ? rotated.filter(id => id !== previousFakeArtistId)
            : rotated;
    const fakeArtistId = candidatePool[Math.floor(Math.random() * candidatePool.length)];

    if (rotated.length >= 2 && rotated[0] === fakeArtistId) {
        const reordered = [...rotated];
        [reordered[0], reordered[1]] = [reordered[1], reordered[0]];
        return { fakeArtistId, turnOrder: reordered };
    }

    return { fakeArtistId, turnOrder: rotated };
};

export interface HintMeta {
    words: string[];
    counts: number[];
    totalLetters: number;
    countLabel: string;
}

/**
 * Extract per-word segments and letter counts from a masked hint string.
 */
export const getHintMeta = (hint?: string): HintMeta | null => {
    if (!hint) return null;
    const words = hint.split(' ').filter(Boolean);
    if (words.length === 0) return null;
    const counts = words.map(w => w.length);
    const totalLetters = counts.reduce((sum, len) => sum + len, 0);
    return {
        words,
        counts,
        totalLetters,
        countLabel: counts.join(' / ')
    };
};

export const ALL_GUESSED_DRAWER_BONUS = 50;

/**
 * Compute Classic mode points awarded for a correct guess, normalized by lobby guesser count.
 */
export const calculateGuessScores = (
    drawTime: number,
    timeLeft: number,
    alreadyGuessedCount: number,
    totalGuessers: number = 1
): { guesserPoints: number; drawerPoints: number } => {
    const safeDrawTime = Math.max(1, drawTime);
    const timeRatio = Math.max(0, Math.min(1, timeLeft / safeDrawTime));

    const baseScore = 100;
    const timeBonus = Math.round(timeRatio * 250);
    const orderBonus =
        alreadyGuessedCount === 0
            ? 100
            : alreadyGuessedCount === 1
            ? 50
            : alreadyGuessedCount === 2
            ? 25
            : 0;

    const firstGuessDrawerBonus = alreadyGuessedCount === 0 ? 75 : 0;
    const perGuesserDrawerShare = Math.round((150 + timeRatio * 150) / Math.max(1, totalGuessers));

    return {
        guesserPoints: baseScore + timeBonus + orderBonus,
        drawerPoints: firstGuessDrawerBonus + perGuesserDrawerShare
    };
};

export interface FakeArtistVoteResult {
    caught: boolean;
    topSuspectId: string | null;
    voteCounts: Record<string, number>;
    pointDeltas: Record<string, number>;
    summary: string;
}

/**
 * Tally votes for Fake Artist mode and calculate point rewards.
 */
export const tallyFakeArtistVotes = (
    players: Player[],
    votes: Map<string, string>,
    fakeArtistId: string
): FakeArtistVoteResult => {
    const voteCounts: Record<string, number> = {};
    votes.forEach((targetId) => {
        voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
    });

    let maxVotes = 0;
    let topSuspects: string[] = [];
    Object.entries(voteCounts).forEach(([targetId, count]) => {
        if (count > maxVotes) {
            maxVotes = count;
            topSuspects = [targetId];
        } else if (count === maxVotes) {
            topSuspects.push(targetId);
        }
    });

    const topSuspectId = topSuspects.length === 1 ? topSuspects[0] : null;
    const caught = topSuspectId === fakeArtistId && maxVotes > 0;
    const fakePlayer = players.find(p => p.id === fakeArtistId);
    const fakeName = fakePlayer?.name || 'Unknown';

    const pointDeltas: Record<string, number> = {};
    if (caught) {
        players.forEach(p => {
            if (p.id === fakeArtistId) return;
            pointDeltas[p.id] = votes.get(p.id) === fakeArtistId ? 200 : 50;
        });
    } else if (fakeArtistId) {
        pointDeltas[fakeArtistId] = 300;
    }

    const summary = caught
        ? `${fakeName} was caught as the Fake Artist! (+200 to detectives)`
        : `${fakeName} fooled the group as the Fake Artist! (+300)`;

    return {
        caught,
        topSuspectId,
        voteCounts,
        pointDeltas,
        summary
    };
};
