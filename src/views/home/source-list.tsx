import { NewWindowIcon } from "@/components/icons";
import { useId } from "react";

type SourceListProps = {
  urls: string[];
};

function readable(url: string) {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

export default function SourceList({ urls }: SourceListProps) {
  const labelId = useId();

  return (
    <footer className="mt-8 flex flex-col gap-2 border-t border-rule pt-6 text-caption sm:mt-10 sm:flex-row sm:gap-5 sm:pt-4.75">
      <p id={labelId} className="text-muted">
        Source
      </p>
      <ul aria-labelledby={labelId} className="list-[''] space-y-2">
        {urls.map((url) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-2 hover:text-accent"
            >
              <span className="underline">{readable(url)}</span>
              <NewWindowIcon className="shrink-0 text-muted" />
              <span className="sr-only">(opens in a new window)</span>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
