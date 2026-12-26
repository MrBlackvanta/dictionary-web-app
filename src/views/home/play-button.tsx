"use client";

import { PlayIcon } from "@/components/icons";
import type { Recording } from "@/lib/dictionary";
import { audioUrlOf } from "@/lib/recordings";
import { useEffect, useRef, useState } from "react";

type PlayButtonProps = {
  recording: Recording;
  describedBy?: string;
};

const HARMLESS_ERRORS = ["AbortError", "NotAllowedError"];

function isHarmless(error: unknown) {
  return error instanceof DOMException && HARMLESS_ERRORS.includes(error.name);
}

export default function PlayButton({
  recording,
  describedBy,
}: PlayButtonProps) {
  const player = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("playing", () => setIsPlaying(true));
    audio.addEventListener("pause", () => setIsPlaying(false));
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

    setHasFailed(false);
    try {
      audio.src ||= await audioUrlOf(recording);
      if (player.current !== audio) return;
      if (audio.error) audio.load();
      audio.currentTime = 0;
      await audio.play();
    } catch (error) {
      setHasFailed(!isHarmless(error));
    }
  }

  return (
    <div className="relative mt-2.5 shrink-0 sm:mt-5">
      <button
        type="button"
        aria-label="Play recording"
        aria-describedby={describedBy}
        data-playing={isPlaying || undefined}
        onClick={play}
        className="flex size-12 items-center justify-center rounded-full bg-accent/25 text-accent hover:bg-accent hover:text-white data-playing:bg-accent data-playing:text-white sm:size-18.75 forced-colors:border"
      >
        <PlayIcon className="ml-0.75 size-3.25 sm:ml-1 sm:size-5.25" />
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
