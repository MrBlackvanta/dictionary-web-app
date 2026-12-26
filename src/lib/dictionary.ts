type ApiPhonetic = {
  text?: string;
  audio?: string;
  sourceUrl?: string;
};

export type ApiEntry = {
  word: string;
  phonetic?: string;
  phonetics: ApiPhonetic[];
};

export type Recording = {
  pageUrl: string;
  audioUrl?: string;
};

export type Pronunciation = {
  phonetic?: string;
  recording?: Recording;
};

export type Entry = {
  word: string;
  pronunciations: Pronunciation[];
};

export type LookupResult =
  | { status: "found"; entry: Entry }
  | { status: "not-found" }
  | { status: "unavailable" };

const ENTRIES_API = "https://api.dictionaryapi.dev/api/v2/entries/en";
const REQUEST_TIMEOUT = 10_000;

function phoneticOf({ phonetic, phonetics }: ApiEntry) {
  return phonetic || phonetics.find(({ text }) => text)?.text;
}

function sounds(phonetic: string) {
  return phonetic.replaceAll(/[/[\].]/g, "").replace(/^ˈ/, "");
}

function recordingOf(
  phonetic: string | undefined,
  phonetics: ApiPhonetic[],
): Recording | undefined {
  const recorded = phonetics.filter(
    ({ audio, sourceUrl }) => audio && sourceUrl,
  );
  const pageUrl = (
    recorded.find(({ text }) => text === phonetic) ?? recorded[0]
  )?.sourceUrl;
  return pageUrl ? { pageUrl } : undefined;
}

export function toEntry(apiEntries: ApiEntry[]): Entry {
  const groups: { phonetic?: string; phonetics: ApiPhonetic[] }[] = [];

  for (const apiEntry of apiEntries) {
    const phonetic = phoneticOf(apiEntry);
    const group = groups.find(
      (known) =>
        !phonetic ||
        !known.phonetic ||
        sounds(known.phonetic) === sounds(phonetic),
    );

    if (group) {
      group.phonetic ??= phonetic;
      group.phonetics.push(...apiEntry.phonetics);
    } else {
      groups.push({ phonetic, phonetics: [...apiEntry.phonetics] });
    }
  }

  return {
    word: apiEntries[0].word,
    pronunciations: groups.map(({ phonetic, phonetics }) => ({
      phonetic,
      recording: recordingOf(phonetic, phonetics),
    })),
  };
}

export async function lookUp(
  word: string,
  signal: AbortSignal,
): Promise<LookupResult> {
  try {
    const response = await fetch(`${ENTRIES_API}/${encodeURIComponent(word)}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT)]),
    });
    if (response.status === 404) return { status: "not-found" };
    if (!response.ok) return { status: "unavailable" };

    const apiEntries = (await response.json()) as ApiEntry[];
    return { status: "found", entry: toEntry(apiEntries) };
  } catch {
    return { status: "unavailable" };
  }
}
