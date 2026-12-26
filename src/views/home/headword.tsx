import type { Pronunciation } from "@/lib/dictionary";
import { useId, type Ref } from "react";
import PlayButton from "./play-button";

type HeadwordProps = {
  ref?: Ref<HTMLHeadingElement>;
  as: "h1" | "h2";
  word: string;
  pronunciation: Pronunciation;
};

export default function Headword({
  ref,
  as: Heading,
  word,
  pronunciation: { phonetic, recording },
}: HeadwordProps) {
  const phoneticId = useId();

  return (
    <header className="flex items-start justify-between gap-6">
      <div className="min-w-0">
        <Heading
          ref={ref}
          tabIndex={-1}
          className="scroll-mt-64 text-headword-sm sm:text-headword"
        >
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
