import { showLabel, Timers } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";

type DemoState = "idle" | "running" | "ready" | "merged";
type LaneState = DemoState | "failed";

const STAGES = [
  "Building",
  "Running tests",
  "Posting screenshots",
  "In review",
];
const TESTS = 1;
/* How long each agent spends on each stage, in ms. */
const PACE = [
  [620, 520, 480, 560],
  [760, 600, 520, 620],
  [900, 560, 500, 520],
];
const FIRST_START = 520;
const NEXT_START = 170;
const BETWEEN_STAGES = 140;
const SEND_BACK = 1150;

const FACES: Record<DemoState, string> = {
  idle: "thinking",
  running: "watching",
  ready: "calm",
  merged: "grin",
};

class Lane {
  state: LaneState = "idle";
  #job: HTMLElement;
  #doing: HTMLElement;
  #pips: HTMLElement[];

  constructor(private el: HTMLElement) {
    this.#job = el.querySelector("[data-job]")!;
    this.#doing = el.querySelector("[data-doing]")!;
    this.#pips = [...el.querySelectorAll<HTMLElement>(".pips i")];
  }

  set(state: LaneState, doing: string) {
    this.state = this.el.dataset.state = state;
    this.#doing.textContent = doing;
  }
  reset(job: string) {
    this.#job.textContent = job;
    this.el.toggleAttribute("data-again", false);
    this.clearPips();
    this.set("idle", "Waiting for a task");
  }
  clearPips() {
    for (const pip of this.#pips) delete pip.dataset.pip;
  }
  secondTry() {
    this.el.toggleAttribute("data-again", true);
  }
  start(stage: number, takes: number) {
    this.#pips[stage].style.setProperty("--takes", `${takes}ms`);
    this.#pips[stage].dataset.pip = "running";
    this.set("running", STAGES[stage]);
  }
  pass(stage: number) {
    this.#pips[stage].dataset.pip = "done";
  }
  fail(stage: number) {
    this.#pips[stage].dataset.pip = "failed";
    this.set("failed", "Tests failed");
  }
}

class ConductorDemo extends HTMLElement {
  #lanes = [...this.querySelectorAll<HTMLElement>(".lane")].map(
    (el) => new Lane(el),
  );
  #tasks = [...this.querySelectorAll<HTMLInputElement>("input")];
  #face = this.querySelector<HTMLElement>("[data-face]")!;
  #count = this.querySelector<HTMLElement>("[data-count]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #main = this.querySelector<HTMLElement>("[data-main]")!;
  #reset = this.querySelector<HTMLElement>("[data-reset]")!;
  #timers = new Timers();
  #state: DemoState = "idle";

  connectedCallback() {
    this.#main.addEventListener("click", () => {
      if (this.#state === "idle") this.#run();
      else if (this.#state === "ready") this.#merge();
    });
    this.#reset.addEventListener("click", () => {
      if (this.#state !== "idle") this.#clear();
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

  get #task() {
    return this.#tasks.find((task) => task.checked)!.dataset;
  }

  #set(state: DemoState, say: string) {
    this.#state = this.dataset.state = state;
    this.#face.dataset.face = FACES[state];
    this.#main.ariaDisabled = String(state === "running" || state === "merged");
    this.#reset.ariaDisabled = String(state === "idle");
    showLabel(this.#main, state);
    this.#say.textContent = say;
    this.#tally();
  }

  #tally() {
    const number = (state: LaneState) =>
      this.#lanes.filter((lane) => lane.state === state).length;
    const parts = [
      [number("merged"), "merged"],
      [number("ready"), "ready"],
      [number("running"), "in flight"],
      [number("failed"), "sent back"],
    ].flatMap(([n, name]) => (n ? `${n} ${name}` : []));
    this.#count.textContent = parts.join(", ") || "Nothing in flight";
  }

  #clear() {
    this.#timers.clear();
    const jobs: string[] = JSON.parse(this.#task.jobs!);
    this.#lanes.forEach((lane, i) => lane.reset(jobs[i]));
    this.#set("idle", "The thread is waiting for a task.");
  }

  #run() {
    const failing = Number(this.#task.failing);
    if (reducedMotion()) return this.#skipToReady(failing);

    for (const lane of this.#lanes) lane.state = "running";
    this.#set(
      "running",
      "Split into three small pull requests, one agent each.",
    );
    this.#lanes.forEach((lane, i) => this.#schedule(lane, i, i === failing));
  }

  /* Puts every step of one lane on the clock, from its start to "Ready to merge". */
  #schedule(lane: Lane, index: number, fails: boolean) {
    const agent = `Agent ${index + 1}`;
    let time = FIRST_START + index * NEXT_START;
    const at = (run: () => void) => this.#timers.after(time, run);

    const work = (stage: number) => {
      const takes = PACE[index][stage];
      at(() => {
        lane.start(stage, takes);
        this.#tally();
      });
      time += takes;
    };
    const pass = (stage: number) => {
      at(() => lane.pass(stage));
      time += BETWEEN_STAGES;
    };

    if (fails) {
      for (let stage = 0; stage < TESTS; stage++) {
        work(stage);
        pass(stage);
      }
      work(TESTS);
      at(() => {
        lane.fail(TESTS);
        this.#face.dataset.face = "checking";
        this.#say.textContent = `${agent}'s tests failed. The thread sent it back with the failing test.`;
        this.#tally();
      });
      time += SEND_BACK;
      at(() => {
        lane.clearPips();
        lane.secondTry();
      });
      time += BETWEEN_STAGES;
    }

    STAGES.forEach((_, stage) => {
      work(stage);
      if (fails && stage === TESTS) {
        at(() => {
          this.#face.dataset.face = "watching";
          this.#say.textContent = `${agent} fixed it. The tests pass now.`;
        });
      }
      pass(stage);
    });
    at(() => {
      lane.set("ready", "Ready to merge");
      this.#tally();
      if (this.#lanes.every(({ state }) => state === "ready")) {
        this.#set(
          "ready",
          "Three small pull requests, tested and reviewed. Nothing merges until you say so.",
        );
      }
    });
  }

  /* Without motion: show where it ends up, and say what happened on the way. */
  #skipToReady(failing: number) {
    this.#lanes.forEach((lane, i) => {
      STAGES.forEach((_, stage) => lane.pass(stage));
      if (i === failing) lane.secondTry();
      lane.set("ready", "Ready to merge");
    });
    this.#set(
      "ready",
      `Agent ${failing + 1} failed its tests once and was sent back. All three are ready now. Nothing merges until you say so.`,
    );
  }

  #merge() {
    for (const lane of this.#lanes) lane.set("merged", "Merged");
    this.#set("merged", "Merged, on your yes.");
  }
}

customElements.define("conductor-demo", ConductorDemo);
