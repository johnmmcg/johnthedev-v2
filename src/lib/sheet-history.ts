/* The browser's Back closes an open sheet, as it does in an app, and stays on the page.

   Opening one adds a step to the history. Back takes that step away, and the sheet closes.
   Closed any other way, the sheet takes the step away itself. The page stays the same
   through all of it, so nothing else that follows Back and Forward hears about it. */

/** `leave` closes the sheet with its own move. Gives back what to call as it opens. */
export function closeOnBack(sheet: HTMLDialogElement, leave: () => unknown) {
  let step = false;
  let address = "";
  const onStep = () => history.state?.sheet === true;

  window.addEventListener(
    "popstate",
    (event) => {
      if (!step || onStep()) return;
      step = false;
      history.replaceState(history.state, "", address);
      event.stopImmediatePropagation();
      if (!sheet.open) return;
      // A swipe back has already shown the page without it.
      if (event.hasUAVisualTransition) sheet.close();
      else void leave();
    },
    { capture: true },
  );
  sheet.addEventListener("close", () => {
    if (step && onStep()) history.back();
  });
  return () => {
    step = true;
    // Chrome goes to the address's #place on the way back, so that waits until it's closed.
    address = location.href;
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search,
    );
    history.pushState({ ...history.state, sheet: true }, "");
  };
}
