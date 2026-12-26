"use client";

import { useLookup } from "@/hooks/use-lookup";
import { searchFor, useSearchedWord } from "@/hooks/use-searched-word";
import type { Entry, LookupResult } from "@/lib/dictionary";
import { revealEntry } from "@/lib/opening-word";
import { readSearchedWord } from "@/lib/searched-word";
import { useLayoutEffect, useRef } from "react";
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
  const {
    word: answeredWord,
    result,
    isOpening,
    isPending,
    retry,
  } = useLookup(word, firstEntry);
  const heading = useRef<HTMLHeadingElement>(null);
  const movesFocus = useRef(false);

  useLayoutEffect(() => {
    if (answeredWord !== readSearchedWord(window.location.search)) return;

    revealEntry();
    if (movesFocus.current && document.activeElement === document.body)
      heading.current?.focus();
    movesFocus.current = false;
  }, [answeredWord, result]);

  function search(typed: string) {
    if (typed === word && result.status !== "found") retry();
    else searchFor(typed);
  }

  function openSynonym(synonym: string) {
    movesFocus.current = true;
    searchFor(synonym);
  }

  function tryAgain() {
    movesFocus.current = true;
    retry();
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
        className="duration-0 in-data-opening:hidden aria-busy:opacity-50 aria-busy:transition-opacity aria-busy:delay-200"
      >
        {result.status === "found" ? (
          <WordEntry
            entry={result.entry}
            headingRef={heading}
            onOpenWord={openSynonym}
          />
        ) : (
          <LookupMessage
            status={result.status}
            headingRef={heading}
            onRetry={tryAgain}
          />
        )}
      </div>
    </>
  );
}
