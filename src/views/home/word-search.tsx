"use client";

import { useLookup } from "@/hooks/use-lookup";
import { searchFor, useSearchedWord } from "@/hooks/use-searched-word";
import type { Entry } from "@/lib/dictionary";
import { revealEntry } from "@/lib/opening-word";
import { readSearchedWord } from "@/lib/searched-word";
import { useEffect } from "react";
import SearchForm from "./search-form";
import WordEntry from "./word-entry";

type WordSearchProps = {
  firstEntry: Entry;
};

export default function WordSearch({ firstEntry }: WordSearchProps) {
  const word = useSearchedWord();
  const { word: answeredWord, result } = useLookup(word, firstEntry);

  useEffect(() => {
    if (answeredWord === readSearchedWord(window.location.search))
      revealEntry();
  }, [answeredWord]);

  return (
    <>
      <SearchForm word={word} onSearch={searchFor} />
      {result.status === "found" && (
        <WordEntry entry={result.entry} isStale={answeredWord !== word} />
      )}
    </>
  );
}
