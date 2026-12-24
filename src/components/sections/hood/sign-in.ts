import { showLabel } from "../../../lib/demo";
import { reducedMotion } from "../../../lib/motion";

const LOG_LINES = 3;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

class SignInModel extends HTMLElement {
  #signedIn = this.querySelector<HTMLElement>("[data-signed-in]")!;
  #linkIs = this.querySelector<HTMLElement>("[data-link-is]")!;
  #lock = this.querySelector<HTMLElement>("[data-lock]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #sign = this.querySelector<HTMLElement>("[data-sign]")!;
  #time = this.querySelector<HTMLElement>("[data-time]")!;
  #log = this.querySelector<HTMLElement>("[data-log]")!;
  #signed = false;
  #fresh = true;

  connectedCallback() {
    this.querySelector("[data-open]")!.addEventListener("click", () =>
      this.#open(),
    );
    this.#sign.addEventListener("click", () => {
      this.#signed = !this.#signed;
      if (this.#signed) {
        this.#paint("Signed in. Now try the link.");
        this.#write("sign_in ok email=[FILTERED]");
      } else {
        this.#paint("Signed out. The document shuts.");
        this.#write("sign_out");
      }
    });
    this.#time.addEventListener("click", () => {
      this.#fresh = !this.#fresh;
      if (this.#fresh) {
        this.#paint("A new link is on its way. It will expire too.");
        this.#write("link sent email=[FILTERED]");
      } else {
        this.#paint("Time passes. The link has expired, signed in or not.");
        this.#write("link expired");
      }
    });
  }

  #open() {
    if (!this.#fresh) {
      this.#paint("This link has expired. Ask for a new one.");
      this.#write("open denied reason=link_expired");
      this.#shake();
    } else if (!this.#signed) {
      this.#paint("Sign in first. The link alone is not enough.");
      this.#write("open denied reason=signed_out");
      this.#shake();
    } else {
      this.#paint(
        "Signed in, and the link is fresh. The document opens.",
        true,
      );
      this.#write("open ok doc=lease user=[FILTERED]");
    }
  }

  #paint(say: string, open = false) {
    this.toggleAttribute("data-signed", this.#signed);
    this.toggleAttribute("data-open", open);
    this.dataset.link = this.#fresh ? "fresh" : "expired";
    this.#signedIn.textContent = this.#signed ? "Yes" : "No";
    this.#linkIs.textContent = this.#fresh ? "Fresh" : "Expired";
    showLabel(this.#sign, this.#signed ? "in" : "out");
    showLabel(this.#time, this.dataset.link);
    this.#say.textContent = say;
  }

  #write(text: string) {
    const line = document.createElement("li");
    line.textContent = text;
    this.#log.append(line);
    while (this.#log.children.length > LOG_LINES)
      this.#log.children[0].remove();
    if (reducedMotion()) return;
    line.animate(
      { opacity: [0, 1], transform: ["translateY(0.375rem)", "none"] },
      { duration: 340, easing: EASE },
    );
  }

  #shake() {
    if (reducedMotion()) return;
    for (const running of this.#lock.getAnimations()) running.cancel();
    this.#lock.animate(
      { translate: ["0", "-4px", "3px", "-1.5px", "0"] },
      { duration: 420, easing: EASE },
    );
  }
}

customElements.define("sign-in-model", SignInModel);
