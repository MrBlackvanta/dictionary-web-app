import { firstEntry } from "@/data";
import { fillInOpeningWord, holdFirstEntry } from "@/lib/opening-word";
import { WordSearch } from "@/views/home";

export default function Home() {
  return (
    <main className="v-main">
      <script dangerouslySetInnerHTML={{ __html: holdFirstEntry }} />
      <WordSearch firstEntry={firstEntry} />
      <script dangerouslySetInnerHTML={{ __html: fillInOpeningWord }} />
    </main>
  );
}
