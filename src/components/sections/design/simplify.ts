import { showOne } from "../../../lib/one-of";
import { reducedMotion } from "../../../lib/motion";

/* Where the form is: repeats to drop, details to check, a card to add, enrolled. */
type Form = "repeats" | "check" | "card" | "enrolled";

/** From here across, a name goes down first. See dt in Form.astro. */
const FAR = 40;
/** The space inside a question, left of its words. */
const QUESTION_PAD = 8;

class SimplifyDemo extends HTMLElement {
  connectedCallback() {
    const find = <T extends HTMLElement>(name: string) =>
      this.querySelector<T>(`[data-${name}]`)!;
    const all = (name: string) => [
      ...this.querySelectorAll<HTMLElement>(`[data-${name}]`),
    ];
    const go = find("go");
    const fix = find("fix");
    const repeats = all("repeat");
    const details = all("detail");
    let form: Form = "repeats";

    const left = () => repeats.filter((repeat) => !repeat.inert);

    const steps = (): {
      tally: string;
      key: string | number;
      label: string;
    } => {
      if (form === "repeats") {
        const count = left().length;
        return {
          tally: `5 screens, ${details.length + count} questions`,
          key: count,
          label: count
            ? `Drop the repeat${count > 1 ? "s" : ""}`
            : "Fill it in for them",
        };
      }
      const label = {
        check: "Fix the date",
        card: "Add a card",
        enrolled: "Start over",
      }[form];
      return { tally: "1 screen, 1 question", key: form, label };
    };

    const set = (name: string, on: boolean) =>
      details
        .find((detail) => detail.dataset.detail === name)!
        .toggleAttribute("data-set", on);

    const show = () => {
      this.toggleAttribute("data-joined", form !== "repeats");
      find("screens").inert = form !== "repeats";
      find("one").inert = form === "repeats";
      // The way back leaves the values as they are, so none changes while it fades.
      if (form !== "repeats") {
        set("Move-in", form !== "check");
        set("Card", form === "enrolled");
      }

      const { tally, key, label } = steps();
      find("tally").replaceChildren(
        ...tally.split(/(\d+)/).map((part) => {
          if (!/\d/.test(part)) return part;
          const number = document.createElement("b");
          number.textContent = part;
          return number;
        }),
      );
      find("label").textContent = label;
      const say = showOne(find("say"), key);
      find("status").textContent = `${tally}. ${say}`;
    };

    /* Puts each name of the one screen on its question. */
    const aim = () => {
      for (const detail of details) {
        const question = this.querySelector(
          `[data-question="${detail.dataset.detail}"]`,
        )!.getBoundingClientRect();
        const line = detail.getBoundingClientRect();
        const dx = question.left + QUESTION_PAD - line.left;
        const dy =
          question.top + question.height / 2 - line.top - line.height / 2;
        // One that is still moving turns around from where it is.
        const moving = [...detail.querySelectorAll("dt, [data-name]")].some(
          (part) => part.getAnimations().length,
        );
        detail.toggleAttribute("data-held", !moving);
        detail.toggleAttribute("data-far", dx > FAR);
        detail.style.setProperty("--dx", `${dx}px`);
        detail.style.setProperty("--dy", `${dy}px`);
      }
      void this.offsetWidth;
      for (const detail of details) delete detail.dataset.held;
    };

    const drop = (repeat: HTMLElement) => {
      if (repeat.inert) return;
      if (repeat.contains(document.activeElement)) {
        const others = left().filter((other) => other !== repeat);
        const after = others.find(
          (other) => repeats.indexOf(other) > repeats.indexOf(repeat),
        );
        const next = (after ?? others[0])?.querySelector("button") ?? go;
        next.focus({ preventScroll: true });
      }
      repeat.inert = true;
      if (reducedMotion()) repeat.hidden = true;
      else {
        // The gap after it closes too, so the next one lands in place.
        const { width } = repeat.getBoundingClientRect();
        const closing = repeat.animate(
          [
            { width: `${width}px`, opacity: 1, overflow: "hidden" },
            {
              width: "0px",
              marginRight: "0px",
              opacity: 0,
              overflow: "hidden",
            },
          ],
          {
            duration: 240,
            easing: "cubic-bezier(0.45, 0, 0.15, 1)",
            fill: "forwards",
          },
        );
        closing.onfinish = () => {
          repeat.hidden = true;
          closing.cancel();
        };
      }
    };

    const nextForm = () => {
      if (form === "repeats") {
        const repeating = left();
        if (repeating.length) repeating.forEach(drop);
        else {
          aim();
          form = "check";
        }
      } else if (form === "check") form = "card";
      else if (form === "card") form = "enrolled";
      else {
        for (const repeat of repeats) {
          for (const closing of repeat.getAnimations()) closing.cancel();
          repeat.hidden = repeat.inert = false;
        }
        aim();
        form = "repeats";
      }
      show();
    };

    go.addEventListener("click", nextForm);
    for (const repeat of repeats)
      repeat.addEventListener("click", () => {
        drop(repeat);
        show();
      });
    fix.addEventListener("click", () => {
      if (form !== "check") return;
      go.focus({ preventScroll: true });
      nextForm();
    });
  }
}

customElements.define("simplify-demo", SimplifyDemo);
