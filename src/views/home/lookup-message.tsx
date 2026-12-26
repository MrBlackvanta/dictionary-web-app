import { MessagePanel } from "@/components/layout";
import type { LookupResult } from "@/lib/dictionary";
import type { Ref } from "react";

type LookupMessageProps = {
  status: Exclude<LookupResult["status"], "found">;
  isArriving: boolean;
  attempt: number;
  headingRef: Ref<HTMLHeadingElement>;
  onRetry: () => void;
};

export default function LookupMessage({
  status,
  onRetry,
  ...panel
}: LookupMessageProps) {
  if (status === "not-found")
    return (
      <MessagePanel
        {...panel}
        title="No Definitions Found"
        description="Sorry pal, we couldn’t find definitions for the word you were looking for. You can try the search again at later time or head to the web instead."
      />
    );

  return (
    <MessagePanel
      {...panel}
      title="Couldn’t Reach the Dictionary"
      description="Sorry pal, the dictionary isn’t answering. Check your connection or give it a minute, then try again."
    >
      <button type="button" onClick={onRetry} className="v-button">
        Try again
      </button>
    </MessagePanel>
  );
}
