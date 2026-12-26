"use client";

import { PlayIcon } from "@/components/icons";
import type { Recording } from "@/lib/dictionary";
import { audioUrlOf } from "@/lib/recordings";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type PlayButtonProps = {
  recording: Recording;
  describedBy?: string;
};

const ICON_SIZE = "ml-0.75 size-3.25 sm:ml-1 sm:size-5.25";

const HARMLESS_ERRORS = ["AbortError", "NotAllowedError"];

function isHarmless(error: unknown) {
  return error instanceof DOMException && HARMLESS_ERRORS.includes(error.name);
}

export default function PlayButton({
  recording,
  describedBy,
}: PlayButtonProps) {
  const player = useRef<HTMLAudioElement>(null);
  const [soundLength, setSoundLength] = useState<number>();
  const isPlaying = soundLength !== undefined;
  const [pendingPlay, setPendingPlay] = useState<symbol>();
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("playing", () => setSoundLength(audio.duration));
    audio.addEventListener("pause", () => setSoundLength(undefined));
    player.current = audio;

    audioUrlOf(recording).then(
      (url) => {
        audio.src ||= url;
      },
      () => undefined,
    );

    return () => {
      audio.pause();
      player.current = null;
    };
  }, [recording]);

  async function play() {
    const audio = player.current;
    if (!audio) return;

    const thisPlay = Symbol();
    setPendingPlay(thisPlay);
    setHasFailed(false);
    try {
      audio.src ||= await audioUrlOf(recording);
      if (player.current !== audio) return;
      if (audio.error) audio.load();
      audio.pause();
      audio.currentTime = 0;
      await audio.play();
    } catch (error) {
      setHasFailed(!isHarmless(error));
    } finally {
      setPendingPlay((last) => (last === thisPlay ? undefined : last));
    }
  }

  return (
    <div className="relative mt-2.5 shrink-0 sm:mt-5">
      <button
        type="button"
        aria-label="Play recording"
        aria-describedby={describedBy}
        data-playing={isPlaying || undefined}
        data-waiting={pendingPlay ? true : undefined}
        onClick={play}
        className="relative flex size-12 items-center justify-center rounded-full bg-accent/25 text-accent duration-0 not-data-playing:hover:bg-accent not-data-playing:hover:text-white data-waiting:opacity-50 data-waiting:transition-opacity data-waiting:delay-200 sm:size-18.75 forced-colors:border"
      >
        <PlayIcon className={ICON_SIZE} />
        {isPlaying && (
          <span
            style={{ "--sound-length": `${soundLength}s` } as CSSProperties}
            className="absolute inset-0 flex v-sound items-center justify-center rounded-full bg-accent text-white forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
          >
            <PlayIcon className={ICON_SIZE} />
          </span>
        )}
      </button>
      {hasFailed && (
        <p
          role="alert"
          className="absolute top-full right-0 mt-1 text-caption whitespace-nowrap text-muted"
        >
          Recording unavailable
        </p>
      )}
    </div>
  );
}
