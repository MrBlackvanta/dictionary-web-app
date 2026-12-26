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
      partsOfSpeech: [
        {
          name: "noun",
          definitions: [
            {
              text: "(etc.) A set of keys used to operate a typewriter, computer etc.",
            },
            {
              text: "A component of many instruments including the piano, organ, and harpsichord consisting of usually black and white keys that cause different tones to be produced when struck.",
            },
            {
              text: "A device with keys of a musical keyboard, used to control electronic sound-producing devices which may be built into or separate from the keyboard device.",
            },
          ],
          synonyms: ["electronic keyboard"],
        },
        {
          name: "verb",
          definitions: [
            {
              text: "To type on a computer keyboard.",
              example: "Keyboarding is the part of this job I hate the most.",
            },
          ],
          synonyms: [],
        },
      ],
    },
  ],
};
