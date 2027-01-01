/* A small QR encoder, for the code on the back of a share card. It runs when the site is
   built and never in the browser. Byte mode, version 3 (29 modules), error correction M:
   up to 42 bytes, enough for the longest address a card has. */
const SIZE = 29;
const DATA_WORDS = 44;
const CHECK_WORDS = 26;

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x <<= 1;
  if (x & 0x100) x ^= 0x11d;
}
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
const mul = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function remainder(data: number[], degree: number) {
  let gen = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= mul(gen[j], EXP[i]);
    }
    gen = next;
  }
  const rem = new Array<number>(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem.shift()!;
    rem.push(0);
    for (let j = 0; j < degree; j++) rem[j] ^= mul(gen[j + 1], factor);
  }
  return rem;
}

function codewords(text: string) {
  const bytes = [...new TextEncoder().encode(text)];
  if (bytes.length > 42) throw new Error(`Too long for the code: ${text}`);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const byte of bytes) push(byte, 8);
  push(0, Math.min(4, DATA_WORDS * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  }
  for (let pad = 0xec; data.length < DATA_WORDS; pad ^= 0xec ^ 0x11) {
    data.push(pad);
  }
  return [...data, ...remainder(data, CHECK_WORDS)];
}

const MASKS: ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function build(text: string, mask: number) {
  const m: (number | null)[][] = Array.from({ length: SIZE }, () =>
    new Array<number | null>(SIZE).fill(null),
  );
  const set = (r: number, c: number, v: number) => {
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) m[r][c] = v;
  };
  const finder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const inside = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const ring = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        set(r0 + r, c0 + c, inside && (ring || core) ? 1 : 0);
      }
    }
  };
  finder(0, 0);
  finder(0, SIZE - 7);
  finder(SIZE - 7, 0);
  // The alignment pattern, centered on 22, 22.
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      set(22 + r, 22 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1 ? 1 : 0);
    }
  }
  // Timing.
  for (let i = 8; i < SIZE - 8; i++) {
    m[6][i] = i % 2 === 0 ? 1 : 0;
    m[i][6] = i % 2 === 0 ? 1 : 0;
  }
  // The dark module, and room for the format bits.
  m[SIZE - 8][8] = 1;
  const reserve = (r: number, c: number) => {
    if (m[r][c] === null) m[r][c] = 0;
  };
  for (let i = 0; i <= 8; i++) {
    reserve(8, i);
    reserve(i, 8);
  }
  for (let i = 0; i < 8; i++) {
    reserve(8, SIZE - 1 - i);
    reserve(SIZE - 1 - i, 8);
  }
  const fixed = m.map((row) => row.map((v) => v !== null));

  const stream: number[] = [];
  for (const byte of codewords(text)) {
    for (let i = 7; i >= 0; i--) stream.push((byte >> i) & 1);
  }
  let at = 0;
  let up = true;
  for (let right = SIZE - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let i = 0; i < SIZE; i++) {
      const r = up ? SIZE - 1 - i : i;
      for (const c of [right, right - 1]) {
        if (fixed[r][c]) continue;
        const bit = at < stream.length ? stream[at] : 0;
        at++;
        m[r][c] = bit ^ (MASKS[mask](r, c) ? 1 : 0);
      }
    }
    up = !up;
  }

  // Format bits: level M is 00, then the mask.
  let rem = mask;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
  const format = ((mask << 10) | rem) ^ 0x5412;
  const bit = (i: number) => (format >> i) & 1;
  for (let i = 0; i <= 5; i++) m[i][8] = bit(i);
  m[7][8] = bit(6);
  m[8][8] = bit(7);
  m[8][7] = bit(8);
  for (let i = 9; i < 15; i++) m[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i++) m[8][SIZE - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) m[SIZE - 15 + i][8] = bit(i);
  m[SIZE - 8][8] = 1;
  return m as number[][];
}

function penalty(m: number[][]) {
  let score = 0;
  const lines = [...m, ...m[0].map((_, c) => m.map((row) => row[c]))];
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= SIZE; i++) {
      if (i < SIZE && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    const s = line.join("");
    for (const pattern of ["10111010000", "00001011101"]) {
      let from = 0;
      while ((from = s.indexOf(pattern, from)) >= 0) {
        score += 40;
        from++;
      }
    }
  }
  for (let r = 0; r < SIZE - 1; r++) {
    for (let c = 0; c < SIZE - 1; c++) {
      const v = m[r][c];
      if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) {
        score += 3;
      }
    }
  }
  const dark = m.flat().reduce((a, b) => a + b, 0);
  score += Math.floor(Math.abs((dark * 100) / (SIZE * SIZE) - 50) / 5) * 10;
  return score;
}

/** The modules of the code for `text`, as 29 rows of 0 and 1. */
export function qr(text: string) {
  let best: { m: number[][]; score: number } | null = null;
  for (let mask = 0; mask < 8; mask++) {
    const m = build(text, mask);
    const score = penalty(m);
    if (!best || score < best.score) best = { m, score };
  }
  return best!.m;
}
