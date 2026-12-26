export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export const THEME_COLORS: Record<Theme, string> = {
  light: "#ffffff",
  dark: "#050505",
};

export const CHOSEN_THEME_COLOR_ID = "chosen-theme-color";

function chosenThemeColor() {
  const existing = document.querySelector<HTMLMetaElement>(
    `#${CHOSEN_THEME_COLOR_ID}`,
  );
  if (existing) return existing;

  const meta = document.createElement("meta");
  meta.id = CHOSEN_THEME_COLOR_ID;
  meta.name = "theme-color";
  document.head.prepend(meta);
  return meta;
}

export function chooseTheme(theme: Theme) {
  const { dataset } = document.documentElement;
  dataset.crossfade = "";
  dataset.theme = theme;
  chosenThemeColor().content = THEME_COLORS[theme];
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
}
