import { showLabel, Timers } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";

type State = "idle" | "busy" | "review" | "approved";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

class ReviewBoard extends HTMLElement {
  #pins = [...this.querySelectorAll<HTMLElement>("[data-pin]")];
  #board = this.querySelector<HTMLElement>("[data-board]")!;
  #before = this.querySelector<HTMLElement>("[data-shot=pr]")!;
  #after = this.querySelector<HTMLElement>("[data-shot=next]")!;
  #screen = this.#after.querySelector<HTMLElement>("[data-screen]")!;
  /* What each comment is about, in the updated screenshot. */
  #parts = [...this.#screen.querySelectorAll<HTMLElement>("[data-part]")];
  #cursor = this.querySelector<HTMLElement>("[data-cursor]")!;
  #list = this.querySelector<HTMLElement>("[data-list]")!;
  #template = this.querySelector<HTMLTemplateElement>("[data-comment]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #main = this.querySelector<HTMLElement>("[data-main]")!;
  #start = this.#say.textContent!.trim();
  #timers = new Timers();
  #state: State = "idle";

  connectedCallback() {
    for (const pin of this.#pins) {
      pin.addEventListener("click", () => this.#comment(pin));
    }
    this.#main.addEventListener("click", () => {
      if (this.#main.ariaDisabled === "true") return;
      if (this.#state === "idle") this.#handOver();
      else if (this.#state === "review") this.#approve();
      else this.#startOver();
    });
    if (this.hasAttribute("data-rest")) this.#rest();
  }
  disconnectedCallback() {
    this.#timers.clear();
  }

  /** The pins with a comment, top to bottom. */
  get #commented() {
    return this.#pins.filter((pin) => pin.dataset.is);
  }

  #set(state: State, say: string, canPress = true) {
    this.#state = this.dataset.state = state;
    showLabel(this.#main, state);
    this.#main.ariaDisabled = String(!canPress);
    this.#say.textContent = say;
  }

  #comment(pin: HTMLElement) {
    if (this.#state !== "idle" || pin.dataset.is) return;
    pin.dataset.is = "pinned";
    pin.ariaDisabled = "true";

    const row = this.#template.content.cloneNode(true) as DocumentFragment;
    const [number, says] = row.querySelectorAll("b, p");
    number.textContent = pin.dataset.pin!;
    says.textContent = pin.dataset.says!;
    const place = this.#commented.indexOf(pin);
    this.#list.insertBefore(row, this.#list.children[place] ?? null);
    this.#mark(pin, "Pinned");

    this.toggleAttribute("data-commented", true);
    const count = this.#commented.length;
    const next =
      count < this.#pins.length
        ? "Add another, or hand it over."
        : "Hand it over.";
    this.#set("idle", `${plural(count, "comment")} on the board. ${next}`);
  }

  /** What the list says next to a comment. */
  #mark(pin: HTMLElement, text: string, is = "") {
    const row = this.#list.children[this.#commented.indexOf(pin)];
    const status = row.querySelector("span")!;
    status.textContent = text;
    status.dataset.is = is;
  }

  /** Move Claude's cursor to a spot on `el`, given as shares of its size. */
  #point(el: HTMLElement, x: number, y: number) {
    const spot = el.getBoundingClientRect();
    const board = this.#board.getBoundingClientRect();
    const left = spot.left - board.left + spot.width * x;
    const top = spot.top - board.top + spot.height * y;
    const furthest = board.width - this.#cursor.offsetWidth - 4;
    const lowest = board.height - this.#cursor.offsetHeight - 4;
    this.#cursor.style.transform = `translate(${Math.min(left, furthest)}px, ${Math.min(top, lowest)}px)`;
  }

  #handOver() {
    const pins = this.#commented;
    let time = 0;
    const then = (ms: number, run: () => void) => {
      time += reducedMotion() ? Math.min(ms, 350) : ms;
      this.#timers.after(time, run);
    };

    this.#cursor.dataset.placed = "";
    this.#point(this.#before, 0.5, 1);
    this.#cursor.getBoundingClientRect();
    delete this.#cursor.dataset.placed;
    this.#set("busy", "Reading each comment where it's pinned.", false);

    // First it reads every comment on the left.
    then(200, () => this.#point(pins[0], 0.7, 0.62));
    pins.forEach((pin, i) => {
      then(700, () => {
        pin.dataset.is = "reading";
        this.#mark(pin, "Reading");
      });
      then(800, () => {
        pin.dataset.is = "pinned";
        this.#mark(pin, "Read");
        if (pins[i + 1]) this.#point(pins[i + 1], 0.7, 0.62);
      });
    });

    // Then the same screen lands on the right, and the fixes come in one at a time.
    then(400, () => {
      this.#say.textContent = "Got it. One commit for each comment.";
      this.#after.toggleAttribute("data-landed", true);
      this.#point(this.#after, 0.5, 0.95);
    });
    pins.forEach((pin, i) => {
      const part = this.#parts[this.#pins.indexOf(pin)];
      then(i ? 900 : 1100, () => {
        this.#mark(pin, "Fixing");
        this.#point(part, 0.96, 0.7);
      });
      then(1000, () => {
        pin.dataset.is = "done";
        this.#mark(pin, pin.dataset.commit!, "commit");
        this.#screen.dataset.fixed = pins
          .slice(0, i + 1)
          .map((fixed) => fixed.dataset.pin)
          .join(" ");
      });
    });
    then(1100, () =>
      this.#set(
        "review",
        `${plural(pins.length, "commit")} pushed, screenshots updated. Your turn to review again.`,
      ),
    );
  }

  #approve() {
    for (const pin of this.#commented) this.#mark(pin, "Approved", "approved");
    this.#set("approved", "Approved. The PR has its design review.");
  }

  /** A finished review, before anyone has touched it. */
  #rest() {
    for (const pin of this.#pins) this.#comment(pin);
    for (const pin of this.#pins) {
      pin.dataset.is = "done";
      this.#mark(pin, pin.dataset.commit!, "commit");
    }
    this.#after.toggleAttribute("data-landed", true);
    this.#screen.dataset.fixed = this.#pins
      .map((pin) => pin.dataset.pin)
      .join(" ");
    this.#set("approved", "Three comments, and a commit for each.");
    showLabel(this.#main, "rest");
  }

  #startOver() {
    this.#timers.clear();
    for (const pin of this.#pins) {
      delete pin.dataset.is;
      pin.ariaDisabled = null;
    }
    this.#list.replaceChildren();
    this.toggleAttribute("data-commented", false);
    this.#after.toggleAttribute("data-landed", false);
    delete this.#screen.dataset.fixed;
    this.#set("idle", this.#start, false);
  }
}

customElements.define("review-board", ReviewBoard);
