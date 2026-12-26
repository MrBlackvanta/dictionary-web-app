import { FONT_STORAGE_KEY, READING_FONTS } from "./reading-font";
import {
  CHOSEN_THEME_COLOR_ID,
  THEME_COLORS,
  THEME_STORAGE_KEY,
} from "./theme";

export const applyStoredPreferences = `{let t,f;try{t=localStorage.getItem("${THEME_STORAGE_KEY}");f=localStorage.getItem("${FONT_STORAGE_KEY}")}catch{}const d=document.documentElement.dataset;if(${JSON.stringify(READING_FONTS)}.includes(f))d.font=f;if(t==="light"||t==="dark"){d.theme=t;const m=document.createElement("meta");m.id="${CHOSEN_THEME_COLOR_ID}";m.name="theme-color";m.content=${JSON.stringify(THEME_COLORS)}[t];document.head.prepend(m)}}`;
