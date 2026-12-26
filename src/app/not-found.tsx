import { MessagePanel } from "@/components/layout";
import { SITE_NAME } from "@/data";
import type { Metadata } from "next";
import Link from "next/link";

const description =
  "Sorry pal, there’s nothing at this address. The dictionary is one click away.";

export const metadata: Metadata = {
  title: `${SITE_NAME} | Page not found`,
  description,
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <main className="v-main">
      <MessagePanel title="Page Not Found" description={description}>
        <Link href="/" className="v-button">
          Back to the dictionary
        </Link>
      </MessagePanel>
    </main>
  );
}
