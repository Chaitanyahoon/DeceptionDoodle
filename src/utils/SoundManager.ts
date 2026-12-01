const MUTE_STORAGE_KEY = 'deception-doodle-muted';

interface ToneOptions {
    freqStart: number;
    freqEnd?: number;
    duration: number;
    peakGain?: number;
    delay?: number;
    attack?: number;
}

class SoundManager {
    private ctx: AudioContext | null = null;
    private masterLowpass: BiquadFilterNode | null = null;
    private muted: boolean = false;
    private sfxVolume: number = 0.28;

    constructor() {
        try {
            this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === '1';
        } catch {
            this.muted = false;
        }
    }

    private ensureOutput(): { ctx: AudioContext; destination: AudioNode } | null {
        if (this.muted || typeof window === 'undefined') return null;

        try {
            if (!this.ctx) {
                type AudioContextConstructor = new () => AudioContext;
                const AudioContextClass = (window.AudioContext ||
                    (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext) as
                    | AudioContextConstructor
                    | undefined;
                if (AudioContextClass) {
                    this.ctx = new AudioContextClass();
                    // Global gentle low-pass shelf keeps all UI chimes warm and never shrill
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'lowpass';
                    filter.frequency.value = 1150;
                    filter.Q.value = 0.7;
                    filter.connect(this.ctx.destination);
                    this.masterLowpass = filter;
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                void this.ctx.resume().catch(() => {
                    // Ignore autoplay-policy errors before user gesture
                });
            }
        } catch {
            return null;
        }

        if (!this.ctx || !this.masterLowpass) return null;
        return { ctx: this.ctx, destination: this.masterLowpass };
    }

    private playTone({
        freqStart,
        freqEnd = freqStart,
        duration,
        peakGain = 0.2,
        delay = 0,
        attack = 0.012
    }: ToneOptions): void {
        const audio = this.ensureOutput();
        if (!audio) return;

        const { ctx, destination } = audio;
        const startTime = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freqStart, startTime);
        if (freqEnd !== freqStart) {
            osc.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration);
        }

        // Smooth attack & tail envelope eliminates clicks on note start/stop
        const safeAttack = Math.min(attack, duration * 0.4);
        const scaledPeak = Math.max(0.002, peakGain * this.sfxVolume);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(scaledPeak, startTime + safeAttack);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(destination);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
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
    }

    public playPop(): void {
        this.playTone({ freqStart: 320, freqEnd: 460, duration: 0.09, peakGain: 0.35, attack: 0.008 });
    }

    public playSuccess(): void {
        // Warm C-major marimba arpeggio (all <= 660Hz)
        [392.0, 440.0, 523.25, 659.25].forEach((freq, i) => {
            this.playTone({ freqStart: freq, duration: 0.32, peakGain: 0.28, delay: i * 0.06, attack: 0.014 });
        });
    }

    public playVictory(): void {
        // Mellow celebratory chord progression without sharp high partials
        [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
            this.playTone({ freqStart: freq, duration: 0.48, peakGain: 0.3, delay: i * 0.075, attack: 0.016 });
        });
    }

    public playTick(): void {
        // Soft muted woodblock tick instead of harsh 1100Hz triangle
        this.playTone({ freqStart: 480, freqEnd: 340, duration: 0.065, peakGain: 0.24, attack: 0.006 });
    }

    public playTurnStart(): void {
        [261.63, 329.63, 392.0].forEach((freq) => {
            this.playTone({ freqStart: freq, duration: 0.6, peakGain: 0.16, attack: 0.08 });
        });
    }

    public playJoin(): void {
        // Welcoming ascending two-note chime
        [392.0, 523.25].forEach((freq, i) => {
            this.playTone({ freqStart: freq, duration: 0.32, peakGain: 0.26, delay: i * 0.11, attack: 0.014 });
        });
    }

    public playMessage(): void {
        this.playTone({ freqStart: 580, freqEnd: 680, duration: 0.07, peakGain: 0.14, attack: 0.008 });
    }
}

export const soundManager = new SoundManager();
