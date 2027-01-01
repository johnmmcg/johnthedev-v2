/* The globe on /coffee: a sphere on a canvas that only turns west to east, with a pin for
   each coffee laid over it. It draws when something moved and never while it is off
   screen. A sideways drag turns it, and an up or down drag scrolls the page. */
import { geoOrthographic, geoPath, type GeoPermissibleObjects } from "d3-geo";
import world from "../constants/world.json";
import { reducedMotion } from "./motion";

export type Spot = { lat: number; lon: number; country: string };

/* The tilt never changes: the coffee belt sits in the middle. */
const TILT = -2;
const NORTH = 25;
const SOUTH = -30;
const RAD = Math.PI / 180;
/* How far from a pin a tap still counts, in pixels. */
const REACH = 26;
/** How many degrees a flick of the wrist can add. */
const FARTHEST = 30;

const wrap = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;

/** The nearest spot to a longitude, going the short way round. */
const nearest = (spots: readonly Spot[], lon: number) => {
  const away = spots.map((spot) => Math.abs(wrap(spot.lon - lon)));
  return away.indexOf(Math.min(...away));
};

/* A ring in world.json is its first point, then steps to the next, in tenths of a degree. */
const ring = (steps: number[]) => {
  let x = 0;
  let y = 0;
  const points: [number, number][] = [];
  for (let i = 0; i < steps.length; i += 2) {
    x += steps[i];
    y += steps[i + 1];
    points.push([x / 10, y / 10]);
  }
  return points;
};
const shape = (places: number[][][]): GeoPermissibleObjects => ({
  type: "MultiPolygon",
  coordinates: places.map((rings) => rings.map(ring)),
});
const parallel = (lat: number): GeoPermissibleObjects => ({
  type: "LineString",
  coordinates: Array.from({ length: 121 }, (_, i) => [i * 3 - 180, lat]),
});
/* The belt, in pieces no wider than 30 degrees, so none is taken for its own outside. */
const belt: GeoPermissibleObjects = {
  type: "MultiPolygon",
  coordinates: Array.from({ length: 12 }, (_, i) => {
    const along = Array.from({ length: 11 }, (_, j) => i * 30 - 180 + j * 3);
    const top = along.map((lon) => [lon, NORTH]);
    const bottom = along.toReversed().map((lon) => [lon, SOUTH]);
    return [[[along[0], SOUTH], ...top, ...bottom]];
  }),
};

const cream = (share: number) =>
  `color-mix(in srgb, var(--unfurl-cream) ${share}%, var(--unfurl-ink))`;

