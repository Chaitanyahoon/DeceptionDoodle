const MUTE_STORAGE_KEY = 'deception-doodle-muted';

interface ToneOptions {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    peakGain?: number;
    delay?: number;
    attack?: number;
    waveform?: OscillatorType;
    warmthOvertone?: number;
}

const COUNTDOWN_PITCHES: Record<number, number> = {
    10: 392.0, // G4 gentle 10s heads-up
    5: 440.0,  // A4
    4: 493.88, // B4
    3: 523.25, // C5
    2: 587.33, // D5
    1: 659.25  // E5
};

/**
 * Compute gentle ascending woodblock/marimba pitch for countdown urgency.
 */
export const getCountdownPitch = (secondsLeft: number): number => {
    const rounded = Math.max(1, Math.round(secondsLeft));
    return COUNTDOWN_PITCHES[rounded] ?? (secondsLeft > 5 ? 392.0 : 440.0);
};

export const triggerHaptic = (pattern: number | number[] = 12): void => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate !== 'function') return;
    try {
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        navigator.vibrate(pattern);
    } catch {
        // Ignore restricted vibration contexts
    }
};

export class SoundManager {
    private ctx: AudioContext | null = null;
    private masterInput: AudioNode | null = null;
    private muted: boolean = false;
    private sfxVolume: number = 0.28;
    private hasUserGesture: boolean = false;
    private detachUnlockListeners: (() => void) | null = null;

    constructor(private readonly createAudioContext?: () => AudioContext | null) {
        try {
            this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === '1';
        } catch {
            this.muted = false;
        }
        this.attachUnlockListeners();
    }

    private canActivateAudio(): boolean {
        if (this.createAudioContext || this.hasUserGesture) return true;
        if (typeof navigator !== 'undefined') {
            const activation = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation;
            if (activation !== undefined) {
                return Boolean(activation.hasBeenActive);
            }
        }
        return true;
    }

    private attachUnlockListeners(): void {
        if (this.createAudioContext) return;
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;

        const cleanup = () => {
            window.removeEventListener('pointerdown', handleGesture, true);
            window.removeEventListener('keydown', handleGesture, true);
            this.detachUnlockListeners = null;
        };
        this.detachUnlockListeners = cleanup;

        const handleGesture = () => {
            this.hasUserGesture = true;
            if (!this.muted) {
                const audio = this.ensureOutput();
                if (audio?.ctx.state === 'running') {
                    cleanup();
                }
            }
        };

        window.addEventListener('pointerdown', handleGesture, { passive: true, capture: true });
        window.addEventListener('keydown', handleGesture, { passive: true, capture: true });
    }

    private ensureOutput(): { ctx: AudioContext; destination: AudioNode } | null {
        if (this.muted || typeof window === 'undefined') return null;
        if (!this.canActivateAudio()) return null;

        try {
            if (!this.ctx) {
                let nextCtx: AudioContext | null = null;
                if (this.createAudioContext) {
                    nextCtx = this.createAudioContext();
                } else {
                    type AudioContextConstructor = new () => AudioContext;
                    const AudioContextClass = (window.AudioContext ||
                        (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext) as
                        | AudioContextConstructor
                        | undefined;
                    if (AudioContextClass) {
                        nextCtx = new AudioContextClass();
                    }
                }

                if (nextCtx) {
                    this.ctx = nextCtx;
                    // Global low-pass shelf + compressor keep multi-note chords warm and clip-free
                    const filter = nextCtx.createBiquadFilter();
                    filter.type = 'lowpass';
                    filter.frequency.value = 1350;
                    filter.Q.value = 0.7;

                    if (typeof nextCtx.createDynamicsCompressor === 'function') {
                        const comp = nextCtx.createDynamicsCompressor();
                        comp.threshold.value = -16;
                        comp.ratio.value = 4;
                        filter.connect(comp);
                        comp.connect(nextCtx.destination);
                    } else {
                        filter.connect(nextCtx.destination);
                    }
                    this.masterInput = filter;
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                void this.ctx
                    .resume()
                    .then(() => {
                        if (this.ctx?.state === 'running') {
                            this.detachUnlockListeners?.();
                        }
                    })
                    .catch(() => {
                        // Ignore autoplay-policy errors before user gesture
                    });
            } else if (this.ctx?.state === 'running') {
                this.detachUnlockListeners?.();
            }
        } catch {
            return null;
        }

        if (!this.ctx || !this.masterInput) return null;
        return { ctx: this.ctx, destination: this.masterInput };
    }

    private playTone({
        freqStart,
        freqEnd = freqStart,
        duration,
        peakGain = 0.2,
        delay = 0,
        attack = 0.012,
        waveform = 'sine',
        warmthOvertone = 0
    }: ToneOptions): void {
        const audio = this.ensureOutput();
        if (!audio) return;

        const { ctx, destination } = audio;
        const startTime = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = waveform;
        osc.frequency.setValueAtTime(freqStart, startTime);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration);
        }

        const safeAttack = Math.min(attack, duration * 0.4);
        const scaledPeak = Math.max(0.002, peakGain * this.sfxVolume);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(scaledPeak, startTime + safeAttack);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(destination);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);

