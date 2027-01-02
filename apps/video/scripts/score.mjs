import { readFileSync } from "node:fs";

// Original 120 BPM stereo score. Write 16-bit little-endian PCM to stdout.
// node scripts/score.mjs | lame --silent -r -s 48 -b 256 - public/launch.mp3
// Seeded percussion keeps repeated renders identical.
const sampleRate = 48000,
  sampleCount = sampleRate * 41,
  channels = [new Float32Array(sampleCount), new Float32Array(sampleCount)],
  tau = 2 * Math.PI,
  sin = Math.sin;
let seed = 135;
function noise() {
  seed = (seed * 16807) % 2147483647;
  return seed / 1073741824 - 1;
}
function sound(at, len, gain, fn, pan = 0) {
  let start = Math.round(sampleRate * at);
  for (let i = 0; i < len * sampleRate && i + start < sampleCount; i++) {
    let t = i / sampleRate,
      level = fn(t) * gain * Math.min(1, (len - t) * 60);
    channels[0][start + i] += level * (1 - pan);
    channels[1][start + i] += level * (1 + pan);
  }
}
function bell(at, note, gain, pan = 0, decay = 4) {
  let angularFrequency = tau * 440 * 2 ** ((note - 69) / 12);
  sound(
    at,
    Math.min(3, 9 / decay),
    gain,
    (t) =>
      Math.min(1, t * 140) *
      Math.exp(-decay * t) *
      (sin(
        angularFrequency * t +
          1.1 * Math.exp(-18 * t) * sin(2 * angularFrequency * t),
      ) +
        0.29 * sin(angularFrequency * 2.002 * t) +
        0.11 * sin(angularFrequency * 3 * t)),
    pan,
  );
}
const chords = [
  [38, 57, 61, 64, 66, 69],
  [33, 57, 59, 61, 64, 68],
  [40, 56, 59, 62, 66, 71],
  [35, 54, 57, 61, 64, 66],
];
// Leave a pause before the reveal and space for the closing notes.
for (let bar = 0; bar < 17; bar++) {
  // The grid ends two beats earlier. Shorten the 13s bar and keep 120 BPM.
  const at = bar * 2 + (bar >= 4 && bar <= 6 ? 1 : 0);
  const steps = bar === 6 ? 4 : 8;

  const chord = chords[bar % 4];
  const intro = bar < 4;
  const level = intro ? 0.54 : 1;
  for (let i = 1; i < 5; i++)
    bell(at + i * 0.022, chord[i], level * 0.05, (i - 2.5) * 0.22, 1.25);
  for (let step = 0; step < steps; step++) {
    const time = at + step * 0.25;
    if (step % 2 === 0) {
      sound(
        time,
        0.39,
        0.15 * level,
        (t) =>
          sin(tau * (52 * t + 2.1 * (1 - Math.exp(-44 * t)))) *
          Math.exp(-15 * t) *
          Math.min(1, t * 240),
      );
    }
    if ([0, 3, 6].includes(step))
      bell(time, chord[0] + (step === 6 ? 12 : 0), 0.15 * level, 0, 3.9);
    if (!intro && step % 2) {
      // Round the attack and smooth the high-frequency noise in each hat.
      let previous = 0;
      sound(
        time,
        0.076,
        0.021 * level,
        (t) => {
          previous += 0.55 * (noise() - previous);
          return previous * Math.min(1, t / 0.004) * Math.exp(-59 * t);
        },
        step % 4 === 1 ? 0.4 : -0.4,
      );
    }
    if ([0, 3, 5, 6].includes(step) && (!intro || step < 4)) {
      let note = chord[[4, 3, 5, 2, 4, 2, 3, 1][(step + bar) % 8]] + 12;
      bell(time, note, 0.088 * level, step % 2 ? 0.29 : -0.25, 6);
      bell(time + 0.375, note, 0.023 * level, step % 2 ? -0.42 : 0.45, 7);
    }
  }
}
for (let [i, note] of [62, 66, 69, 76].entries())
  bell(9 + i * 0.125, note, 0.087, i * 0.13 - 0.2, 2.6);
// Three dry mouse switch takes from Sound, softened and trimmed to 60 ms.
// The sample bank is a canonical 48 kHz mono PCM16 WAV with a 44-byte header.
const clicks = readFileSync(
  new URL("./audio/mouse-clicks.wav", import.meta.url),
);
const takeSamples = Math.round(0.06 * sampleRate);
if (
  clicks.length !== 44 + 3 * takeSamples * 2 ||
  clicks.toString("ascii", 36, 40) !== "data"
) {
  throw new Error("Expected three 60 ms mouse clicks in PCM16 format");
}
function mouseClick(frame, take, gain) {
  const offset = 44 + take * takeSamples * 2;
  sound(frame / 30, 0.06, gain, (t) => {
    const index = Math.round(t * sampleRate);
    return clicks.readInt16LE(offset + index * 2) / 32768;
  });
}
const clickFrames = [162, 178, 193, 207, 739, 769, 787, 887];
for (const [index, frame] of clickFrames.entries()) {
  mouseClick(frame, index % 3, 0.19);
  mouseClick(frame + 3, (index + 1) % 3, 0.055);
}
for (let [at, notes] of [
  [26.37, [81, 88]],
  [33.9, [50, 57, 66, 73]],
  [35.9, [45, 59, 64, 69]],
  [38.3, [38, 57, 61, 66, 76]],
]) {
  notes.forEach((m, i) =>
    bell(
      at + i * 0.045,
      m,
      at < 30 ? 0.108 : 0.097,
      i * 0.09 - 0.15,
      at < 30 ? 5 : 1.8,
    ),
  );
}
// A second-order Butterworth high-pass reduces speaker excursion from
// the kick and bass fundamentals while leaving their upper harmonics audible.
function rollOffBass(samples, cutoff) {
  const k = Math.tan((Math.PI * cutoff) / sampleRate);
  const norm = 1 / (1 + Math.SQRT2 * k + k * k);
  const a1 = 2 * (k * k - 1) * norm;
  const a2 = (1 - Math.SQRT2 * k + k * k) * norm;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const y = norm * (x - 2 * x1 + x2) - a1 * y1 - a2 * y2;
    samples[i] = y;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
  }
}
for (const channel of channels) rollOffBass(channel, 90);

// Keep the output linear so simultaneous notes don't distort one another.
const out = Buffer.alloc(sampleCount * 4);
for (let i = 0; i < sampleCount; i++)
  for (let channel = 0; channel < 2; channel++)
    out.writeInt16LE(
      35000 *
        channels[channel][i] *
        Math.min(1, (sampleCount - i) / sampleRate),
      4 * i + 2 * channel,
    );
process.stdout.write(out);
