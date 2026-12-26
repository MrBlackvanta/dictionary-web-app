import { firstEntry } from "@/data";
import { fillInOpeningWord, holdFirstEntry } from "@/lib/opening-word";
import { WordSearch } from "@/views/home";

export default function Home() {
  return (
    <main className="v-column grow pt-6 pb-21.25 sm:pt-13 sm:pb-31">
      <script dangerouslySetInnerHTML={{ __html: holdFirstEntry }} />
      <WordSearch firstEntry={firstEntry} />
      <script dangerouslySetInnerHTML={{ __html: fillInOpeningWord }} />
    </main>
  );
}
