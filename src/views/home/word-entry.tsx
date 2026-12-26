import type { Entry } from "@/lib/dictionary";
import type { Ref } from "react";
import Headword from "./headword";
import PartOfSpeech from "./part-of-speech";
import SourceList from "./source-list";

type WordEntryProps = {
  entry: Entry;
  isStale: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  onOpenWord: (word: string) => void;
};

export default function WordEntry({
  entry,
  isStale,
  headingRef,
  onOpenWord,
}: WordEntryProps) {
  return (
    <article
      aria-busy={isStale}
      className="mt-6 wrap-anywhere duration-0 in-data-opening:invisible aria-busy:opacity-50 aria-busy:transition-opacity aria-busy:delay-200 sm:mt-11.25"
    >
      {entry.pronunciations.map((pronunciation, index) => {
        const isFirst = index === 0;

        return (
          <section
            key={pronunciation.phonetic ?? entry.word}
            className="not-first:mt-12 sm:not-first:mt-16"
          >
            <Headword
              ref={isFirst ? headingRef : undefined}
              as={isFirst ? "h1" : "h2"}
              word={entry.word}
              pronunciation={pronunciation}
            />
            <div className="mt-7.25 space-y-8 sm:mt-10 sm:space-y-10">
              {pronunciation.partsOfSpeech.map((partOfSpeech) => (
                <PartOfSpeech
                  key={partOfSpeech.name}
                  {...partOfSpeech}
                  headingLevel={isFirst ? 2 : 3}
                  onOpenWord={onOpenWord}
                />
              ))}
            </div>
          </section>
        );
      })}
      <SourceList urls={entry.sourceUrls} />
    </article>
  );
}
