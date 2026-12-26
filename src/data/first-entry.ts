import type { Entry } from "@/lib/dictionary";
import { FIRST_WORD } from "@/lib/searched-word";

export const firstEntry: Entry = {
  word: FIRST_WORD,
  pronunciations: [
    {
      phonetic: "/ˈkiːbɔːd/",
      recording: {
        pageUrl: "https://commons.wikimedia.org/w/index.php?curid=1755168",
        audioUrl:
          "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/82/En-us-keyboard.ogg/En-us-keyboard.ogg.mp3",
      },
    },
  ],
};
