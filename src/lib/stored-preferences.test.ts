import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { FONT_STORAGE_KEY } from "./reading-font";
import { applyStoredPreferences } from "./stored-preferences";
import { CHOSEN_THEME_COLOR_ID, THEME_STORAGE_KEY } from "./theme";

function runPrePaintScript() {
  const script = document.createElement("script");
  script.textContent = applyStoredPreferences;
  document.body.append(script);
  script.remove();
}

function chosenThemeColor() {
  return document
    .querySelector(`#${CHOSEN_THEME_COLOR_ID}`)
    ?.getAttribute("content");
}

afterEach(() => {
  vi.restoreAllMocks();
  document.head.querySelector(`#${CHOSEN_THEME_COLOR_ID}`)?.remove();
});

describe("applyStoredPreferences", () => {
  it.each([
    { stored: "dark", theme: "dark", color: "#050505" },
    { stored: "light", theme: "light", color: "#ffffff" },
    { stored: "sepia", theme: undefined, color: undefined },
    { stored: null, theme: undefined, color: undefined },
  ])("paints theme $theme for a stored $stored", ({ stored, theme, color }) => {
    if (stored) localStorage.setItem(THEME_STORAGE_KEY, stored);

    runPrePaintScript();

    expect(document.documentElement.dataset.theme).toBe(theme);
    expect(chosenThemeColor()).toBe(color);
  });

  it.each([
    { stored: "serif", font: "serif" },
    { stored: "mono", font: "mono" },
    { stored: "comic", font: undefined },
    { stored: null, font: undefined },
  ])("sets font $font for a stored $stored", ({ stored, font }) => {
    if (stored) localStorage.setItem(FONT_STORAGE_KEY, stored);

    runPrePaintScript();

    expect(document.documentElement.dataset.font).toBe(font);
  });

  it("puts the chosen colour ahead of the system pair, which it leaves alone", () => {
    document.head.insertAdjacentHTML(
      "beforeend",
      '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">',
    );
    localStorage.setItem(THEME_STORAGE_KEY, "dark");

    runPrePaintScript();

    const colors = [
      ...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
    ].map(({ content }) => content);
    expect(colors).toEqual(["#050505", "#ffffff"]);

    document.head.querySelector("meta[media]")?.remove();
  });

  it("leaves the defaults when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    expect(runPrePaintScript).not.toThrow();
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(document.documentElement.dataset.font).toBeUndefined();
  });
});
