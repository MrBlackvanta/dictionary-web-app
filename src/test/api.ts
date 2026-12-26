import type { ApiEntry } from "@/lib/dictionary";
import { vi } from "vite-plus/test";

type Reply = Response | (() => Promise<Response>);

export function commonsPage(pageId: number) {
  return `https://commons.wikimedia.org/w/index.php?curid=${pageId}`;
}

export function audioFile(pageId: string | number) {
  return `https://upload.wikimedia.org/${pageId}.mp3`;
}

export function apiEntry(overrides: Partial<ApiEntry> = {}): ApiEntry {
  return {
    word: "lead",
    phonetics: [],
    meanings: [],
    sourceUrls: ["https://en.wiktionary.org/wiki/lead"],
    ...overrides,
  };
}

export function apiMeaning(
  partOfSpeech: string,
  definition: string,
  overrides: Partial<ApiEntry["meanings"][number]> = {},
) {
  return {
    partOfSpeech,
    definitions: [{ definition }],
    synonyms: [],
    ...overrides,
  };
}

export const leadEntries: ApiEntry[] = [
  apiEntry({
    phonetic: "/lɛd/",
    phonetics: [
      { text: "/lɛd/", audio: "lead-1-us.mp3", sourceUrl: commonsPage(876671) },
    ],
    meanings: [apiMeaning("noun", "A heavy, pliable metal.")],
  }),
  apiEntry({
    phonetic: "/liːd/",
    phonetics: [
      { text: "/liːd/", audio: "" },
      { text: "/lid/", audio: "lead-2-us.mp3", sourceUrl: commonsPage(876670) },
    ],
    meanings: [
      apiMeaning("verb", "To guide or conduct.", {
        definitions: [
          {
            definition: "To guide or conduct.",
            example: "A father leads his child.",
          },
        ],
        synonyms: ["guide", "show the way"],
      }),
    ],
  }),
];

export function json(body: unknown, status = 200) {
  return Response.json(body, { status });
}

function commonsReply(url: URL) {
  const pageId = url.searchParams.get("pageids")!;
  const derivatives = [
    { type: "audio/ogg; codecs=vorbis", src: `${pageId}.ogg` },
    { type: "audio/mpeg", src: audioFile(pageId) },
  ];
  return json({ query: { pages: [{ videoinfo: [{ derivatives }] }] } });
}

export function stubApi(
  words: Record<string, Reply>,
  commons: (url: URL) => Response = commonsReply,
) {
  const fetchStub = vi.fn(async (input: string, init?: RequestInit) => {
    init?.signal?.throwIfAborted();
    const url = new URL(input);
    if (url.hostname === "commons.wikimedia.org") return commons(url);

    const word = decodeURIComponent(url.pathname.split("/").at(-1)!);
    const reply = words[word];
    if (!reply) return json({ title: "No Definitions Found" }, 404);
    return typeof reply === "function" ? reply() : reply.clone();
  });
  vi.stubGlobal("fetch", fetchStub);
  return fetchStub;
}
