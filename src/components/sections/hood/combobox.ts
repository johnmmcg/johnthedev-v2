import { apis, found, setUp, type Api } from "../../../data/hood";
import { Timers } from "../../../lib/demo";

/* A pause in the typing this long sends one call, which takes this long to answer. */
const PAUSE = 300;
const ANSWER = 420;
const MOST = 4;
const TYPES = "ma";
const NONE = "Nothing matches that. Try “ma”.";

class ComboboxModel extends HTMLElement {
  #input = this.querySelector<HTMLInputElement>("[role=combobox]")!;
  #list = this.querySelector<HTMLElement>("[data-options]")!;
  #template = this.querySelector<HTMLTemplateElement>("[data-option]")!;
  #say = this.querySelector<HTMLElement>("[data-say]")!;
  #settings = [
    ...this.querySelectorAll<HTMLInputElement>("input[data-setting]"),
  ];
  #start = this.#say.textContent!.trim();
  /* The pause or the answer being waited for. Clearing it drops an old answer. */
  #request = new Timers();
  #typing = new Timers();
  #api: Api = "properties";
  #found: string[][] = [];
  #active = -1;
  #keys = 0;
  #calls = 0;
  /* The visitor went elsewhere, so a late answer must not open the list. */
  #away = false;

  connectedCallback() {
    this.#input.addEventListener("input", () => {
      this.#typing.clear();
      this.#keys++;
      this.#ask();
    });
    this.#input.addEventListener("keydown", (event) => this.#press(event));
    this.#input.addEventListener("focus", () => this.#open());

    // Focus stays in the text box while a finger or a mouse picks.
    this.#list.addEventListener("mousedown", (event) => event.preventDefault());
    this.#list.addEventListener("click", (event) => {
      const option = (event.target as Element).closest("[role=option]");
      if (option) this.#choose([...this.#list.children].indexOf(option));
    });

    this.querySelector("[data-type]")!.addEventListener("click", () =>
      this.#typeForMe(),
    );
    for (const setting of this.#settings) {
      setting.addEventListener("change", () => this.#set(setting));
      // The browser can bring back a choice from an earlier visit.
      if (setting.checked) this.#set(setting);
    }
    this.#input.value = "";
    this.#ask();

    this.addEventListener("pointerdown", () => (this.#away = false));
    this.addEventListener("focusin", () => (this.#away = false));
    this.addEventListener("focusout", ({ relatedTarget }) => {
      if (relatedTarget) this.#left(relatedTarget as Node);
    });
    document.addEventListener("pointerdown", this.#pressedOutside);
  }
  disconnectedCallback() {
    this.#request.clear();
    this.#typing.clear();
    document.removeEventListener("pointerdown", this.#pressedOutside);
  }

  #pressedOutside = (event: Event) => this.#left(event.target as Node);

  /* The list stays open while the settings under it are tried. */
  #left(to: Node) {
    if (this.contains(to)) return;
    this.#away = true;
    this.#close();
  }

  get #isOpen() {
    return !this.#list.hidden;
  }
  #open() {
    if (!this.#found.length || this.#away) return;
    this.#list.hidden = false;
    this.#input.ariaExpanded = "true";
  }
  #close() {
    this.#list.hidden = true;
    this.#input.ariaExpanded = "false";
    this.#mark(-1);
  }

  #mark(active: number) {
    this.#active = active;
    [...this.#list.children].forEach(
      (option, i) => (option.ariaSelected = String(i === active)),
    );
    const id = this.#list.children[active]?.id;
    if (id) this.#input.setAttribute("aria-activedescendant", id);
    else this.#input.removeAttribute("aria-activedescendant");
  }

  #press(event: KeyboardEvent) {
    if (event.isComposing) return;
    const count = this.#found.length;
    const last = count - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (!count) return;
        this.#open();
        if (event.key === "ArrowDown") {
          this.#mark(this.#active === last ? 0 : this.#active + 1);
        } else {
          this.#mark(this.#active < 1 ? last : this.#active - 1);
        }
        break;
      case "Enter":
        if (!this.#isOpen || this.#active < 0) return;
        this.#choose(this.#active);
        break;
      case "Escape":
        if (this.#isOpen) this.#close();
        else if (this.#input.value) this.#clear();
        else return;
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  #choose(i: number) {
    const [first, second] = this.#found[i];
    this.#stop();
    this.#input.value = first;
    this.#found = [];
    this.#close();
    this.#say.textContent = `Picked ${first}, ${second}.`;
  }

  #stop() {
    this.#request.clear();
    this.#typing.clear();
    this.toggleAttribute("data-busy", false);
  }
  #clear() {
    this.#stop();
    this.#input.value = "";
    this.#ask();
  }

  #count() {
    this.querySelector("[data-keys]")!.textContent = String(this.#keys);
    this.querySelector("[data-calls]")!.textContent = String(this.#calls);
  }

  /* Waits for a pause, then calls. Each key starts the wait again. */
  #ask() {
    this.#request.clear();
    this.toggleAttribute("data-busy", false);
    this.#mark(-1);
    const query = this.#input.value.trim();
    if (!query) {
      this.#keys = this.#calls = 0;
      this.#found = [];
      this.#close();
      this.#say.textContent = this.#start;
    } else {
      this.#say.textContent =
        "Waiting for a pause in the typing before it calls the API.";
      this.#request.after(PAUSE, () => this.#call(query));
    }
    this.#count();
  }

  #call(query: string) {
    this.#calls++;
    this.#count();
    this.toggleAttribute("data-busy", true);
    this.#request.after(ANSWER, () => {
      this.toggleAttribute("data-busy", false);
      this.#found = apis[this.#api].rows
        .filter(([first]) => first.toLowerCase().includes(query.toLowerCase()))
        .slice(0, MOST);
      this.#draw(query);
      if (!this.#found.length) {
        this.#close();
        this.#say.textContent = NONE;
        return;
      }
      this.#open();
      this.#say.textContent = found(this.#found.length, this.#calls);
    });
  }

  #draw(query: string) {
    this.#list.replaceChildren(
      ...this.#found.map(([first, second], i) => {
        const option = (
          this.#template.content.cloneNode(true) as DocumentFragment
        ).querySelector("li")!;
        const at = first.toLowerCase().indexOf(query.toLowerCase());
        const match = option.querySelector("b")!;
        match.textContent = first.slice(at, at + query.length);
        match.before(first.slice(0, at));
        match.after(first.slice(at + query.length));
        option.querySelector(".second")!.textContent = second;
        option.id = `hood-option-${i}`;
        option.ariaSelected = "false";
        return option;
      }),
    );
  }

  #typeForMe() {
    this.#clear();
    [...TYPES].forEach((letter, i) =>
      this.#typing.after(120 + i * 170, () => {
        this.#input.value += letter;
        this.#keys++;
        this.#ask();
      }),
    );
  }

  #set({ dataset, value }: HTMLInputElement) {
    if (dataset.setting === "theme") this.dataset.themeIs = value;
    else if (dataset.setting === "lines") this.dataset.lines = value;
    else {
      this.#api = value as Api;
      const api = apis[this.#api];
      this.querySelector("[data-label]")!.textContent = api.label;
      this.querySelector("[data-set-up]")!.textContent = setUp(api);
      this.#stop();
      this.#found = [];
      this.#close();
      // A picked name means nothing to the other API. A few letters do.
      if (this.#input.value.trim().length > 3) this.#input.value = "";
      this.#ask();
    }
  }
}

customElements.define("combobox-model", ComboboxModel);
