export class SoundEngine {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private engineGain: GainNode | null = null;
    private engineSource: AudioBufferSourceNode | null = null;
    private engineLoading = false;
    private disposed = false;

    private skidGain: GainNode | null = null;
    private noiseBuffer: AudioBuffer | null = null;

    private muted = false;
    private unlocked = false;

    constructor(initialMuted = false) {
        this.muted = initialMuted
    }

    public unlock() {
        if(!this.ctx) {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if(!AudioCtx) return

            this.ctx = new AudioCtx()
            const compressor = this.ctx.createDynamicsCompressor()
            this.masterGain = this.ctx.createGain()
            
            this.masterGain.gain.value = this.muted ? 0 : 0.75;

            compressor.connect(this.masterGain);
            this.masterGain.connect(this.ctx.destination);

            const sampleRate = this.ctx.sampleRate;
            const length = Math.floor(sampleRate * 1.5);
            this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
            const data = this.noiseBuffer.getChannelData(0);
            for (let i = 0; i < length; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            this.engineGain = this.ctx.createGain();
            this.engineGain.gain.value = 0;
            this.engineGain.connect(compressor);
            void this.loadEngineSample();

            const skidSource = this.ctx.createBufferSource();
            skidSource.buffer = this.noiseBuffer;
            skidSource.loop = true;

            const skidFilter = this.ctx.createBiquadFilter();
            skidFilter.type = 'bandpass';
            skidFilter.frequency.value = 680;
            skidFilter.Q.value = 1.6;

            this.skidGain = this.ctx.createGain();
            this.skidGain.gain.value = 0;

            skidSource.connect(skidFilter);
            skidFilter.connect(this.skidGain);
            this.skidGain.connect(compressor);
            skidSource.start();
        }
        if (!this.ctx) return;
        if (this.ctx.state === 'suspended') {
            void this.ctx.resume()
        }
        this.unlocked = true
    }

    private async loadEngineSample() {
        if (!this.ctx || !this.engineGain || this.engineSource || this.engineLoading) return;
        this.engineLoading = true;
        try {
            const url = `${import.meta.env.BASE_URL}v8-idle.mp3`;
            const res = await fetch(url);
            if (!res.ok) return;
            const buf = await res.arrayBuffer();
            if (this.disposed || !this.ctx || !this.engineGain) return;

            const audioBuffer = await this.ctx.decodeAudioData(buf);
            if (this.disposed || !this.ctx || !this.engineGain) return;

            const source = this.ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.loop = true;
            source.playbackRate.value = 0.75;
            source.connect(this.engineGain);
            source.start(0);
            this.engineSource = source;
        } catch {
            // Ignore fetch/decode errors if context closes mid-load
        } finally {
            this.engineLoading = false;
        }
    }

    public setMuted(muted: boolean) {
        this.muted = muted;
        if (this.ctx && this.masterGain) {
            this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.75, this.ctx.currentTime, 0.03);
        }
    }

    public isMuted(): boolean {
        return this.muted;
    }

    public updateLoop(speed: number, boostFactor: number, steer: number, isDriving: boolean) {
        if (!this.ctx || !this.unlocked || !this.engineGain || !this.skidGain) {
            return;
        }

        const now = this.ctx.currentTime;
        const speedNorm = Math.min(1, Math.max(0, speed / 40));

        const targetVol = isDriving ? 0.35 + speedNorm * 0.2 + boostFactor * 0.15 : 0;
        this.engineGain.gain.setTargetAtTime(targetVol, now, 0.06);

        if (this.engineSource) {
            const rate = 0.72 + speedNorm * 0.75 + boostFactor * 0.32;
            this.engineSource.playbackRate.setTargetAtTime(rate, now, 0.08);
        }

        const steerMag = Math.abs(steer);
        const skidVol = isDriving && steerMag > 0.08 ? Math.min(0.14, steerMag * 0.14) : 0;
        this.skidGain.gain.setTargetAtTime(skidVol, now, 0.04);
    }

    public playWarningHorn() {
        if (!this.ctx || !this.masterGain || !this.unlocked || this.muted) return;
        const ctx = this.ctx;
        const master = this.masterGain;
        const now = ctx.currentTime;

        [0, 0.24].forEach((offset) => {
            const start = now + offset;
            const stop = start + 0.17;
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(720, start);
            filter.Q.value = 1.4;

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, stop);

            for (const freq of [210, 272]) {
                const osc = ctx.createOscillator();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, start);
                osc.connect(filter);
                osc.start(start);
                osc.stop(stop);
            }

            filter.connect(gain);
            gain.connect(master);
        });
    }

    public playDodgeWhoosh() {
        if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.unlocked || this.muted) return;
        const now = this.ctx.currentTime;

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1250, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.28);
        filter.Q.value = 1.8;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.2, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start(now);
        src.stop(now + 0.31);
    }

    public playHit(isFatal: boolean) {
        if (!this.ctx || !this.masterGain || !this.noiseBuffer || !this.unlocked || this.muted) return;
        const now = this.ctx.currentTime;
        const dur = isFatal ? 0.75 : 0.28;

        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(isFatal ? 95 : 115, now);
        sub.frequency.exponentialRampToValueAtTime(26, now + dur);

        subGain.gain.setValueAtTime(isFatal ? 0.5 : 0.36, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        sub.connect(subGain);
        subGain.connect(this.masterGain);
        sub.start(now);
        sub.stop(now + dur + 0.02);

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(isFatal ? 520 : 920, now);
        filter.Q.value = 0.9;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(isFatal ? 0.38 : 0.26, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.85);

        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.masterGain);
        src.start(now);
        src.stop(now + dur);

        if (isFatal) {
            const stall = this.ctx.createOscillator();
            const sGain = this.ctx.createGain();
            stall.type = 'sawtooth';
            stall.frequency.setValueAtTime(220, now);
            stall.frequency.exponentialRampToValueAtTime(38, now + 0.85);

            sGain.gain.setValueAtTime(0.14, now);
            sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

            stall.connect(sGain);
            sGain.connect(this.masterGain);
            stall.start(now);
            stall.stop(now + 0.86);
        }
    }

    public playUiClick() {
        if (!this.ctx || !this.masterGain || !this.unlocked || this.muted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.05);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.06);
    }

    public dispose() {
        this.disposed = true;
        try {
            this.engineSource?.stop();
        } catch {
            // Already stopped
        }
        this.engineSource = null;
        if (this.ctx) {
            void this.ctx.close();
            this.ctx = null;
        }
    }
}
