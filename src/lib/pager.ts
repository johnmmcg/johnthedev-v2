/* Runs a Pager: the circles and arrows ask for a page, and `mark` says which one is up. The
   arrows count from `from`, for pages that take a moment to come up. */
export function startPager(
  root: ParentNode,
  go: (to: number) => void,
  from?: () => number,
) {
  const pager = root.querySelector<HTMLElement>("[data-pager]")!;
  const dots = [...pager.querySelectorAll<HTMLElement>("[data-dot]")];
  const previous = pager.querySelector<HTMLElement>("[data-previous]")!;
  const next = pager.querySelector<HTMLElement>("[data-next]")!;
  let at = 0;
  const ask = (to: number) => {
    if (dots[to]) go(to);
  };
  dots.forEach((dot, i) => dot.addEventListener("click", () => ask(i)));
  previous.addEventListener("click", () => ask((from?.() ?? at) - 1));
  next.addEventListener("click", () => ask((from?.() ?? at) + 1));

  return {
    mark(to: number) {
      at = to;
      dots.forEach((dot, i) => {
        if (i === to) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      previous.setAttribute("aria-disabled", String(to === 0));
      next.setAttribute("aria-disabled", String(to === dots.length - 1));
    },
  };
}
