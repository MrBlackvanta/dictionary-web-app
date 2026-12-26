import { isOpeningOnWord } from "@/lib/opening-word";
import { leaveBehind } from "@/lib/view-transition";
import { useLayoutEffect, useState } from "react";
import type { Answer } from "./use-lookup";

type Shown = { answer: Answer; isArriving: boolean };

function isSameView(last: Answer, next: Answer) {
  return last.word === next.word && last.result.status === next.result.status;
}

function present(
  { answer, isArriving }: Shown,
  next: Answer,
  show: (shown: Shown) => void,
) {
  if (isOpeningOnWord() || isSameView(answer, next)) {
    const hasFailedAgain = answer.attempt !== next.attempt;
    show({ answer: next, isArriving: isArriving && !hasFailedAgain });
    return;
  }

  leaveBehind("entry", () => show({ answer: next, isArriving: true }));
}

export function useShownAnswer(answer: Answer) {
  const [shown, setShown] = useState<Shown>({ answer, isArriving: false });

  useLayoutEffect(() => {
    if (shown.answer === answer) return;

    let isOutdated = false;
    present(shown, answer, (next) => {
      if (!isOutdated) setShown(next);
    });

    return () => {
      isOutdated = true;
    };
  }, [answer, shown]);

  return shown;
}
