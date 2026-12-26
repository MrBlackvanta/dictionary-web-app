"use client";

import { MoonIcon } from "@/components/icons";
import { useTheme } from "@/hooks/use-theme";
import { chooseTheme } from "@/lib/theme";

export default function ThemeSwitch() {
  const isDark = useTheme() === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-label="Dark theme"
      aria-checked={isDark}
      onClick={() => chooseTheme(isDark ? "light" : "dark")}
      className="group/switch relative flex items-center gap-3 rounded-control after:absolute after:-inset-3 sm:gap-5"
    >
      <span className="flex h-5 w-10 items-center rounded-full bg-toggle px-0.75 group-hover/switch:bg-accent forced-colors:outline">
        <span className="size-3.5 rounded-full bg-white motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-out dark:translate-x-5 forced-colors:bg-[ButtonText]" />
      </span>
      <MoonIcon className="-m-px text-toggle" />
    </button>
  );
}