        if (warmthOvertone > 0) {
            const subOsc = ctx.createOscillator();
            const subGain = ctx.createGain();
            subOsc.type = 'triangle';
            subOsc.frequency.setValueAtTime(freqStart * 2, startTime);
            subGain.gain.setValueAtTime(0.0001, startTime);
            subGain.gain.linearRampToValueAtTime(scaledPeak * warmthOvertone, startTime + safeAttack);
            subGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.75);
            subOsc.connect(subGain);
            subGain.connect(destination);
            subOsc.start(startTime);
            subOsc.stop(startTime + duration + 0.02);
        }
    }

    public isMuted(): boolean {
        return this.muted;
    }

    public setMuted(muted: boolean): void {
        this.muted = muted;
        try {
            localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
        } catch {
            // Ignore storage errors
        }
        if (!muted) {
            this.hasUserGesture = true;
            this.ensureOutput();
        }
    }

    public playPop(): void {
        this.playTone({ freqStart: 320, freqEnd: 460, duration: 0.09, peakGain: 0.34, attack: 0.008 });
    }

    public playSoftSweep(): void {
        this.playTone({
            freqStart: 420,
            freqEnd: 240,
            duration: 0.11,
            peakGain: 0.2,
            attack: 0.008,
            waveform: 'triangle'
        });
    }

    public playWordPrompt(): void {
        [329.63, 440.0].forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.18,
                peakGain: 0.22,
                delay: i * 0.065,
                attack: 0.01,
                warmthOvertone: 0.18
            });
        });
    }

    public playSuccess(): void {
        [392.0, 440.0, 523.25, 659.25].forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.32,
                peakGain: 0.28,
                delay: i * 0.06,
                attack: 0.014,
                warmthOvertone: 0.15
            });
        });
    }

    public playVictory(): void {
        [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.5,
                peakGain: 0.3,
                delay: i * 0.075,
                attack: 0.016,
                warmthOvertone: 0.2
            });
        });
    }

    public playTick(secondsLeft = 5): void {
        const pitch = getCountdownPitch(secondsLeft);
        const isFinalBurst = secondsLeft <= 3;
        this.playTone({
            freqStart: pitch,
            freqEnd: pitch * 0.72,
            duration: isFinalBurst ? 0.08 : 0.065,
            peakGain: secondsLeft > 5 ? 0.18 : isFinalBurst ? 0.3 : 0.24,
            attack: 0.005,
            warmthOvertone: isFinalBurst ? 0.2 : 0
        });
    }

    public playTurnStart(isFakeArtist = false): void {
        if (isFakeArtist) {
            // Cheeky stealth minor-sixth motif for secret Fake Artist assignment
            [293.66, 349.23, 466.16].forEach((freq, i) => {
                this.playTone({
                    freqStart: freq,
                    duration: 0.38,
                    peakGain: 0.22,
                    delay: i * 0.085,
                    attack: 0.02,
                    waveform: 'triangle'
                });
            });
            return;
        }
        [261.63, 329.63, 392.0].forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.45,
                peakGain: 0.19,
                delay: i * 0.045,
                attack: 0.04,
                warmthOvertone: 0.15
            });
        });
    }

    public playYourTurn(): void {
        triggerHaptic(16);
        [440.0, 587.33].forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.2,
                peakGain: 0.26,
                delay: i * 0.07,
                attack: 0.01,
                warmthOvertone: 0.22
            });
        });
    }

    public playVoteStart(): void {
        [349.23, 293.66].forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.26,
                peakGain: 0.26,
                delay: i * 0.11,
                attack: 0.014,
                waveform: 'triangle'
            });
        });
    }

    public playRoundReveal(positive = true): void {
        const notes = positive ? [392.0, 523.25, 659.25] : [392.0, 369.99, 329.63];
        notes.forEach((freq, i) => {
            this.playTone({
                freqStart: freq,
                duration: 0.34,
                peakGain: 0.26,
                delay: i * 0.075,
                attack: 0.014,
                warmthOvertone: 0.16
            });
        });
    }

    public playJoin(): void {
        [392.0, 523.25].forEach((freq, i) => {
            this.playTone({ freqStart: freq, duration: 0.32, peakGain: 0.26, delay: i * 0.11, attack: 0.014 });
        });
    }

    public playMessage(): void {
        this.playTone({ freqStart: 580, freqEnd: 680, duration: 0.07, peakGain: 0.14, attack: 0.008 });
    }
}

export const soundManager = new SoundManager();
