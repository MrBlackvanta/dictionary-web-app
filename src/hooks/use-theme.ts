import { DARK_SCHEME_QUERY, type Theme } from "@/lib/theme";
import { useSyncExternalStore } from "react";
import { subscribeToRootAttributes } from "./root-attributes";

function subscribe(onChange: () => void) {
  const systemScheme = matchMedia(DARK_SCHEME_QUERY);
  const unsubscribeFromRoot = subscribeToRootAttributes(onChange);

  systemScheme.addEventListener("change", onChange);
  return () => {
    unsubscribeFromRoot();
    systemScheme.removeEventListener("change", onChange);
  };
}

function readTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

function readServerTheme(): Theme {
  return "light";
}

export function useTheme() {
  return useSyncExternalStore(subscribe, readTheme, readServerTheme);
}
