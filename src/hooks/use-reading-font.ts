import { READING_FONTS, type ReadingFont } from "@/lib/reading-font";
import { useSyncExternalStore } from "react";
import { subscribeToRootAttributes } from "./root-attributes";

function readServerFont(): ReadingFont {
  return "sans";
}

function readFont(): ReadingFont {
  const chosen = document.documentElement.dataset.font;
  return READING_FONTS.find((font) => font === chosen) ?? readServerFont();
}

export function useReadingFont() {
  return useSyncExternalStore(
    subscribeToRootAttributes,
    readFont,
    readServerFont,
  );
}
