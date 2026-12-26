import { FIRST_WORD, readSearchedWord, wordPath } from "@/lib/searched-word";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function readWord() {
  return readSearchedWord(window.location.search);
}

function readServerWord() {
  return FIRST_WORD;
}

export function searchFor(word: string) {
  if (word === readWord()) return;

  window.history.pushState(null, "", wordPath(word));
  listeners.forEach((onChange) => onChange());
}

export function useSearchedWord() {
  return useSyncExternalStore(subscribe, readWord, readServerWord);
}
