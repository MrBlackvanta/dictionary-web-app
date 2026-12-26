"use client";

import { SearchIcon } from "@/components/icons";
import { WORD_PARAM } from "@/lib/searched-word";
import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";

type SearchFormProps = {
  word: string;
  onSearch: (word: string) => void;
};

export default function SearchForm({ word, onSearch }: SearchFormProps) {
  const fieldId = useId();
  const errorId = useId();
  const form = useRef<HTMLFormElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const shownWord = useRef(word);
  const [blankAttempts, setBlankAttempts] = useState(0);
  const isBlank = blankAttempts > 0;

  useEffect(() => {
    if (shownWord.current === word) return;
    shownWord.current = word;
    form.current?.reset();
  }, [word]);

  function clearError() {
    setBlankAttempts(0);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = field.current?.value.trim();

    if (typed) {
      onSearch(typed);
      return;
    }
    setBlankAttempts((attempts) => attempts + 1);
    field.current?.focus();
  }

  return (
    <search>
      <form
        ref={form}
        action="/"
        noValidate
        onSubmit={submit}
        onReset={clearError}
        className="group/field relative"
      >
        <label htmlFor={fieldId} className="sr-only">
          Search for any word
        </label>
        <input
          ref={field}
          id={fieldId}
          name={WORD_PARAM}
          defaultValue={word}
          onChange={clearError}
          placeholder="Search for any word…"
          autoComplete="off"
          autoCapitalize="none"
          enterKeyHint="search"
          aria-invalid={isBlank || undefined}
          aria-describedby={isBlank ? errorId : undefined}
          className="h-12 w-full rounded-control bg-field pr-16 pl-6 text-label-sm font-bold caret-accent outline -outline-offset-1 outline-transparent group-hover/field:outline-accent placeholder:text-placeholder focus:outline-accent aria-invalid:outline-danger sm:h-16 sm:text-label"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute top-0 right-0 flex h-12 w-16 items-center justify-center rounded-control -outline-offset-4 sm:h-16"
        >
          <SearchIcon className="text-accent" />
        </button>
        {isBlank && (
          <p
            key={blankAttempts}
            id={errorId}
            role="alert"
            className="absolute top-full left-0 mt-1 text-caption text-danger sm:mt-2 sm:text-label"
          >
            Whoops, can’t be empty…
          </p>
        )}
      </form>
    </search>
  );
}
