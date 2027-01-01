/* The picture on the card that counts every board: small boards running off all four edges. */
import { outlines } from "./shapes";

const NODE = 8;
const GAP = 2.5;
const BOARD = 50;

/** Draws once the canvas has a size, which on a phone is when the deck opens. */
export function drawField(canvas: HTMLCanvasElement) {
  const sized = new ResizeObserver(() => {
    if (!canvas.offsetWidth) return;
    sized.disconnect();
    draw(canvas);
  });
  sized.observe(canvas);
}

function draw(canvas: HTMLCanvasElement) {
  const { offsetWidth: width, offsetHeight: height } = canvas;
  const scale = Math.max(2, devicePixelRatio);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext("2d")!;
  const style = getComputedStyle(canvas);
  const inks = ["--red", "--blue", "--yellow"].map((name) =>
    style.getPropertyValue(name),
  );
  const paths = outlines.map((d) => new Path2D(d));

  // The same field every time.
  let seed = 7;
  const pick = () =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * 3);

  const board = (x: number, y: number) => {
    for (let i = 0; i < 16; i++) {
      const shape = pick();
      const left = x + (i % 4) * (NODE + GAP);
      const top = y + Math.floor(i / 4) * (NODE + GAP);
      const size = (scale * NODE) / 100;
      pen.setTransform(size, 0, 0, size, left * scale, top * scale);
      pen.fillStyle = inks[shape];
      pen.fill(paths[shape]);
    }
  };
  // Boards are centered, so the ones at the edges are cut evenly.
  const first = (length: number) =>
    (((length - BOARD + GAP + 5) / 2) % BOARD) - BOARD;
  for (let y = first(height); y < height; y += BOARD)
    for (let x = first(width); x < width; x += BOARD) board(x, y);
}
