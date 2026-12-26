import { audioFile, commonsPage, json, stubApi } from "@/test/api";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { audioUrlOf } from "./recordings";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("audioUrlOf", () => {
  it("asks Commons for the page's mp3, once per recording", async () => {
    const fetchStub = stubApi({});
    const recording = { pageUrl: commonsPage(11) };

    const [first, second] = await Promise.all([
      audioUrlOf(recording),
      audioUrlOf(recording),
    ]);

    expect(first).toBe(audioFile(11));
    expect(second).toBe(audioFile(11));
    expect(fetchStub).toHaveBeenCalledOnce();
  });

  it("needs no request when the file is already known", async () => {
    const fetchStub = stubApi({});

    const url = await audioUrlOf({
      pageUrl: commonsPage(12),
      audioUrl: audioFile(12),
    });

    expect(url).toBe(audioFile(12));
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it.each([
    { why: "the page is gone", pageId: 13, reply: { missing: true } },
    {
      why: "no version plays everywhere",
      pageId: 14,
      reply: { videoinfo: [{ derivatives: [{ type: "audio/ogg", src: "" }] }] },
    },
  ])("fails when $why, and asks again next time", async ({ pageId, reply }) => {
    const fetchStub = stubApi({}, () => json({ query: { pages: [reply] } }));
    const recording = { pageUrl: commonsPage(pageId) };

    await expect(audioUrlOf(recording)).rejects.toThrow(
      "No playable recording",
    );
    await expect(audioUrlOf(recording)).rejects.toThrow(
      "No playable recording",
    );

    expect(fetchStub).toHaveBeenCalledTimes(2);
  });
});
