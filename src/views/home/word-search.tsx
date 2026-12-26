"use client";

import { SITE_NAME, SITE_TITLE } from "@/data";
import { useLookup } from "@/hooks/use-lookup";
import { searchFor, useSearchedWord } from "@/hooks/use-searched-word";
import { useShownAnswer } from "@/hooks/use-shown-answer";
import type { Entry, LookupResult } from "@/lib/dictionary";
import { revealEntry } from "@/lib/opening-word";
import { readSearchedWord } from "@/lib/searched-word";
import { headFor } from "@/lib/view-transition";
import { useEffect, useLayoutEffect, useRef } from "react";
import EntrySkeleton from "./entry-skeleton";
import LookupMessage from "./lookup-message";
import SearchForm from "./search-form";
import WordEntry from "./word-entry";

type WordSearchProps = {
  firstEntry: Entry;
};

function announcementOf(word: string, result: LookupResult) {
  if (result.status === "found") return `Showing ${result.entry.word}`;
  if (result.status === "not-found") return `No definitions found for ${word}`;
  return "The dictionary couldn’t be reached";
}

export default function WordSearch({ firstEntry }: WordSearchProps) {
  const word = useSearchedWord();
  const { answer, attempt, retry } = useLookup(word, firstEntry);
  const { answer: shownAnswer, isArriving } = useShownAnswer(answer);
  const { word: answeredWord, result, isOpening } = shownAnswer;
  const isPending = answeredWord !== word || shownAnswer.attempt !== attempt;
  const heading = useRef<HTMLHeadingElement>(null);
  const movesFocus = useRef(false);

  useLayoutEffect(() => {
    if (answeredWord !== readSearchedWord(window.location.search)) return;

    revealEntry();
    if (movesFocus.current && document.activeElement === document.body)
      heading.current?.focus();
    movesFocus.current = false;
  }, [answeredWord, result]);

  useEffect(() => {
    document.title =
      answeredWord === firstEntry.word
        ? SITE_TITLE
        : `${SITE_NAME} | ${answeredWord}`;
  }, [answeredWord, firstEntry]);

  function askAgain() {
    headFor("forward");
    retry();
  }

  function search(typed: string) {
    if (typed === word && result.status !== "found") askAgain();
    else searchFor(typed);
  }

  function openSynonym(synonym: string) {
    movesFocus.current = true;
    searchFor(synonym);
  }

  function tryAgain() {
    movesFocus.current = true;
    askAgain();
  }

  return (
    <>
      <SearchForm word={word} onSearch={search} />
      <output className="sr-only">
        {!isOpening && !isPending && announcementOf(answeredWord, result)}
      </output>
      {isOpening && <EntrySkeleton />}
      <div
        aria-busy={isPending}
        className="duration-0 v-entry in-data-opening:hidden aria-busy:opacity-50 aria-busy:transition-opacity aria-busy:delay-200"
      >
        {result.status === "found" ? (
          <WordEntry
            key={answeredWord}
            entry={result.entry}
            isArriving={isArriving}
            headingRef={heading}
            onOpenWord={openSynonym}
          />
        ) : (
          <LookupMessage
            key={`${result.status} ${answeredWord}`}
            status={result.status}
            isArriving={isArriving}
            attempt={shownAnswer.attempt}
            headingRef={heading}
            onRetry={tryAgain}
          />
        )}
      </div>
    </>
  );
}
