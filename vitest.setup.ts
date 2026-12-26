import { installAudio } from "@/test/audio";
import { installMatchMedia } from "@/test/media";
import { installPopover } from "@/test/popover";
import { removeViewTransition } from "@/test/view-transition";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vite-plus/test";

installAudio();
installPopover();

beforeEach(() => {
  installMatchMedia();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  removeViewTransition();
  const { dataset } = document.documentElement;
  for (const name of Object.keys(dataset)) delete dataset[name];
});