export function makeGlobe(
  stage: HTMLElement,
  options: {
    spots: readonly Spot[];
    pins: readonly HTMLElement[];
    /** A color for each country in world.json's homes. */
    homes: Record<string, string>;
    /** A coffee was tapped, or the globe was let go of near it. */
    onPick: (index: number) => void;
  },
) {
  const { spots, pins, homes, onPick } = options;
  const canvas = stage.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const projection = geoOrthographic().clipAngle(90).precision(0.5);
  const path = geoPath(projection, ctx);

  const land = shape(world.land);
  const growers = shape(world.growers);
  const own = Object.entries(world.homes).map(
    ([name, places]) => [name, shape(places)] as const,
  );
  const lines = [parallel(NORTH), parallel(SOUTH)];

  /* Colors come from the site's tokens, so the globe follows the theme. */
  const tokens: Record<string, string> = {
    line: "var(--unfurl-cream)",
    sea: cream(7),
    belt: "color-mix(in srgb, var(--field-dev) 34%, var(--unfurl-ink))",
    land: cream(16),
    coast: cream(60),
    beltLand: "color-mix(in srgb, var(--field-dev) 20%, var(--unfurl-ink))",
    beltCoast: "var(--unfurl-ink)",
    grows: cream(46),
    border: "var(--unfurl-ink)",
    ...homes,
  };
  /* In high contrast there are only the visitor's own few colors, so it is a line map: land
     is an outline, the belt lies between two bold dashed lines, every country with a coffee
     here is filled in, and the one on show has the color of what's selected. */
  const forced = matchMedia("(forced-colors: active)");
  const system: Record<string, string> = {
    line: "CanvasText",
    sea: "Canvas",
    belt: "Canvas",
    land: "Canvas",
    coast: "CanvasText",
    beltLand: "Canvas",
    beltCoast: "CanvasText",
    grows: "Canvas",
    border: "CanvasText",
    home: "CanvasText",
    chosen: "Highlight",
    cut: "Canvas",
  };
  const color: Record<string, string> = {};
  function readColors() {
    const probe = document.createElement("i");
    probe.hidden = true;
    probe.style.setProperty("forced-color-adjust", "none");
    stage.append(probe);
    for (const [name, value] of Object.entries(
      forced.matches ? system : tokens,
    )) {
      probe.style.color = value;
      color[name] = getComputedStyle(probe).color;
    }
    probe.remove();
  }

  let width = 0;
  let height = 0;
  let sharp = 1;
  let radius = 0;
  let lon = spots[0].lon;
  let active = 0;
  /* Where it is headed, the point on the way there that it follows, and how fast it is
     turning, in degrees a second. */
  let goal: number | null = null;
  let aim = lon;
  let speed = 0;
  let frame = 0;
  let last = 0;
  let onScreen = false;
  /* How much each country's outline is thickened: 1 for the one on show. */
  const bold: Record<string, number> = {};
  const boldTo = (name: string) => Number(name === spots[active].country);

  function draw() {
    if (!width) return;
    const x = width / 2;
    const y = height / 2;
    projection.scale(radius).translate([x, y]).rotate([-lon, -TILT]);
    const trace = (what: GeoPermissibleObjects) => {
      ctx.beginPath();
      path(what);
    };
    const fill = (what: GeoPermissibleObjects, name: string) => {
      trace(what);
      ctx.fillStyle = color[name];
      ctx.fill();
    };
    const edge = (name: string, wide: number) => {
      ctx.strokeStyle = color[name];
      ctx.lineWidth = wide;
      ctx.stroke();
    };
    const disc = () => {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 7);
    };

    ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.save();
    disc();
    ctx.fillStyle = color.sea;
    ctx.fill();
    ctx.clip();
    fill(land, "land");
    edge("coast", 1);

    /* The belt is lit, and so is every country in it that grows coffee. */
    ctx.save();
    trace(belt);
    ctx.clip();
    ctx.fillStyle = color.belt;
    ctx.fillRect(0, 0, width, height);
    fill(land, "beltLand");
    edge("beltCoast", 1.25);
    fill(growers, "grows");
    edge("border", 1.25);
    for (const [name, home] of own) {
      const wide = 1.25 + 1.25 * (bold[name] ??= boldTo(name));
      if (forced.matches) {
        fill(home, name === spots[active].country ? "chosen" : "home");
        edge("cut", wide);
      } else {
        fill(home, name);
        edge("border", wide);
      }
    }
    ctx.restore();

    ctx.setLineDash(forced.matches ? [8, 6] : [2, 7]);
    for (const line of lines) {
      trace(line);
      edge("line", forced.matches ? 2.5 : 1.5);
    }
    ctx.setLineDash([]);
    ctx.restore();
    disc();
    edge("line", 2);

    spots.forEach((spot, i) => {
      const [px, py, front] = place(spot);
      const pin = pins[i];
      pin.style.transform = `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px)`;
      pin.style.opacity = Math.min(1, Math.max(0, (front - 0.1) / 0.2)).toFixed(
        2,
      );
    });
  }

  /* Where a spot is on the stage, and how far it faces you: 1 is straight on. */
  function place({ lat, lon: at }: Spot) {
    const turn = (at - lon) * RAD;
    const up = lat * RAD;
    const tilt = TILT * RAD;
    const flat = Math.cos(up);
    return [
      width / 2 + radius * flat * Math.sin(turn),
      height / 2 -
        radius *
          (Math.cos(tilt) * Math.sin(up) -
            Math.sin(tilt) * flat * Math.cos(turn)),
      Math.sin(tilt) * Math.sin(up) + Math.cos(tilt) * flat * Math.cos(turn),
    ] as const;
  }

  /* It is drawn along like a weight on a spring that never overshoots, and what draws it
     sets off for the goal just ahead of it. So it starts as gently as it stops, and a new
     goal in the middle of a turn bends the turn and doesn't restart it. */
  const LEAD = 9;
  const PULL = 9;
  function step(now: number) {
    frame = 0;
    if (goal === null) return;
    const dt = Math.min(0.048, (now - last) / 1000 || 0.016);
    last = now;
    const left = wrap(goal - aim) * Math.exp(-LEAD * dt);
    aim = wrap(goal - left);
    const off = wrap(lon - aim);
    const pace = speed + PULL * off;
    const fade = Math.exp(-PULL * dt);
    const next = (off + pace * dt) * fade;
    speed = (speed - PULL * pace * dt) * fade;
    lon = wrap(aim + next);
    let still = Math.abs(wrap(goal - lon)) < 0.02 && Math.abs(speed) < 0.5;
    for (const name in bold) {
      const short = (boldTo(name) - bold[name]) * Math.exp(-LEAD * dt);
      bold[name] = boldTo(name) - short;
      if (Math.abs(short) > 0.02) still = false;
    }
    if (still) rest(goal);
    else wake();
    draw();
  }
  /** Stops it at a longitude. */
  function rest(at: number) {
    lon = at;
    goal = null;
    speed = 0;
    for (const name in bold) bold[name] = boldTo(name);
  }
  function wake() {
    if (!frame && onScreen) frame = requestAnimationFrame(step);
  }

  function show(index: number, turn = true) {
    pins[active].removeAttribute("data-on");
    active = index;
    pins[active].setAttribute("data-on", "");
    if (turn && onScreen && !reducedMotion()) {
      if (goal === null) {
        aim = lon;
        last = performance.now();
      }
      goal = spots[index].lon;
      wake();
    } else rest(spots[index].lon);
    draw();
  }

  /* Dragging. Until it has gone sideways a little it may still be a tap or a scroll. */
  let drag: { x: number; t: number; id: number; on: boolean } | null = null;
  let dragged = false;
  stage.addEventListener("pointerdown", (event) => {
    if (event.button || drag) return;
    dragged = false;
    drag = {
      x: event.clientX,
      t: event.timeStamp,
      id: event.pointerId,
      on: false,
    };
  });
  stage.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const across = event.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(across) < 6) return;
      drag.on = dragged = true;
      drag.x = event.clientX;
      drag.t = event.timeStamp;
      goal = null;
      speed = 0;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = "";
      return;
    }
    const turned = -across / (radius * RAD);
    const seconds = Math.max(1, event.timeStamp - drag.t) / 1000;
    speed = speed * 0.4 + (turned / seconds) * 0.6;
    lon = wrap(lon + turned);
    drag.x = event.clientX;
    drag.t = event.timeStamp;
    draw();
  });
  const release = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    const { on, t } = drag;
    drag = null;
    delete stage.dataset.dragging;
    if (!on) return;
    if (event.type === "pointercancel" || event.timeStamp - t > 90) speed = 0;
    // It settles on the nearest coffee, a little ahead if it was thrown, but never far.
    const ahead = Math.max(-FARTHEST, Math.min(FARTHEST, speed * 0.22));
    onPick(nearest(spots, lon + ahead));
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  stage.addEventListener("click", (event) => {
    if (dragged) return;
    const box = stage.getBoundingClientRect();
    let best = REACH;
    let hit = -1;
    spots.forEach((spot, i) => {
      const [x, y, front] = place(spot);
      const away = Math.hypot(
        x - (event.clientX - box.left),
        y - (event.clientY - box.top),
      );
      if (front > 0.2 && away < best) {
        best = away;
        hit = i;
      }
    });
    if (hit >= 0) onPick(hit);
  });

  function size() {
    const box = stage.getBoundingClientRect();
    if (!box.width) return;
    sharp = Math.min(window.devicePixelRatio || 1, 3);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    /* Wider than the stage is tall: its top and bottom run off the band, and its corners
       are left clear for the buttons in them. */
    radius = Math.min(width * 0.445, height * 0.86);
    draw();
  }
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    last = performance.now();
    if (onScreen) wake();
  }).observe(stage);
  const repaint = () => {
    readColors();
    draw();
  };
  new MutationObserver(repaint).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  for (const query of [forced, matchMedia("(prefers-color-scheme: dark)")]) {
    query.addEventListener("change", repaint);
  }
  readColors();
  size();

  return { show };
}
