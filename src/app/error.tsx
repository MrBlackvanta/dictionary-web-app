"use client";

import { MessagePanel } from "@/components/layout";

type HomeErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function HomeError({ reset }: HomeErrorProps) {
  return (
    <main className="v-main">
      <MessagePanel
        title="Something Went Wrong"
        description="Sorry pal, the page stopped working. Try again to bring it back."
      >
        <button type="button" onClick={reset} className="v-button">
          Try again
        </button>
      </MessagePanel>
    </main>
  );
}
