import { audioFile, commonsPage, json, stubApi } from "@/test/api";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import PlayButton from "./play-button";

let played: HTMLAudioElement[] = [];
const play = vi.fn<() => Promise<void>>();

beforeEach(() => {
  played = [];
  play.mockReset().mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (
    this: HTMLAudioElement,
  ) {
    played.push(this);
    return play();
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function button() {
  return screen.getByRole("button", { name: "Play recording" });
}

describe("PlayButton", () => {
  it("plays a known file without asking Commons", async () => {
    const fetchStub = stubApi({});
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(21), audioUrl: audioFile(21) }}
      />,
    );

    await userEvent.click(button());

    expect(played.map(({ src }) => src)).toEqual([audioFile(21)]);
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("finds the file before the click, so the click plays at once", async () => {
    const fetchStub = stubApi({});
    render(<PlayButton recording={{ pageUrl: commonsPage(22) }} />);
    await waitFor(() => expect(fetchStub).toHaveBeenCalledOnce());

    await userEvent.click(button());

    expect(played.map(({ src }) => src)).toEqual([audioFile(22)]);
    expect(fetchStub).toHaveBeenCalledOnce();
  });

  it("replays from the start on every click", async () => {
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(23), audioUrl: audioFile(23) }}
      />,
    );

    await userEvent.click(button());
    played[0].currentTime = 0.6;
    await userEvent.click(button());

    expect(played).toHaveLength(2);
    expect(played[1].currentTime).toBe(0);
  });

  it("says when a recording cannot play, and lets the next click retry", async () => {
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(24), audioUrl: audioFile(24) }}
      />,
    );
    play.mockRejectedValueOnce(new DOMException("", "NotSupportedError"));

    await userEvent.click(button());
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Recording unavailable",
    );

    const reload = vi.spyOn(HTMLMediaElement.prototype, "load");
    Object.defineProperty(played[0], "error", { value: new Error("network") });
    await userEvent.click(button());
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("stays lit for as long as the recording plays", async () => {
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(28), audioUrl: audioFile(28) }}
      />,
    );
    await userEvent.click(button());

    act(() => void played[0].dispatchEvent(new Event("playing")));
    expect(button()).toHaveAttribute("data-playing");

    act(() => void played[0].dispatchEvent(new Event("pause")));
    expect(button()).not.toHaveAttribute("data-playing");
  });

  it("fills for the length of the sound, and starts over on a replay", async () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause");
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(29), audioUrl: audioFile(29) }}
      />,
    );
    await userEvent.click(button());
    const [audio] = played;
    Object.defineProperty(audio, "duration", { value: 1.2 });
    const fill = () =>
      button().querySelector<HTMLElement>("[style*='--sound-length']");
    expect(fill()).toBeNull();

    act(() => void audio.dispatchEvent(new Event("playing")));
    const firstFill = fill();
    expect(firstFill?.style.getPropertyValue("--sound-length")).toBe("1.2s");

    pause.mockImplementation(function (this: HTMLAudioElement) {
      this.dispatchEvent(new Event("pause"));
    });
    await userEvent.click(button());
    expect(fill()).toBeNull();

    act(() => void audio.dispatchEvent(new Event("playing")));
    expect(fill()).not.toBe(firstFill);
  });

  it("shows it is waiting until the latest click has sound", async () => {
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(30), audioUrl: audioFile(30) }}
      />,
    );
    const first = Promise.withResolvers<void>();
    const second = Promise.withResolvers<void>();
    play.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);

    await userEvent.click(button());
    expect(button()).toHaveAttribute("data-waiting");

    await userEvent.click(button());
    await act(async () => first.reject(new DOMException("", "AbortError")));
    expect(button()).toHaveAttribute("data-waiting");

    await act(async () => second.resolve());
    expect(button()).not.toHaveAttribute("data-waiting");
  });

  it("stops waiting when the recording cannot play", async () => {
    render(
      <PlayButton
        recording={{ pageUrl: commonsPage(31), audioUrl: audioFile(31) }}
      />,
    );
    play.mockRejectedValueOnce(new DOMException("", "NotSupportedError"));

    await userEvent.click(button());

    expect(screen.getByRole("alert")).toBeVisible();
    expect(button()).not.toHaveAttribute("data-waiting");
  });

  it("says so when Commons has no file, but only once it is asked for", async () => {
    stubApi({}, () => json({ query: { pages: [{}] } }));
    render(<PlayButton recording={{ pageUrl: commonsPage(25) }} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await userEvent.click(button());

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(played).toHaveLength(0);
  });

  it.each(["AbortError", "NotAllowedError"])(
    "stays quiet about %s, which the next click fixes",
    async (name) => {
      render(
        <PlayButton
          recording={{ pageUrl: commonsPage(26), audioUrl: audioFile(26) }}
        />,
      );
      play.mockRejectedValueOnce(new DOMException("", name));

      await userEvent.click(button());

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    },
  );

  it("does not play a word that left the page while its file was loading", async () => {
    let answer: (response: Response) => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
    );
    const { unmount } = render(
      <PlayButton recording={{ pageUrl: commonsPage(27) }} />,
    );
    await userEvent.click(button());

    unmount();
    await act(async () =>
      answer(
        json({
          query: {
            pages: [
              {
                videoinfo: [
                  { derivatives: [{ type: "audio/mpeg", src: audioFile(27) }] },
                ],
              },
            ],
          },
        }),
      ),
    );

    expect(played).toHaveLength(0);
  });
});
