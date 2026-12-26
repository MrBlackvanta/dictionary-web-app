import {
  CHOSEN_THEME_COLOR_ID,
  DARK_SCHEME_QUERY,
  THEME_STORAGE_KEY,
} from "@/lib/theme";
import { mediaListenerCount, setMediaMatch } from "@/test/media";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import ThemeSwitch from "./theme-switch";

function themeSwitch() {
  return screen.getByRole("switch", { name: "Dark theme" });
}

function chosenThemeColor() {
  return document
    .querySelector(`#${CHOSEN_THEME_COLOR_ID}`)
    ?.getAttribute("content");
}

afterEach(() => {
  vi.restoreAllMocks();
  document.head
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.remove());
});

describe("ThemeSwitch", () => {
  it("turns the dark theme on and off, and remembers it", async () => {
    render(<ThemeSwitch />);
    expect(themeSwitch()).not.toBeChecked();

    await userEvent.click(themeSwitch());

    expect(themeSwitch()).toBeChecked();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(chosenThemeColor()).toBe("#050505");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await userEvent.click(themeSwitch());

    expect(themeSwitch()).not.toBeChecked();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(chosenThemeColor()).toBe("#ffffff");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("fades the colours for a choice, but not for the theme it starts on", async () => {
    render(<ThemeSwitch />);
    const { dataset } = document.documentElement;
    expect(dataset.crossfade).toBeUndefined();

    await userEvent.click(themeSwitch());

    expect(dataset.crossfade).toBe("");
  });

  it("keeps one chosen browser colour, ahead of the system one", async () => {
    document.head.insertAdjacentHTML(
      "beforeend",
      '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">',
    );
    render(<ThemeSwitch />);

    await userEvent.click(themeSwitch());
    await userEvent.click(themeSwitch());
    await userEvent.click(themeSwitch());

    const colors = [
      ...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
    ].map(({ content }) => content);
    expect(colors).toEqual(["#050505", "#ffffff"]);
  });

  it("starts from the theme painted before hydration", () => {
    document.documentElement.dataset.theme = "dark";

    render(<ThemeSwitch />);

    expect(themeSwitch()).toBeChecked();
  });

  it("follows the system until a theme is chosen, then keeps the choice", async () => {
    render(<ThemeSwitch />);

    act(() => setMediaMatch(DARK_SCHEME_QUERY, true));
    expect(themeSwitch()).toBeChecked();
    expect(document.documentElement.dataset.theme).toBeUndefined();

    await userEvent.click(themeSwitch());
    act(() => setMediaMatch(DARK_SCHEME_QUERY, false));
    act(() => setMediaMatch(DARK_SCHEME_QUERY, true));

    expect(themeSwitch()).not.toBeChecked();
  });

  it("stops listening to the system on unmount", () => {
    const { unmount } = render(<ThemeSwitch />);
    expect(mediaListenerCount(DARK_SCHEME_QUERY)).toBe(1);

    unmount();

    expect(mediaListenerCount(DARK_SCHEME_QUERY)).toBe(0);
  });

  it("still switches when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    render(<ThemeSwitch />);

    await userEvent.click(themeSwitch());

    expect(themeSwitch()).toBeChecked();
  });
});
