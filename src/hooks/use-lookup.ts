import { lookUp, type Entry, type LookupResult } from "@/lib/dictionary";
import { useEffect, useRef, useState } from "react";

export type Answer = {
  word: string;
  attempt: number;
  result: LookupResult;
  isOpening?: boolean;
};

export function useLookup(word: string, firstEntry: Entry) {
  const knownEntries = useRef(new Map([[firstEntry.word, firstEntry]]));
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer>({
    word: firstEntry.word,
    attempt,
    result: { status: "found", entry: firstEntry },
    isOpening: true,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function answerWord() {
      const known = knownEntries.current.get(word);
      const result: LookupResult = known
        ? { status: "found", entry: known }
        : await lookUp(word, controller.signal);
      if (controller.signal.aborted) return;

      if (result.status === "found")
        knownEntries.current.set(word, result.entry);
      setAnswer((last) =>
        last.word === word && last.attempt === attempt
          ? last
          : { word, attempt, result },
      );
    }

    void answerWord();
    return () => controller.abort();
  }, [word, attempt]);

  return { answer, attempt, retry: () => setAttempt((last) => last + 1) };
}
