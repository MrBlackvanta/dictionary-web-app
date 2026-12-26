"use client";

import { searchFor, useSearchedWord } from "@/hooks/use-searched-word";
import SearchForm from "./search-form";

export default function WordSearch() {
  const word = useSearchedWord();

  return <SearchForm word={word} onSearch={searchFor} />;
}
