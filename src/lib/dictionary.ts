type ApiPhonetic = {
  text?: string;
  audio?: string;
  sourceUrl?: string;
};

type ApiMeaning = {
  partOfSpeech: string;
  definitions: { definition: string; example?: string }[];
  synonyms: string[];
};

export type ApiEntry = {
  word: string;
  phonetic?: string;
  phonetics: ApiPhonetic[];
  meanings: ApiMeaning[];
  sourceUrls: string[];
};

export type Recording = {
  pageUrl: string;
  audioUrl?: string;
};

export type Definition = {
  text: string;
  example?: string;
};

export type PartOfSpeech = {
  name: string;
  definitions: Definition[];
  synonyms: string[];
};

export type Pronunciation = {
  phonetic?: string;
  recording?: Recording;
  partsOfSpeech: PartOfSpeech[];
};

export type Entry = {
  word: string;
  pronunciations: Pronunciation[];
  sourceUrls: string[];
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

function partsOfSpeechIn(meanings: ApiMeaning[], word: string): PartOfSpeech[] {
  const meaningsByName = Map.groupBy(
    meanings,
    ({ partOfSpeech }) => partOfSpeech,
  );

  return [...meaningsByName].map(([name, sameName]) => {
    const synonyms = new Set(sameName.flatMap((meaning) => meaning.synonyms));
    synonyms.delete(word);

    return {
      name,
      definitions: sameName.flatMap(({ definitions }) =>
        definitions.map(({ definition, example }) => ({
          text: definition,
          example,
        })),
      ),
      synonyms: [...synonyms],
    };
  });
}

export function toEntry(apiEntries: ApiEntry[]): Entry {
  const { word } = apiEntries[0];
  const groups: Omit<ApiEntry, "word" | "sourceUrls">[] = [];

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
      group.meanings.push(...apiEntry.meanings);
    } else {
      groups.push({
        phonetic,
        phonetics: [...apiEntry.phonetics],
        meanings: [...apiEntry.meanings],
      });
    }
  }

  const pronunciations = groups.map(({ phonetic, phonetics, meanings }) => ({
    phonetic,
    recording: recordingOf(phonetic, phonetics),
    partsOfSpeech: partsOfSpeechIn(meanings, word),
  }));
  const sourceUrls = new Set([
    ...apiEntries.flatMap((apiEntry) => apiEntry.sourceUrls),
    ...pronunciations.flatMap(({ recording }) => recording?.pageUrl ?? []),
  ]);

  return { word, pronunciations, sourceUrls: [...sourceUrls] };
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
