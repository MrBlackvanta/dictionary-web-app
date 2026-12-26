import { installAudio } from "@/test/audio";
import { installMatchMedia } from "@/test/media";
import { installPopover } from "@/test/popover";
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
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.font;
});
