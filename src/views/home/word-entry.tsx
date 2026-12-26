import type { Entry } from "@/lib/dictionary";
import Headword from "./headword";

type WordEntryProps = {
  entry: Entry;
  isStale: boolean;
};

export default function WordEntry({ entry, isStale }: WordEntryProps) {
  return (
    <article
      aria-busy={isStale}
      className="mt-6 space-y-10 duration-0 in-data-opening:invisible aria-busy:opacity-50 aria-busy:transition-opacity aria-busy:delay-200 sm:mt-11.25"
    >
      {entry.pronunciations.map((pronunciation, index) => (
        <Headword
          key={pronunciation.phonetic ?? entry.word}
          as={index === 0 ? "h1" : "h2"}
          word={entry.word}
          pronunciation={pronunciation}
        />
      ))}
    </article>
  );
}
