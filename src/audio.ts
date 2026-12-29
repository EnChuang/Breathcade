import type { Lane } from './level';

interface Voice {
  oscillator: OscillatorNode;
  gain: GainNode;
}

export class GameAudio {
  private context: AudioContext | null = null;
  private voices = new Set<Voice>();
  volume = 0.65;
  get muted() {
    return this.volume === 0;
  }

  get now(): number {
    return this.context?.currentTime ?? 0;
  }
  get state(): AudioContextState | 'unavailable' {
    return this.context?.state ?? 'unavailable';
  }

  async unlock(): Promise<void> {
    this.context ??= new AudioContext();
    if (this.context.state !== 'running') await this.context.resume();
  }

  onStateChange(callback: () => void): void {
    if (this.context) this.context.onstatechange = callback;
  }

  async suspend(): Promise<void> {
    this.stopAll();
    if (this.context?.state === 'running') await this.context.suspend();
  }

  stopAll(): void {
    for (const voice of this.voices) {
      try {
        voice.oscillator.stop();
      } catch {
        /* Already ended. */
      }
      voice.oscillator.disconnect();
      voice.gain.disconnect();
    }
    this.voices.clear();
  }

  tone(
    at: number,
    lane: Lane | 'count' | 'hit' | 'finish',
    length = 0.16,
  ): void {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const voice = { oscillator, gain };
    const frequency =
      lane === 'count'
        ? 440
        : lane === 'hit'
          ? 740
          : lane === 'finish'
            ? 880
            : [523.25, 659.25, 392][lane];
    oscillator.type = lane === 'count' ? 'square' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, at);
    if (lane === 0 || lane === 2)
      oscillator.frequency.exponentialRampToValueAtTime(
        frequency * (lane === 0 ? 1.5 : 0.68),
        at + length,
      );
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(
      this.volume * (lane === 'count' ? 0.055 : 0.16),
      at + 0.012,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.onended = () => {
      this.voices.delete(voice);
      oscillator.disconnect();
      gain.disconnect();
    };
    this.voices.add(voice);
    oscillator.start(at);
    oscillator.stop(at + length + 0.01);
  }
}
