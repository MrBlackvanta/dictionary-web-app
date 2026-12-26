import { lookUp, type Entry, type LookupResult } from "@/lib/dictionary";
import { useEffect, useState } from "react";

type Answer = {
  word: string;
  result: LookupResult;
  isOpening?: boolean;
};

export function useLookup(word: string, firstEntry: Entry) {
  const [answer, setAnswer] = useState<Answer>({
    word: firstEntry.word,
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
        setAnswer((last) => (last.word === word ? last : { word, result }));
    }

    void answerWord();
    return () => controller.abort();
  }, [word, firstEntry]);

  return answer;
}
