import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import WordSearch from "./word-search";

function field() {
  return screen.getByRole("textbox", { name: "Search for any word" });
}

async function search(word: string) {
  await userEvent.clear(field());
  await userEvent.type(field(), `${word}{Enter}`);
}

describe("WordSearch", () => {
  it("opens on keyboard, or on the word in the address", () => {
    const { unmount } = render(<WordSearch />);
    expect(field()).toHaveValue("keyboard");
    unmount();

    window.history.replaceState(null, "", "/?word=lead");
    render(<WordSearch />);

    expect(field()).toHaveValue("lead");
  });

  it("gives each search its own address, and Back returns to the last one", async () => {
    render(<WordSearch />);

    await search("lead");
    expect(window.location.search).toBe("?word=lead");

    await search("ice cream");
    expect(window.location.search).toBe("?word=ice+cream");

    window.history.back();

    await waitFor(() => expect(field()).toHaveValue("lead"));
  });

  it("adds no history entry for the word already shown", async () => {
    render(<WordSearch />);
    await search("lead");
    const entries = window.history.length;

    await search("lead");

    expect(window.history.length).toBe(entries);
  });
});
