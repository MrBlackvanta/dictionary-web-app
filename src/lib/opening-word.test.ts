import { afterEach, describe, expect, it } from "vite-plus/test";
import { fillInOpeningWord, holdFirstEntry, revealEntry } from "./opening-word";

function run(source: string) {
  const script = document.createElement("script");
  script.textContent = source;
  document.body.append(script);
  script.remove();
}

function openPage(address: string) {
  window.history.replaceState(null, "", address);
  document.body.innerHTML = "";
  run(holdFirstEntry);
  document.body.innerHTML = '<input name="word" value="keyboard">';
  run(fillInOpeningWord);

  return {
    isHeld: "opening" in document.documentElement.dataset,
    field: document.querySelector("input")?.value,
  };
}

afterEach(() => {
  revealEntry();
  document.body.innerHTML = "";
});

describe("opening the page", () => {
  it.each(["/?word=lead", "/?word=%20lead%20"])(
    "holds the first entry back at %s and shows the word asked for",
    (address) => {
      expect(openPage(address)).toEqual({ isHeld: true, field: "lead" });
    },
  );

  it.each(["/", "/?word=", "/?word=keyboard"])(
    "shows the first entry straight away at %s",
    (address) => {
      expect(openPage(address)).toEqual({ isHeld: false, field: "keyboard" });
    },
  );
});
