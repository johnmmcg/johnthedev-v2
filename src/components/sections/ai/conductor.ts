import { showLabel, Timers } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";
import type { tasks } from "../../../data/ai";

type Task = (typeof tasks)[number];
type State =
  "idle" | "planning" | "planned" | "working" | "failed" | "ready" | "merged";
type Step = "plan" | "build" | "test" | "review" | "merge";
type Face = "plan" | "cue" | "conduct" | "hold" | "finale";

const STEPS: Step[] = ["plan", "build", "test", "review", "merge"];
const FACES: Record<State, Face> = {
  idle: "plan",
  planning: "plan",
  planned: "cue",
  working: "conduct",
  failed: "hold",
  ready: "cue",
  merged: "finale",
};

/* The plan is written one part at a time. Each beat is long enough to read. */
const BEATS = [
  { part: "done", says: "First, what done looks like.", ms: 1900 },
  { part: "out", says: "What to leave out, so it stays small.", ms: 1900 },
  { part: "jobs", says: "Small pieces, one pull request each.", ms: 2300 },
  {
    part: "edges",
    says: "And what could break. Every edge case gets an owner.",
    ms: 2900,
  },
];
const BUILD_MS = 3200;
const TEST_MS = 2600;
const FIX_MS = 2800;
const REVIEW_MS = 2800;
/** A second click this soon was meant for the button's last label. */
const DOUBLE_CLICK_MS = 450;

class ConductorDemo extends HTMLElement {
  #lanes = [...this.querySelectorAll<HTMLElement>("[data-lane]")];
  #steps = [...this.querySelectorAll<HTMLElement>("[data-step]")];
  #tasks = [...this.querySelectorAll<HTMLInputElement>("input")];
  #face = this.querySelector<HTMLElement>("[data-face]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #main = this.querySelector<HTMLElement>("[data-main]")!;
  #reset = this.querySelector<HTMLElement>("[data-reset]")!;
  #timers = new Timers();
  #state: State = "idle";
  #since = 0;
  /** Its plan is there from the start, so there is nothing to clear back to. */
  #rests = this.hasAttribute("data-rest");
  /** Where the wait ends. The main button goes straight there. */
  #next = () => {};

