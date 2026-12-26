export function installAudio() {
  Object.assign(HTMLMediaElement.prototype, {
    load: () => undefined,
    pause: () => undefined,
    play: () => Promise.resolve(),
  });
}
