import type { Pronunciation } from "@/lib/dictionary";
import { useId } from "react";
import PlayButton from "./play-button";

type HeadwordProps = {
  as: "h1" | "h2";
  word: string;
  pronunciation: Pronunciation;
};

export default function Headword({
  as: Heading,
  word,
  pronunciation: { phonetic, recording },
}: HeadwordProps) {
  const phoneticId = useId();

  return (
    <header className="flex items-start justify-between gap-6">
      <div className="min-w-0">
        <Heading className="text-headword-sm wrap-anywhere sm:text-headword">
          {word}
        </Heading>
        {phonetic && (
          <p
            id={phoneticId}
            className="mt-2 font-phonetic text-title-sm/6 text-accent sm:text-title"
          >
            {phonetic}
          </p>
        )}
      </div>
      {recording && (
        <PlayButton
          key={recording.pageUrl}
          recording={recording}
          describedBy={phonetic && phoneticId}
        />
      )}
    </header>
  );
}
