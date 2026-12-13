import { test } from "node:test";
import assert from "node:assert/strict";
import {
  wav,
  encode,
  parse,
  make,
  synth,
  stepAt,
  pinched,
  zoneIndex,
  rate,
} from "../src/music.js";
test("every 16-bit drum lane survives sharing", () => {
  for (let n = 0; n < 65536; n++) {
    const v = encode(120, 2, [n, 0, 1, 12, 423, 0]);
    assert.equal(parse(v).grid[0], n);
  }
  assert.equal(parse("bad"), null);
  assert.equal(parse(encode(0, 7, make(0))), null);
});
test("WAV is four bars with actual, finite samples", () => {
  const s = make(0).map((_, i) => synth(i));
  for (const a of s) {
    assert(a.every(Number.isFinite));
    assert(a.some((v) => Math.abs(v) > 0.1));
  }
  const out = wav(make(1), 120, s);
  assert.equal(out.byteLength, 44 + rate * 2 * 8);
  assert.equal(new DataView(out).getUint32(24, true), rate);
  assert(new Uint8Array(out, 44).some((n) => n));
});
test("quantization wraps across bar line", () => {
  const q = [
    { step: 15, at: 2 },
    { step: 0, at: 2.12 },
  ];
  assert.equal(stepAt(2.1, q), 0);
  assert.equal(stepAt(2.02, q), 15);
});
test("pinch hysteresis and nearest zone", () => {
  const h = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }));
  h[9].y = 1;
  h[8].x = 0.4;
  assert(!pinched(h, false));
  assert(pinched(h, true));
  assert.equal(
    zoneIndex(
      [
        [0.3, 0.4],
        [0.4, 0.4],
      ],
      0.39,
      0.4,
      2,
      0.14,
    ),
    1,
  );
  assert.equal(zoneIndex([[0.3, 0.4]], 0.46, 0.4, 2, 0.1), -1);
});
