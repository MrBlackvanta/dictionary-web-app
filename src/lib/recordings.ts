import type { Recording } from "./dictionary";

type CommonsReply = {
  query: {
    pages: {
      videoinfo?: { derivatives: { src: string; type: string }[] }[];
    }[];
  };
};

const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const REQUEST_TIMEOUT = 10_000;

const audioUrls = new Map<string, Promise<string>>();

async function findAudioUrl(pageUrl: string) {
  const query = new URLSearchParams({
    action: "query",
    pageids: new URL(pageUrl).searchParams.get("curid") ?? "",
    prop: "videoinfo",
    viprop: "derivatives",
    format: "json",
    formatversion: "2",
    origin: "*",
  });
  const response = await fetch(`${COMMONS_API}?${query}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  });
  const { query: found } = (await response.json()) as CommonsReply;
  const mp3 = found.pages[0].videoinfo?.[0].derivatives.find(({ type }) =>
    type.startsWith("audio/mpeg"),
  );

  if (!mp3) throw new Error(`No playable recording at ${pageUrl}`);
  return mp3.src;
}

export function audioUrlOf({ pageUrl, audioUrl }: Recording) {
  if (audioUrl) return Promise.resolve(audioUrl);

  const known = audioUrls.get(pageUrl);
  if (known) return known;

  const search = findAudioUrl(pageUrl);
  audioUrls.set(pageUrl, search);
  search.catch(() => audioUrls.delete(pageUrl));
  return search;
}
