export const WORD_PARAM = "word";

export const FIRST_WORD = "keyboard";

export function readSearchedWord(query: string) {
  return new URLSearchParams(query).get(WORD_PARAM)?.trim() || FIRST_WORD;
}

export function wordPath(word: string) {
  return `/?${new URLSearchParams({ [WORD_PARAM]: word })}`;
}
