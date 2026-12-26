import { lookUp, type Entry, type LookupResult } from "@/lib/dictionary";
import { useEffect, useState } from "react";

type Answer = {
  word: string;
  attempt: number;
  result: LookupResult;
  isOpening?: boolean;
};

export function useLookup(word: string, firstEntry: Entry) {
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
      const result: LookupResult =
        word === firstEntry.word
          ? { status: "found", entry: firstEntry }
          : await lookUp(word, controller.signal);
      if (!controller.signal.aborted)
        setAnswer((last) =>
          last.word === word && last.attempt === attempt
            ? last
            : { word, attempt, result },
        );
    }

    void answerWord();
    return () => controller.abort();
  }, [word, attempt, firstEntry]);

  return {
    ...answer,
    isPending: answer.word !== word || answer.attempt !== attempt,
    retry: () => setAttempt((last) => last + 1),
  };
}
