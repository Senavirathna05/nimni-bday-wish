/**
 * Gentle, original romantic piano loop synthesised live with the Web Audio API.
 * No recorded/copyrighted music is used.
 */
type Chord = { bass: number; arp: number[] };

const PROGRESSION: Chord[] = [
  { bass: 41, arp: [53, 57, 60, 64, 65] }, // Fmaj7
  { bass: 43, arp: [55, 59, 62, 64, 67] }, // G6
  { bass: 40, arp: [52, 55, 59, 62, 64] }, // Em7
  { bass: 45, arp: [57, 60, 64, 67, 69] }, // Am7
];
const ARP_PATTERN = [0, 2, 3, 4, 3, 2, 1, 2];
const MELODY: (number | null)[][][] = [
  [[76, 74], [74, 71], [71, 67], [72, 76]],
  [[72, 69], [71, 74], [67, 71], [69, null]],
];
const EIGHTH = 60 / 66 / 2;
const MAX_GAIN = 0.7;

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class AmbientPiano {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private step = 0;
  private volume = 0.55;
  playing = false;

  /** Must be called synchronously inside a user gesture (click / submit). */
  prime() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 3;
      master.connect(comp).connect(ctx.destination);

      const bus = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3000;
      bus.connect(lp);

      const dry = ctx.createGain();
      dry.gain.value = 0.7;
      lp.connect(dry).connect(master);

      const reverb = ctx.createConvolver();
      reverb.buffer = this.makeImpulse(ctx, 3.6);
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      lp.connect(reverb).connect(wet).connect(master);

      this.ctx = ctx;
      this.master = master;
      this.bus = bus;
    }
    void this.ctx.resume();
  }

  start() {
    this.prime();
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    this.master.disconnect();
    this.master.connect(ctx.destination);
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.setTargetAtTime(this.volume * MAX_GAIN, now, 1.4);
    if (this.playing) return;
    this.playing = true;
    if (!this.timer) {
      this.nextTime = now + 0.15;
      this.timer = setInterval(() => this.schedule(), 60);
    }
  }

  stop() {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    this.playing = false;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(0, now);
    this.master.disconnect();
    void ctx.suspend();
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  dispose() {
    this.stop();
    const ctx = this.ctx;
    this.ctx = null;
    this.master = null;
    this.bus = null;
    if (ctx && ctx.state !== "closed") void ctx.close();
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.master && this.playing) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.master.gain.value, now);
      this.master.gain.setTargetAtTime(this.volume * MAX_GAIN, now, 0.25);
    }
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + 0.3) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += EIGHTH;
      this.step++;
    }
  }

  private playStep(step: number, time: number) {
    const barIndex = Math.floor(step / 8);
    const chord = PROGRESSION[barIndex % 4];
    if (!chord) return;
    const pos = step % 8;
    const human = () => (Math.random() - 0.5) * 0.015;

    if (pos === 0) {
      this.note(chord.bass, time, 0.2, 4.2);
      this.note(chord.bass + 12, time + 0.02, 0.1, 3.6);
    }
    const arpIndex = ARP_PATTERN[pos];
    const arpNote = arpIndex === undefined ? undefined : chord.arp[arpIndex];
    if (arpNote !== undefined) this.note(arpNote, time + human(), 0.085 + Math.random() * 0.03, 2.4);

    if (pos === 0 || pos === 4) {
      const phrase = MELODY[Math.floor(barIndex / 4) % 2];
      const m = phrase?.[barIndex % 4]?.[pos === 0 ? 0 : 1];
      if (m) this.note(m, time + 0.01, 0.14, 3.2);
    }
  }

  private note(midi: number, time: number, vel: number, dur: number) {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const f = midiToFreq(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(vel, time + 0.012);
    env.gain.exponentialRampToValueAtTime(vel * 0.28, time + 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    env.connect(this.bus);

    const partials: [number, number][] = [
      [1, 1],
      [2, 0.32],
      [3, 0.1],
      [4.01, 0.04],
    ];
    for (const [mult, amp] of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * mult;
      osc.detune.value = (Math.random() - 0.5) * 4;
      const g = ctx.createGain();
      g.gain.value = amp;
      osc.connect(g).connect(env);
      osc.start(time);
      osc.stop(time + dur + 0.1);
    }
  }

  private makeImpulse(ctx: AudioContext, seconds: number) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
      }
    }
    return buffer;
  }
}
