type Capture = { leaving: string | undefined; finish: () => void };

const captures: Capture[] = [];

export function installViewTransition({ isHeld = false } = {}) {
  captures.length = 0;

  Object.defineProperty(document, "startViewTransition", {
    configurable: true,
    value(update: () => void) {
      const { leaving } = document.documentElement.dataset;
      captures.push({ leaving, finish: update });
      if (!isHeld) queueMicrotask(update);
      return { ready: Promise.resolve() };
    },
  });

  return captures;
}

export function removeViewTransition() {
  Reflect.deleteProperty(document, "startViewTransition");
}
