import { FIRST_WORD, readSearchedWord, wordPath } from "@/lib/searched-word";
import { headFor } from "@/lib/view-transition";
import { useSyncExternalStore } from "react";

type SearchState = { position?: number } | null;

const listeners = new Set<() => void>();
let position = 0;

function readPosition() {
  return (window.history.state as SearchState)?.position ?? 0;
}

function subscribe(onChange: () => void) {
  function followHistory() {
    const next = readPosition();
    headFor(next < position ? "back" : "forward");
    position = next;
    onChange();
  }

  position = readPosition();
  listeners.add(onChange);
  window.addEventListener("popstate", followHistory);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", followHistory);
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

  position += 1;
  headFor("forward");
  window.history.pushState({ position }, "", wordPath(word));
  listeners.forEach((onChange) => onChange());
}

export function useSearchedWord() {
  return useSyncExternalStore(subscribe, readWord, readServerWord);
}
