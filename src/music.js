export const voices = ["Kick", "Snare", "Hi-hat", "Bass", "Chords", "Chime"];
export const kits = ["Sunset", "Velvet", "Arcade"];
export const colors = [
  "#ff895d",
  "#c9a7fc",
  "#ffd65c",
  "#70e1c1",
  "#ffaaca",
  "#86caff",
];
export const keys = "ASDFGH";
export const objects = ["Mug", "Notebook", "Keys", "Bottle", "Plant", "Lamp"];
export const patterns = [
  [
    "Pocket groove",
    "0 6 8 14",
    "4 12",
    "2 6 10 14",
    "0 3 7 10",
    "2 10",
    "3 11 14",
  ],
  [
    "Half past midnight",
    "0 3 10",
    "5 12",
    "0 2 4 6 8 10 12 14 15",
    "0 6 12",
    "0 8",
    "2 5 7 9 14",
  ],
  [
    "Side street",
    "0 4 8 12",
    "4 10 12",
    "2 3 6 9 10 14",
    "1 7 11 14",
    "3 6 11",
    "0 8 12 15",
  ],
];
export function make(i) {
  return Array.from(
    { length: 6 },
    (_, r) =>
      patterns[i]?.[r + 1]
        .split(" ")
        .reduce((acc, v) => acc | (1 << Number(v)), 0) ?? 0,
  );
}
export function encode(bpm, kit, grid) {
  return [bpm, kit, ...grid].map((n) => n.toString(36)).join(".");
}
export function parse(s) {
  if (!/^[0-9a-z]{1,4}(\.[0-9a-z]{1,4}){7}$/.test(s)) return null;
  const [bpm, kit, ...grid] = s.split(".").map((x) => parseInt(x, 36));
  return bpm >= 55 &&
    bpm <= 175 &&
    kit >= 0 &&
    kit < kits.length &&
    grid.every((n) => n <= 65535)
    ? { bpm, kit, grid }
    : null;
}
export const seconds = (bpm) => 15 / bpm;
export function stepAt(when, queue) {
  if (!queue.length) return 0;
  return queue.reduce((best, n) =>
    Math.abs(n.at - when) < Math.abs(best.at - when) ? n : best,
  ).step;
}
export function pinched(hand, held) {
  const d = (i, j) => Math.hypot(hand[i].x - hand[j].x, hand[i].y - hand[j].y);
  return d(4, 8) < d(0, 9) * (held ? 0.52 : 0.33);
}
export function zoneIndex(zones, x, y, aspect, radius) {
  let index = -1,
    limit = radius;
  zones.forEach(([a, b], i) => {
    const d = Math.hypot((a - x) * aspect, b - y);
    if (d < limit) {
      limit = d;
      index = i;
    }
  });
  return index;
}
export const rate = 44100;
// Render short, band-limited partials and deterministic noise into reusable mono voices.
export function synth(id, kit = 0) {
  const length = [0.44, 0.26, 0.14, 0.46, 0.72, 0.82][id],
    out = new Float32Array(Math.floor(length * rate));
  let rnd = 713,
    prev = 0,
    phase = 0;
  const tau = 2 * Math.PI,
    tune = [1, 0.841, 1.122][kit],
    hz = 110 * tune;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      a = t * tau;
    rnd = (Math.imul(1664525, rnd) + 1013904223) >>> 0;
    const n = rnd / 2147483648 - 1,
      hp = (n - prev) * 0.5;
    prev = n;
    let s = 0;
    switch (id) {
      case 0:
        phase += (tau * (53 + 139 * Math.exp(-t * 38)) * tune) / rate;
        s =
          Math.sin(phase) * Math.exp(-t * 9) * 0.96 +
          n * 0.1 * Math.exp(-t * 198);
        break;
      case 1:
        s =
          Math.sin(a * 186 * tune) * Math.exp(-t * 39) * 0.53 +
          n * 0.6 * Math.exp(-t * 15);
        break;
      case 2:
        s = (hp * 0.75 + Math.sin(a * 8000 * tune) * 0.17) * Math.exp(-t * 31);
        break;
      case 3:
        s =
          (Math.sin(a * hz) +
            Math.sin(a * hz * 2) * 0.28 +
            Math.sin(a * hz * 3) * 0.17) *
          Math.exp(-t * 6) *
          0.68;
        break;
      case 4:
        for (const h of [2, 2.3784, 2.9966, 3.5636])
          s +=
            (Math.sin(a * h * hz) + 0.14 * Math.sin(a * h * hz * 2)) *
            0.141 *
            Math.exp(-t * 4.6);
        break;
      case 5:
        s =
          (Math.sin(a * hz * 6) +
            Math.sin(a * hz * 12.08) * 0.45 +
            Math.sin(a * hz * 18.3) * 0.16) *
          0.42 *
          Math.exp(-t * 6);
    }
    if (kit === 2) s = Math.round(s * 13) / 13;
    out[i] = s * Math.min(1, i / (id < 3 ? 14 : 120), (out.length - i) / 800);
  }
  return out;
}
export function wav(grid, bpm, samples, bars = 4) {
  const per = seconds(bpm) * rate,
    count = Math.round(per * 16 * bars),
    mix = new Float32Array(count);
  for (let i = 0; i < 16 * bars; i++)
    grid.forEach((mask, row) => {
      if (mask & (1 << (i % 16))) {
        const start = Math.round(i * per),
          wave = samples[row];
        for (let j = 0; j < wave.length; j++)
          mix[(start + j) % count] += wave[j];
      }
    });
  const data = new ArrayBuffer(44 + count * 2),
    v = new DataView(data);
  function str(p, s) {
    [...s].forEach((a, i) => v.setUint8(p + i, a.charCodeAt(0)));
  }
  function u(p, x) {
    v.setUint32(p, x, true);
  }
  str(0, "RIFF");
  u(4, 36 + count * 2);
  str(8, "WAVEfmt ");
  u(16, 16);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  u(24, rate);
  u(28, rate * 2);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  u(40, count * 2);
  let max = 1;
  for (const n of mix) max = Math.max(max, Math.abs(n));
  for (let i = 0; i < count; i++)
    v.setInt16(44 + i * 2, (mix[i] / max) * 31000, true);
  return data;
}
