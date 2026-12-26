"use client";

import { ArrowDownIcon } from "@/components/icons";
import { useReadingFont } from "@/hooks/use-reading-font";
import {
  chooseReadingFont,
  READING_FONTS,
  type ReadingFont,
} from "@/lib/reading-font";
import { leaveBehind } from "@/lib/view-transition";
import {
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
  type ToggleEvent,
} from "react";

const MENU_ID = "font-menu";

const labels: Record<ReadingFont, string> = {
  sans: "Sans Serif",
  serif: "Serif",
  mono: "Mono",
};

const typefaces: Record<ReadingFont, string> = {
  sans: "font-sans",
  serif: "font-serif",
  mono: "font-mono",
};

const shownWhenChosen: Record<ReadingFont, string> = {
  sans: "in-data-[font=mono]:hidden in-data-[font=serif]:hidden",
  serif: "hidden in-data-[font=serif]:inline",
  mono: "hidden in-data-[font=mono]:inline",
};

export default function FontPicker() {
  const current = useReadingFont();
  const menu = useRef<HTMLDivElement>(null);

  function focusCurrentFont(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState !== "open") return;
    event.currentTarget
      .querySelector<HTMLInputElement>("input:checked")
      ?.focus();
  }

  function chooseFont({ nativeEvent }: ChangeEvent, font: ReadingFont) {
    const isPointer = nativeEvent instanceof UIEvent && nativeEvent.detail > 0;
    if (!isPointer) {
      chooseReadingFont(font);
      return;
    }

    leaveBehind("font", () => {
      menu.current?.hidePopover();
      chooseReadingFont(font);
    });
  }

  function closeOnKey(event: KeyboardEvent) {
    const { key } = event;
    if (key !== "Enter" && key !== "Tab") return;
    if (key === "Enter") event.preventDefault();
    menu.current?.hidePopover();
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label={`Reading font: ${labels[current]}`}
        className="relative flex v-font-trigger items-center gap-4 text-caption/6 font-bold after:absolute after:-inset-x-3 after:-inset-y-2.5 sm:gap-4.5 sm:text-body"
      >
        {READING_FONTS.map((font) => (
          <span key={font} className={shownWhenChosen[font]}>
            {labels[font]}
          </span>
        ))}
        <ArrowDownIcon className="-m-px text-accent" />
      </button>
      <div
        ref={menu}
        id={MENU_ID}
        popover="auto"
        onToggle={focusCurrentFont}
        className="v-font-menu w-45.75 rounded-control bg-menu py-4 text-body font-bold text-ink shadow-menu forced-colors:border"
      >
        <fieldset>
          <legend className="sr-only">Reading font</legend>
          {READING_FONTS.map((font) => (
            <label
              key={font}
              className={`relative block px-6 py-2 hover:text-accent ${typefaces[font]}`}
            >
              <input
                type="radio"
                name="reading-font"
                checked={font === current}
                onChange={(event) => chooseFont(event, font)}
                onClick={({ detail }) => {
                  if (detail > 0 && font === current)
                    menu.current?.hidePopover();
                }}
                onKeyDown={closeOnKey}
                className="absolute inset-x-2 inset-y-0 cursor-pointer appearance-none rounded-control -outline-offset-2"
              />
              {labels[font]}
            </label>
          ))}
        </fieldset>
      </div>
    </>
  );
}
