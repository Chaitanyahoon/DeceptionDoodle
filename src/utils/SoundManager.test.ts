import { afterEach, describe, expect, test } from 'vitest';
import { getCountdownPitch, SoundManager } from './SoundManager';

function createFakeAudioContext() {
    const frequencies: number[] = [];
    const createdOscillators: Array<{ type: OscillatorType; start: () => void; stop: () => void }> = [];

    const makeParam = () => ({
        value: 0,
        setValueAtTime: (val: number) => {
            frequencies.push(val);
        },
        exponentialRampToValueAtTime: () => {},
        linearRampToValueAtTime: () => {}
    });

    const mockCtx = {
        currentTime: 0,
        state: 'running',
        destination: {},
        resume: async () => {},
        createBiquadFilter: () => ({
            type: 'lowpass',
            frequency: makeParam(),
            Q: makeParam(),
            connect: () => {}
        }),
        createDynamicsCompressor: () => ({
            threshold: makeParam(),
            ratio: makeParam(),
            connect: () => {}
        }),
        createOscillator: () => {
            const osc = {
                type: 'sine' as OscillatorType,
                frequency: makeParam(),
                connect: () => {},
                start: () => {},
                stop: () => {}
            };
            createdOscillators.push(osc);
            return osc;
        },
        createGain: () => ({
            gain: makeParam(),
            connect: () => {}
        })
    } as unknown as AudioContext;

    return { mockCtx, frequencies, createdOscillators };
}

describe('SoundManager', () => {
    const origWindow = globalThis.window;

    afterEach(() => {
        (globalThis as unknown as { window?: unknown }).window = origWindow;
    });

    test('getCountdownPitch ascends cleanly as seconds approach zero', () => {
        expect(getCountdownPitch(10)).toBeLessThan(getCountdownPitch(5));
        expect(getCountdownPitch(5)).toBeLessThan(getCountdownPitch(4));
        expect(getCountdownPitch(4)).toBeLessThan(getCountdownPitch(3));
        expect(getCountdownPitch(3)).toBeLessThan(getCountdownPitch(2));
        expect(getCountdownPitch(2)).toBeLessThan(getCountdownPitch(1));
    });

    test('plays layered round/timer cues cleanly and suppresses audio when muted', () => {
        (globalThis as unknown as { window?: unknown }).window = {} as Window;
        const { mockCtx, createdOscillators } = createFakeAudioContext();
        const sfx = new SoundManager(() => mockCtx);

        sfx.setMuted(true);
        sfx.playTurnStart(false);
        sfx.playRoundReveal(true);
        expect(createdOscillators).toHaveLength(0);

        sfx.setMuted(false);
        sfx.playWordPrompt();
        sfx.playTurnStart(true);
        sfx.playVoteStart();
        sfx.playRoundReveal(true);
        sfx.playTick(1);
        expect(createdOscillators.length).toBeGreaterThanOrEqual(8);
    });
});
