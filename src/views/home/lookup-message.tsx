import type { LookupResult } from "@/lib/dictionary";
import type { Ref } from "react";

type LookupMessageProps = {
  status: Exclude<LookupResult["status"], "found">;
  headingRef: Ref<HTMLHeadingElement>;
  onRetry: () => void;
};

const MESSAGES = {
  "not-found": {
    title: "No Definitions Found",
    body: "Sorry pal, we couldn’t find definitions for the word you were looking for. You can try the search again at later time or head to the web instead.",
  },
  unavailable: {
    title: "Couldn’t Reach the Dictionary",
    body: "Sorry pal, the dictionary isn’t answering. Check your connection or give it a minute, then try again.",
  },
};

export default function LookupMessage({
  status,
  headingRef,
  onRetry,
}: LookupMessageProps) {
  const { title, body } = MESSAGES[status];

  return (
    <section className="mt-16 text-center sm:mt-33">
      <p aria-hidden="true" className="text-headword/none">
        😕
      </p>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-8 scroll-mt-64 text-label font-bold sm:mt-11"
      >
        {title}
      </h1>
      <p className="mt-4 text-pretty text-muted sm:mt-6">{body}</p>
      {status === "unavailable" && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-8 h-12 rounded-control bg-accent px-6 text-label-sm font-bold text-white hover:bg-bullet forced-colors:border"
        >
          Try again
        </button>
      )}
    </section>
  );
}
