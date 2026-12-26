"use client";

import { useLookup } from "@/hooks/use-lookup";
import { searchFor, useSearchedWord } from "@/hooks/use-searched-word";
import type { Entry } from "@/lib/dictionary";
import { revealEntry } from "@/lib/opening-word";
import { readSearchedWord } from "@/lib/searched-word";
import { useLayoutEffect, useRef } from "react";
import SearchForm from "./search-form";
import WordEntry from "./word-entry";

type WordSearchProps = {
  firstEntry: Entry;
};

export default function WordSearch({ firstEntry }: WordSearchProps) {
  const word = useSearchedWord();
  const { word: answeredWord, result, isOpening } = useLookup(word, firstEntry);
  const heading = useRef<HTMLHeadingElement>(null);
  const followsSynonym = useRef(false);

  useLayoutEffect(() => {
    if (answeredWord !== readSearchedWord(window.location.search)) return;

    revealEntry();
    if (followsSynonym.current) heading.current?.focus();
    followsSynonym.current = false;
  }, [answeredWord]);

  function search(typed: string) {
    followsSynonym.current = false;
    searchFor(typed);
  }

  function openSynonym(synonym: string) {
    followsSynonym.current = true;
    searchFor(synonym);
  }

  return (
    <>
      <SearchForm word={word} onSearch={search} />
      <output className="sr-only">
        {!isOpening &&
          result.status === "found" &&
          `Showing ${result.entry.word}`}
      </output>
      {result.status === "found" && (
        <WordEntry
          entry={result.entry}
          isStale={answeredWord !== word}
          headingRef={heading}
          onOpenWord={openSynonym}
        />
      )}
    </>
  );
}
