import { flushSync } from "react-dom";

type Leaving = "entry" | "font";

function canCapture() {
  const willScrollJump = window.scrollY > 0;

  return (
    "startViewTransition" in document &&
    !willScrollJump &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function headFor(direction: "forward" | "back") {
  document.documentElement.dataset.travel = direction;
}

export function leaveBehind(leaving: Leaving, update: () => void) {
  const { dataset } = document.documentElement;

  if (!canCapture()) {
    delete dataset.replaced;
    update();
    return;
  }

  dataset.leaving = leaving;
  document
    .startViewTransition(() => {
      delete dataset.leaving;
      dataset.replaced = leaving;
      flushSync(update);
    })
    .ready.catch(() => undefined);
}