  connectedCallback() {
    this.#main.addEventListener("click", () => {
      if (performance.now() - this.#since < DOUBLE_CLICK_MS) return;
      if (this.#state === "idle") this.#plan();
      else if (this.#state === "planned") this.#handOff();
      else if (this.#state === "failed") this.#sendBack();
      else if (this.#state === "ready") this.#merge();
      else if (this.#state !== "merged") {
        this.#timers.clear();
        this.#next();
      }
    });
    this.#reset.addEventListener("click", () => {
      if (this.#reset.ariaDisabled !== "true") this.#clear();
    });
    for (const task of this.#tasks) {
      task.addEventListener("change", () => this.#clear());
    }
    // The browser can bring back a choice from an earlier visit.
    this.#clear();
  }
  disconnectedCallback() {
    this.#timers.clear();
  }

  get #task(): Task {
    return JSON.parse(this.#tasks.find((task) => task.checked)!.dataset.task!);
  }

  #set(state: State, step: Step, say: string) {
    this.#state = this.dataset.state = state;
    this.#face.dataset.face = FACES[state];
    this.#since = performance.now();
    this.#main.ariaDisabled = String(state === "merged");
    this.#reset.ariaDisabled = String(state === "idle");
    showLabel(this.#main, state);
    this.#go(step, say);
  }
  /** Move the line of steps, and say what is going on. */
  #go(step: Step, say: string) {
    const now = STEPS.indexOf(step);
    this.#steps.forEach((el, i) => {
      el.dataset.is = i < now ? "past" : i === now ? "now" : "next";
      if (i === now) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    this.#say.textContent = say;
  }

  #write(name: string, text: string, inside: HTMLElement = this) {
    inside.querySelector(`[data-${name}]`)!.textContent = text;
  }
  #lane(i: number, state: string, doing: string) {
    this.#lanes[i].dataset.state = state;
    this.#write("doing", doing, this.#lanes[i]);
  }
  #all(state: string, doing: string) {
    this.#lanes.forEach((_, i) => this.#lane(i, state, doing));
  }

  #clear() {
    this.#timers.clear();
    const { done, leaveOut, pieces } = this.#task;
    this.dataset.written = "";
    this.#write("done", done);
    this.#write("out", leaveOut);
    pieces.forEach(({ job, edge }, i) => {
      this.#write("who", `Piece ${i + 1}`, this.#lanes[i]);
      this.#write("job", job, this.#lanes[i]);
      this.#write("edge", edge, this.#lanes[i]);
    });
    this.#all("idle", "");
    this.#set(
      "idle",
      "plan",
      "Pick a task. I scope it before any agent starts.",
    );
    if (this.#rests) {
      this.#lanes.forEach((lane, i) =>
        this.#write("who", `Agent ${i + 1}`, lane),
      );
      this.#all("waiting", "Standing by");
      this.#written("I scoped it first. The agents are standing by.");
      this.#reset.ariaDisabled = "true";
    }
  }

  #written(say: string) {
    this.dataset.written = BEATS.map(({ part }) => part).join(" ");
    this.#set("planned", "plan", say);
  }

  #plan() {
    this.#next = () => this.#written("That's the plan. Ready when you are.");
    if (reducedMotion()) return this.#next();
    let time = 0;
    BEATS.forEach(({ part, says, ms }, i) => {
      const write = () => {
        this.dataset.written += ` ${part}`;
        this.#say.textContent = says;
      };
      if (i === 0) {
        this.#set("planning", "plan", says);
        write();
      } else this.#timers.after(time, write);
      time += ms;
    });
    this.#timers.after(time, this.#next);
  }

  #handOff() {
    this.#lanes.forEach((lane, i) =>
      this.#write("who", `Agent ${i + 1}`, lane),
    );
    this.#all("working", "Building");
    this.#set(
      "working",
      "build",
      "They build at once, each in its own copy of the code.",
    );
    this.#next = () => this.#fail();
    if (reducedMotion()) return this.#next();
    this.#timers.after(BUILD_MS, () => {
      this.#all("working", "Testing");
      this.#go("test", "Now the tests. Every edge case has one.");
    });
    this.#timers.after(BUILD_MS + TEST_MS, this.#next);
  }

  #fail() {
    const { failing } = this.#task;
    this.#all("passed", "Tests pass");
    this.#lane(failing, "failed", "Test failed");
    this.#set(
      "failed",
      "test",
      `Hold on. Agent ${failing + 1} missed its edge case. It was in the plan, so a test caught it.`,
    );
  }

  #sendBack() {
    const { failing } = this.#task;
    this.#lane(failing, "working", "Fixing it");
    this.#set(
      "working",
      "test",
      `Agent ${failing + 1} fixes it and tests again. The others wait.`,
    );
    this.#next = () => this.#ready();
    if (reducedMotion()) return this.#next();
    this.#timers.after(FIX_MS, () => {
      this.#all("working", "In review");
      this.#go(
        "review",
        "All the tests pass. Now screenshots, and a review of each one.",
      );
    });
    this.#timers.after(FIX_MS + REVIEW_MS, this.#next);
  }

  #ready() {
    const { risk } = this.#task;
    this.#all("ready", "Ready");
    this.#set(
      "ready",
      "merge",
      `Tests pass. AI rates this high risk: ${risk}. I check it first.`,
    );
  }

  #merge() {
    this.#all("merged", "Merged");
    this.#set(
      "merged",
      "merge",
      `I checked it myself, because ${this.#task.risk}. Merged. Nice work, everyone.`,
    );
  }
}

customElements.define("conductor-demo", ConductorDemo);
