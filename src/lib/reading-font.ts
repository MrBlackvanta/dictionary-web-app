export const READING_FONTS = ["sans", "serif", "mono"] as const;

export type ReadingFont = (typeof READING_FONTS)[number];

export const FONT_STORAGE_KEY = "font";

export function chooseReadingFont(font: ReadingFont) {
  document.documentElement.dataset.font = font;
  try {
    localStorage.setItem(FONT_STORAGE_KEY, font);
  } catch {}
}
