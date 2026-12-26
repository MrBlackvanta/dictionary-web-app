import { wordPath } from "@/lib/searched-word";
import type { MouseEvent } from "react";

type SynonymsProps = {
  as: "h3" | "h4";
  words: string[];
  onOpen: (word: string) => void;
};

function opensElsewhere(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

export default function Synonyms({
  as: Heading,
  words,
  onOpen,
}: SynonymsProps) {
  return (
    <div className="mt-6 flex items-baseline gap-6 text-label-sm sm:mt-10 sm:gap-5.5 sm:text-label">
      <Heading className="shrink-0 text-muted">Synonyms</Heading>
      <ul className="flex list-[''] flex-wrap gap-x-5 gap-y-2">
        {words.map((word) => (
          <li key={word}>
            <a
              href={wordPath(word)}
              onClick={(event) => {
                if (opensElsewhere(event)) return;
                event.preventDefault();
                onOpen(word);
              }}
              className="font-bold text-accent hover:underline"
            >
              {word}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
