import type { ReactNode, Ref } from "react";

type MessagePanelProps = {
  title: string;
  description: string;
  headingRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
};

export default function MessagePanel({
  title,
  description,
  headingRef,
  children,
}: MessagePanelProps) {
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
      <p className="mt-4 mb-8 text-pretty text-muted sm:mt-6">{description}</p>
      {children}
    </section>
  );
}
