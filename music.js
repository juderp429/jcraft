// The soundtrack. Nothing is recorded: every note is made on the spot, and the tune changes with what's happening.

// Each mood: speed in beats per minute, four chords (steps above A), and which instruments play.
const MOODS = {
  day: { bpm: 104, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]], drums: "easy", arp: 0.05, lead: 0.05, bass: 0.13, pad: 0.03 },
  night: { bpm: 76, chords: [[0, 3, 7, 14], [-4, 3, 7, 10], [-7, 0, 3, 8], [-5, 2, 5, 10]], drums: "none", arp: 0.045, lead: 0.03, bass: 0.09, pad: 0.045 },
  boss: { bpm: 164, chords: [[0, 3, 6, 12], [1, 4, 8, 13], [0, 3, 7, 12], [-2, 1, 6, 10]], drums: "hard", arp: 0.06, lead: 0.06, bass: 0.2, pad: 0.035 },
  raid: { bpm: 148, chords: [[0, 3, 7, 12], [0, 3, 8, 12], [-2, 2, 5, 10], [-1, 2, 5, 8]], drums: "hard", arp: 0.05, lead: 0.055, bass: 0.17, pad: 0.025 },
  drive: { bpm: 126, chords: [[0, 3, 7, 10], [3, 7, 10, 14], [-2, 2, 5, 9], [-4, 0, 3, 7]], drums: "dance", arp: 0.055, lead: 0.05, bass: 0.16, pad: 0.03 },
  ancient: { bpm: 92, chords: [[0, 7, 12, 15], [-2, 5, 10, 14], [-4, 3, 8, 12], [-5, 2, 7, 11]], drums: "tribal", arp: 0.03, lead: 0.06, bass: 0.17, pad: 0.04 },
  sea: { bpm: 66, chords: [[0, 7, 10, 14], [-4, 3, 7, 12], [-5, 2, 7, 10], [-7, 0, 5, 8]], drums: "none", arp: 0.05, lead: 0.02, bass: 0.08, pad: 0.05 },
};
// Beats are split into 4 steps; a bar has 16. x marks a hit.
const DRUMS = {
  none: { kick: "", snare: "", hat: "" },
  easy: { kick: "x.....x.x.......", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.xx" },
  dance: { kick: "x...x...x...x...", snare: "....x.......x..x", hat: "..x...x...x...xx" },
  tribal: { kick: "x..x..x...x.x...", snare: "......x.......x.", hat: "x...x..xx...x..x" },
  hard: { kick: "x..x..x.x..x..x.", snare: "....x.......x.xx", hat: "xxxxxxxxxxxxxxxx" },
};
const BASS = { easy: "x..x..x.x..x....", dance: "..x...x...x...x.", hard: "x.xxx.xxx.xxx.xx", tribal: "x.....x...x.....", none: "x.......x......." };
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19]; // a minor pentatonic never clashes with these chords

