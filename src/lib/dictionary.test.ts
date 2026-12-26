import {
  apiEntry,
  apiMeaning,
  commonsPage,
  json,
  leadEntries,
  stubApi,
} from "@/test/api";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { lookUp, toEntry } from "./dictionary";

afterEach(() => {
  vi.unstubAllGlobals();
});

function phoneticsOf(...phonetics: (string | undefined)[]) {
  return toEntry(
    phonetics.map((phonetic) => apiEntry({ phonetic })),
  ).pronunciations.map(({ phonetic }) => phonetic);
}

describe("toEntry", () => {
  it("keeps words that sound different apart, each with its own recording", () => {
    expect(toEntry(leadEntries)).toEqual({
      word: "lead",
      pronunciations: [
        {
          phonetic: "/lɛd/",
          recording: { pageUrl: commonsPage(876671) },
          partsOfSpeech: [
            {
              name: "noun",
              definitions: [{ text: "A heavy, pliable metal." }],
              synonyms: [],
            },
          ],
        },
        {
          phonetic: "/liːd/",
          recording: { pageUrl: commonsPage(876670) },
          partsOfSpeech: [
            {
              name: "verb",
              definitions: [
                {
                  text: "To guide or conduct.",
                  example: "A father leads his child.",
                },
              ],
              synonyms: ["guide", "show the way"],
            },
          ],
        },
      ],
      sourceUrls: [
        "https://en.wiktionary.org/wiki/lead",
        commonsPage(876671),
        commonsPage(876670),
      ],
    });
  });

  it.each([
    { why: "the same phonetic", given: ["/bæŋk/", "/bæŋk/"], kept: ["/bæŋk/"] },
    {
      why: "a leading stress mark",
      given: ["/ˈɹəʊ/", "/ɹəʊ/"],
      kept: ["/ˈɹəʊ/"],
    },
    {
      why: "syllable dots",
      given: ["/ˈɪŋ.ɡlɪʃ/", "/ˈɪŋɡlɪʃ/"],
      kept: ["/ˈɪŋ.ɡlɪʃ/"],
    },
    { why: "brackets", given: ["/lɛd/", "[lɛd]"], kept: ["/lɛd/"] },
    {
      why: "a later entry without one",
      given: ["/lɛd/", undefined],
      kept: ["/lɛd/"],
    },
    {
      why: "a first entry without one",
      given: [undefined, "/lɛd/"],
      kept: ["/lɛd/"],
    },
  ])("merges entries that differ only by $why", ({ given, kept }) => {
    expect(phoneticsOf(...given)).toEqual(kept);
  });

  it("keeps a stress that moves, since that is a different word", () => {
    expect(phoneticsOf("/ˈɪmpɔːt/", "/ɪmˈpɔːt/")).toHaveLength(2);
  });

  it("gathers a part of speech that comes back in several pieces", () => {
    const entry = toEntry([
      apiEntry({
        meanings: [
          apiMeaning("noun", "First.", { synonyms: ["guide", "clue"] }),
          apiMeaning("verb", "Second."),
        ],
      }),
      apiEntry({
        meanings: [apiMeaning("noun", "Third.", { synonyms: ["clue", "tip"] })],
      }),
    ]);

    expect(entry.pronunciations[0].partsOfSpeech).toEqual([
      {
        name: "noun",
        definitions: [{ text: "First." }, { text: "Third." }],
        synonyms: ["guide", "clue", "tip"],
      },
      { name: "verb", definitions: [{ text: "Second." }], synonyms: [] },
    ]);
  });

  it("never offers a word as a synonym of itself", () => {
    const entry = toEntry([
      apiEntry({
        word: "dog",
        meanings: [
          apiMeaning("noun", "A mammal.", { synonyms: ["dog", "hound"] }),
        ],
      }),
    ]);

    expect(entry.pronunciations[0].partsOfSpeech[0].synonyms).toEqual([
      "hound",
    ]);
  });

  it("falls back to the first phonetic with text", () => {
    const entry = toEntry([
      apiEntry({ phonetics: [{ audio: "" }, { text: "/ɹʌn/" }] }),
    ]);

    expect(entry.pronunciations[0].phonetic).toBe("/ɹʌn/");
  });

  it("prefers the recording of the phonetic on show over the first one", () => {
    const entry = toEntry([
      apiEntry({
        phonetic: "/ˈwɔːtə/",
        phonetics: [
          { text: "/ˈwɔtəɹ/", audio: "us.mp3", sourceUrl: commonsPage(1) },
          { text: "/ˈwɔːtə/", audio: "uk.mp3", sourceUrl: commonsPage(2) },
        ],
      }),
    ]);

    expect(entry.pronunciations[0].recording).toEqual({
      pageUrl: commonsPage(2),
    });
  });

  it.each([
    { why: "no audio", phonetic: { audio: "", sourceUrl: commonsPage(1) } },
    { why: "no page", phonetic: { audio: "us.mp3" } },
  ])("offers no recording for a phonetic with $why", ({ phonetic }) => {
    const entry = toEntry([apiEntry({ phonetics: [phonetic] })]);

    expect(entry.pronunciations[0].recording).toBeUndefined();
  });
});

describe("lookUp", () => {
  const signal = new AbortController().signal;

  it("finds a word, escaping what a path cannot hold", async () => {
    const fetchStub = stubApi({ "a/b?": json([apiEntry({ word: "a/b?" })]) });

    await expect(lookUp("a/b?", signal)).resolves.toMatchObject({
      status: "found",
      entry: { word: "a/b?" },
    });
    expect(fetchStub.mock.calls[0][0]).toMatch(/\/en\/a%2Fb%3F$/);
  });

  it.each([
    { why: "an unknown word", reply: json({}, 404), status: "not-found" },
    {
      why: "a rate limit",
      reply: json(leadEntries, 429),
      status: "unavailable",
    },
    { why: "a server error", reply: json({}, 500), status: "unavailable" },
    {
      why: "a page instead of JSON",
      reply: new Response("<!doctype html>"),
      status: "unavailable",
    },
    { why: "an empty list", reply: json([]), status: "unavailable" },
    {
      why: "no network",
      reply: () => Promise.reject(new TypeError("Failed to fetch")),
      status: "unavailable",
    },
  ])("answers $status for $why", async ({ reply, status }) => {
    stubApi({ lead: reply });

    await expect(lookUp("lead", signal)).resolves.toEqual({ status });
  });
});
