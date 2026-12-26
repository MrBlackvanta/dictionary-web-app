import { describe, expect, it } from "vite-plus/test";
import { readSearchedWord, wordPath } from "./searched-word";

describe("readSearchedWord", () => {
  it.each([
    ["?word=lead", "lead"],
    ["?word=electronic+keyboard", "electronic keyboard"],
    ["?word=caf%C3%A9", "café"],
    ["?word=%20lead%20", "lead"],
    ["?utm=x&word=lead", "lead"],
    ["?word=", "keyboard"],
    ["?word=+++", "keyboard"],
    ["", "keyboard"],
  ])("reads %o as %o", (query, word) => {
    expect(readSearchedWord(query)).toBe(word);
  });
});

describe("wordPath", () => {
  it.each([
    "lead",
    "electronic keyboard",
    "café",
    "50%",
    "a&b=c",
    "rock 'n' roll",
  ])("gives %o a link that reads back the same", (word) => {
    const { pathname, search } = new URL(wordPath(word), "https://site.test");

    expect(pathname).toBe("/");
    expect(readSearchedWord(search)).toBe(word);
  });
});
