import type { PartOfSpeech as PartOfSpeechData } from "@/lib/dictionary";
import Synonyms from "./synonyms";

type PartOfSpeechProps = PartOfSpeechData & {
  headingLevel: 2 | 3;
  onOpenWord: (word: string) => void;
};

export default function PartOfSpeech({
  name,
  definitions,
  synonyms,
  headingLevel,
  onOpenWord,
}: PartOfSpeechProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const Subheading = headingLevel === 2 ? "h3" : "h4";

  return (
    <section>
      <Heading className="flex items-center gap-4 font-part-of-speech text-title-sm font-bold italic after:grow after:border-t after:border-rule in-data-[font=mono]:font-mono in-data-[font=serif]:font-serif sm:gap-5 sm:text-title">
        {name}
      </Heading>
      <Subheading className="mt-8 text-label-sm text-muted sm:mt-10 sm:text-label">
        Meaning
      </Subheading>
      <ul className="mt-4 list-[''] space-y-3.25 sm:mt-6.25 sm:pl-5.5">
        {definitions.map(({ text, example }) => (
          <li
            key={text}
            className="relative pl-6.25 before:absolute before:top-2.5 before:left-0 before:size-1.25 before:rounded-full before:bg-bullet forced-colors:before:bg-[CanvasText]"
          >
            <p>{text}</p>
            {example && <p className="mt-3.25 text-muted">“{example}”</p>}
          </li>
        ))}
      </ul>
      {synonyms.length > 0 && (
        <Synonyms as={Subheading} words={synonyms} onOpen={onOpenWord} />
      )}
    </section>
  );
}
