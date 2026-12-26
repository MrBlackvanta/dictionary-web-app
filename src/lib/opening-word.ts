import { FIRST_WORD, WORD_PARAM } from "./searched-word";

export const holdFirstEntry = `{const w=new URLSearchParams(location.search).get("${WORD_PARAM}")?.trim();if(w&&w!=="${FIRST_WORD}")document.documentElement.dataset.opening=w}`;

export const fillInOpeningWord = `{const w=document.documentElement.dataset.opening;if(w)document.querySelector('input[name="${WORD_PARAM}"]').value=w}`;

export function isOpeningOnWord() {
  return "opening" in document.documentElement.dataset;
}

export function revealEntry() {
  delete document.documentElement.dataset.opening;
}