export class Music {
  constructor(context, output = context.destination) {
    this.context = context;
    this.mood = "day";
    this.step = 0;
    this.next = context.currentTime + 0.1;
    this.phrase = [];

    this.volume = context.createGain();
    const limiter = context.createDynamicsCompressor();
    this.volume.connect(limiter).connect(output);
    // An echo makes the high instruments sound wide.
    this.echo = context.createDelay(1);
    this.echo.delayTime.value = 0.32;
    const feedback = context.createGain(), wet = context.createGain();
    feedback.gain.value = 0.42;
    wet.gain.value = 0.4;
    this.echo.connect(feedback).connect(this.echo);
    this.echo.connect(wet).connect(this.volume);

    const length = context.sampleRate * 0.3;
    this.noise = context.createBuffer(1, length, context.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1;
  }

  tone(type, steps, at, length, loud, { cutoff = 6000, echo = false, attack = 0.01, detune = 0 } = {}) {
    const { context } = this, source = context.createOscillator(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.type = type;
    source.frequency.value = 220 * 2 ** (steps / 12);
    source.detune.value = detune;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(Math.max(200, cutoff * 0.35), at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(loud, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(this.volume);
    if (echo) gain.connect(this.echo);
    source.start(at);
    source.stop(at + length + 0.05);
  }

  kick(at) {
    const { context } = this, source = context.createOscillator(), gain = context.createGain();
    source.frequency.setValueAtTime(150, at);
    source.frequency.exponentialRampToValueAtTime(42, at + 0.12);
    gain.gain.setValueAtTime(0.5, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.28);
    source.connect(gain).connect(this.volume);
    source.start(at);
    source.stop(at + 0.3);
  }

  hiss(at, length, loud, pitch) { // snares and hi-hats
    const { context } = this, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = this.noise;
    filter.type = "highpass";
    filter.frequency.value = pitch;
    gain.gain.setValueAtTime(loud, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(filter).connect(gain).connect(this.volume);
    source.start(at);
    source.stop(at + length);
  }

  // Movie sounds.
  effect(kind) {
    const at = this.context.currentTime + 0.02;
    if (kind === "roar") { this.slide("sawtooth", 190, 48, at, 1.3, 0.5, 900); this.slide("square", 130, 40, at, 1.5, 0.25, 600); this.rumble(at, 1.3, 0.5, 900); }
    if (kind === "boom") { this.kick(at); this.slide("sine", 90, 28, at, 0.9, 0.9, 400); this.rumble(at, 1.1, 0.8, 350); }
    // "Twinkle, Twinkle, Little Star", like a music box
    if (kind === "lullaby") [0, 0, 7, 7, 9, 9, 7, null, 5, 5, 4, 4, 2, 2, 0].forEach((n, i) => { if (n !== null) { const f = 1046.5 * 2 ** (n / 12); this.slide("sine", f, f, at + i * 0.42, 0.7, 0.22, 6000); this.slide("sine", f * 3, f * 3, at + i * 0.42, 0.25, 0.05, 9000); } });
    if (kind === "twang") this.slide("triangle", 420, 150, at, 0.18, 0.4, 2500);
    if (kind === "saw") for (const wait of [0, 0.13]) this.rumble(at + wait, 0.11, 0.35, wait ? 2400 : 3600);
    if (kind === "buzz") { this.slide("sawtooth", 150, 210, at, 0.24, 0.16, 1600); this.rumble(at, 0.2, 0.12, 4200); }
    if (kind === "timber") { this.rumble(at, 0.5, 0.4, 1500); this.rumble(at + 0.35, 0.6, 0.7, 500); }
    if (kind === "whoosh") this.rumble(at, 0.18, 0.18, 2600);
    if (kind === "bang") { this.rumble(at, 0.35, 0.9, 1800); this.slide("sine", 160, 40, at, 0.25, 0.6, 700); }
    if (kind === "shot") this.rumble(at, 0.09, 0.4, 2200);
    if (kind === "laser") this.slide("sawtooth", 1500, 220, at, 0.18, 0.16, 5000);
    if (kind === "hypno") for (let i = 0; i < 4; i++) this.slide("sine", i % 2 ? 620 : 330, i % 2 ? 330 : 620, at + i * 0.4, 0.42, 0.16, 2400);
    if (kind === "scream") { this.slide("sawtooth", 2500, 1150, at, 0.75, 0.16, 5200); this.slide("square", 2560, 1120, at + 0.02, 0.7, 0.07, 4200); for (let i = 0; i < 7; i++) this.slide("triangle", 2300 - i * 130, 1900 - i * 130, at + i * 0.1, 0.11, 0.1, 5200); }
    if (kind === "zap") { this.slide("square", 1900, 90, at, 0.22, 0.14, 6000); this.rumble(at, 0.2, 0.2, 6000); }
    if (kind === "fire") this.rumble(at, 0.14, 0.13, 900);
    if (kind === "rocket") { this.rumble(at, 0.9, 0.5, 1300); this.slide("sawtooth", 120, 320, at, 0.7, 0.12, 900); }
    if (kind === "cannon") { this.kick(at); this.rumble(at, 0.6, 0.9, 700); this.slide("sine", 120, 30, at, 0.4, 0.8, 400); }
    if (kind === "whistle") this.slide("sine", 700, 1700, at, 0.9, 0.12, 6000);
    if (kind === "fuse") this.rumble(at, 0.7, 0.1, 5500);
    if (kind === "pop") this.slide("sine", 300, 900, at, 0.07, 0.3, 4000);
    if (kind === "hit") { this.rumble(at, 0.08, 0.5, 1400); this.slide("square", 260, 90, at, 0.09, 0.2, 1500); }
    if (kind === "pop") { this.slide("square", 900, 120, at, 0.05, 0.3, 5000); this.rumble(at, 0.06, 0.3, 5200); }
    if (kind === "snip") [0, 0.16, 0.32, 0.55, 0.71].forEach(t => this.slide("square", 3200, 2100, at + t, 0.04, 0.07, 7000));
    if (kind === "boing") this.slide("sine", 180, 620, at, 0.28, 0.4, 3000);
    if (kind === "splash") for (const wait of [0, 0.2, 0.4]) this.rumble(at + wait, 0.3, 0.2, 3000);
    if (kind === "click") this.slide("square", 1200, 700, at, 0.04, 0.16, 5000);
    if (kind === "bell") for (const [f, l] of [[880, 0.3], [1320, 0.16], [2210, 0.08]]) for (const wait of [0, 0.35]) this.slide("sine", f, f * 0.995, at + wait, 1.1, l, 7000);
    if (kind === "stomp") { this.slide("sine", 80, 30, at, 0.35, 0.9, 300); this.rumble(at, 0.25, 0.4, 250); }
    if (kind === "cheer") { this.rumble(at, 2.2, 0.28, 2600); for (let i = 0; i < 7; i++) this.slide("triangle", 380 + i * 60, 620 + i * 70, at + i * 0.09, 0.5, 0.06, 4000); }
    if (kind === "squeak") for (const wait of [0, 0.18]) this.slide("sine", 900, 1900, at + wait, 0.13, 0.25, 6000);
    if (kind === "siren") for (let i = 0; i < 6; i++) this.slide("square", i % 2 ? 620 : 830, i % 2 ? 620 : 830, at + i * 0.3, 0.29, 0.08, 2500);
    if (kind === "engine") { this.slide("sawtooth", 60, 240, at, 1.8, 0.3, 1100); this.slide("sawtooth", 63, 246, at, 1.8, 0.2, 1100); }
    if (kind === "beep") this.slide("square", 660, 660, at, 0.15, 0.12, 3000);
    if (kind === "tada") [3, 7, 10, 15].forEach((note, i) => this.tone("sawtooth", note, at + i * 0.09, 0.9, 0.14, { cutoff: 3500, echo: true }));
  }
  slide(type, from, to, at, length, loud, cutoff) { // a note that slides up or down
    const { context } = this, source = context.createOscillator(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.type = type;
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + length);
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(loud, at + Math.min(0.06, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(this.volume);
    source.start(at);
    source.stop(at + length);
  }
  rumble(at, length, loud, cutoff) { // low noise: growls, explosions and crowds
    const { context } = this, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = this.noise;
    source.loop = true;
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(loud, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(filter).connect(gain).connect(this.volume);
    source.start(at);
    source.stop(at + length);
  }

  // Writes the notes for the next moment. Call often; it stays a little ahead of what you hear.
  play(mood, ahead = 0.25) {
    const now = this.context.currentTime;
    if (this.next < now) this.next = now + 0.05; // the page was asleep
    while (this.next < now + ahead) {
      if (this.step % 16 === 0) this.mood = mood; // change tune on the bar line
      this.playStep(MOODS[this.mood], this.step, this.next);
      this.next += 15 / MOODS[this.mood].bpm;
      this.step++;
    }
  }

  playStep(mood, step, at) {
    const beat = 60 / mood.bpm, i = step % 16, bar = Math.floor(step / 16), chord = mood.chords[bar % 4], drums = DRUMS[mood.drums];
    const section = Math.floor(bar / 4) % 4; // 0: calm opening, 1 and 3: everything, 2: a breather
    if (section !== 2 || mood.drums === "hard") {
      if (drums.kick[i] === "x") this.kick(at);
      if (drums.snare[i] === "x") this.hiss(at, 0.16, 0.16, 1400);
    }
    if (drums.hat[i] === "x") this.hiss(at, i % 4 === 2 ? 0.09 : 0.04, i % 4 === 2 ? 0.07 : 0.04, 7000);
    if (BASS[mood.drums][i] === "x") this.tone("sawtooth", chord[0] - 24 + (i === 14 ? 12 : 0), at, beat * (mood.drums === "none" ? 1.8 : 0.45), mood.bass, { cutoff: 700 });
    if (i === 0) for (const note of chord) for (const detune of [-7, 7])
      this.tone("sawtooth", note, at, beat * 4.2, mood.pad, { cutoff: 1500, attack: beat * 0.7, detune });
    if (i % 2 === 0 || mood.drums !== "none") {
      const order = [0, 1, 2, 3, 2, 1, 3, 2][(step + bar) % 8];
      this.tone("square", chord[order] + 12, at, beat * 0.35, mood.arp * (i % 4 ? 0.6 : 1), { cutoff: 2600, echo: true });
    }
    // The melody: a fresh two-bar phrase, played twice so it sticks.
    if (section % 2 === 0) return;
    if (step % 64 === 0) {
      let place = 4;
      this.phrase = Array.from({ length: 32 }, (_, n) => {
        if (Math.random() > (n % 4 === 0 ? 0.8 : n % 2 === 0 ? 0.4 : 0.08)) return null;
        place = Math.max(0, Math.min(SCALE.length - 1, place + Math.floor(Math.random() * 5) - 2));
        return SCALE[place];
      });
    }
    const note = this.phrase[step % 32];
    if (note !== null && note !== undefined) this.tone("triangle", note + 12, at, beat * 1.1, mood.lead * 2, { echo: true, attack: 0.02 });
  }
}
