import { showLabel, Timers } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";

type State = "asked" | "working" | "failed" | "waiting" | "done";
type Step = "ask" | "build" | "review" | "scenes" | "call";
type Face = "cue" | "conduct" | "hold" | "finale";
type Lane = "waiting" | "working" | "passed" | "failed" | "done";

const STEPS: Step[] = ["ask", "build", "review", "scenes", "call"];
const FACES: Record<State, Face> = {
  asked: "cue",
  working: "conduct",
  failed: "hold",
  waiting: "cue",
  done: "finale",
};

const BUILD_MS = 3600;
const REVIEW_MS = 3200;
const FIX_MS = 3200;
const SCENES_MS = 3200;
/** A second click this soon was meant for the button's last label. */
const DOUBLE_CLICK_MS = 450;

class ConductorDemo extends HTMLElement {
  #lanes = [...this.querySelectorAll<HTMLElement>("[data-lane]")];
  #steps = [...this.querySelectorAll<HTMLElement>("[data-step]")];
  #face = this.querySelector<HTMLElement>("[data-face]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #opening = this.#say.textContent!.trim();
  #main = this.querySelector<HTMLElement>("[data-main]")!;
  #reset = this.querySelector<HTMLElement>("[data-reset]")!;
  #timers = new Timers();
  #state: State = "asked";
  #since = 0;
  /** Where the wait ends. The main button goes straight there. */
  #next = () => {};

  connectedCallback() {
    this.#main.addEventListener("click", () => {
      if (performance.now() - this.#since < DOUBLE_CLICK_MS) return;
      if (this.#state === "asked") this.#handOff();
      else if (this.#state === "failed") this.#sendBack();
      else if (this.#state === "waiting") this.#settle();
      else if (this.#state === "working") {
        this.#timers.clear();
        this.#next();
      }
    });
    this.#reset.addEventListener("click", () => {
      if (this.#reset.ariaDisabled !== "true") this.#clear();
    });
    this.#clear();
  }
  disconnectedCallback() {
    this.#timers.clear();
  }

  #set(state: State, step: Step, say: string) {
    this.#state = this.dataset.state = state;
    this.#face.dataset.face = FACES[state];
    this.#since = performance.now();
    this.#main.ariaDisabled = String(state === "done");
    this.#reset.ariaDisabled = String(state === "asked");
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

  #lane(agent: 1 | 2 | 3, state: Lane, doing: string) {
    const lane = this.#lanes[agent - 1];
    lane.dataset.state = state;
    lane.querySelector("[data-doing]")!.textContent = doing;
  }

  #clear() {
    this.#timers.clear();
    this.#lane(1, "waiting", "Standing by");
    this.#lane(2, "waiting", "Standing by");
    this.#lane(3, "waiting", "Standing by");
    this.#set("asked", "ask", this.#opening);
  }

  #handOff() {
    this.#lane(1, "working", "Building");
    this.#set(
      "working",
      "build",
      "Agent 1 goes first. The title scenes get built on top of its work.",
    );
    this.#next = () => this.#fail();
    if (reducedMotion()) return this.#next();
    this.#timers.after(BUILD_MS, () => {
      this.#lane(1, "passed", "Built");
      this.#lane(2, "working", "Reviewing");
      this.#go(
        "review",
        "Agent 2 didn't build any of it. Its job is to find what's wrong.",
      );
    });
    this.#timers.after(BUILD_MS + REVIEW_MS, this.#next);
  }

  #fail() {
    this.#lane(1, "failed", "Needs a fix");
    this.#lane(2, "passed", "Found 7 problems");
    this.#set(
      "failed",
      "review",
      "On a quick scroll, the title snapped into the header instead of flying. Agent\u00a02 caught it.",
    );
  }

  #sendBack() {
    this.#lane(1, "working", "Fixing all seven");
    this.#set(
      "working",
      "review",
      "Agent 1 fixes all seven. Nothing merges until it has.",
    );
    this.#next = () => this.#ask();
    if (reducedMotion()) return this.#next();
    this.#timers.after(FIX_MS, () => {
      this.#lane(1, "passed", "Merged");
      this.#lane(3, "working", "Building");
      this.#go(
        "scenes",
        "The fix is in. Now Agent 3 builds a scene for each title.",
      );
    });
    this.#timers.after(FIX_MS + SCENES_MS, this.#next);
  }

  #ask() {
    this.#lane(1, "passed", "Merged");
    this.#lane(3, "passed", "Merged");
    this.#set(
      "waiting",
      "call",
      "The build is in. The words still wait for me, like “I lead a team of five, and I still build.”",
    );
  }

  #settle() {
    this.#lane(1, "done", "Merged");
    this.#lane(2, "done", "Found 7 problems");
    this.#lane(3, "done", "Merged");
    this.#set(
      "done",
      "call",
      "I changed it to “I run a team of three engineers and a designer, and I build and ship every day.”",
    );
  }
}

customElements.define("conductor-demo", ConductorDemo);
