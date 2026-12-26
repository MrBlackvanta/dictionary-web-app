export function subscribeToRootAttributes(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme", "data-font"],
  });
  return () => observer.disconnect();
}
