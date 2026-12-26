import type { ReactNode, Ref } from "react";

type MessagePanelProps = {
  title: string;
  description: string;
  isArriving?: boolean;
  attempt?: number;
  headingRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
};

export default function MessagePanel({
  title,
  description,
  isArriving = false,
  attempt = 0,
  headingRef,
  children,
}: MessagePanelProps) {
  return (
    <section
      data-arriving={isArriving || undefined}
      className="mt-16 v-arrival text-center sm:mt-33"
    >
      <p
        key={attempt}
        aria-hidden="true"
        data-arriving={isArriving || attempt > 0 || undefined}
        className="v-accent text-headword/none"
      >
        😕
      </p>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-8 scroll-mt-64 text-label font-bold sm:mt-11"
      >
        {title}
      </h1>
      <p className="mt-4 mb-8 text-pretty text-muted sm:mt-6">{description}</p>
      {children}
    </section>
  );
}
