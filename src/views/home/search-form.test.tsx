import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";
import SearchForm from "./search-form";

function field() {
  return screen.getByRole("textbox", { name: "Search for any word" });
}

function submitButton() {
  return screen.getByRole("button", { name: "Search" });
}

function setup(word = "keyboard") {
  const onSearch = vi.fn<(word: string) => void>();
  const view = render(<SearchForm word={word} onSearch={onSearch} />);

  return {
    onSearch,
    show: (next: string) =>
      view.rerender(<SearchForm word={next} onSearch={onSearch} />),
  };
}

describe("SearchForm", () => {
  it("starts filled with the word on the page", () => {
    setup("lead");

    expect(field()).toHaveValue("lead");
    expect(field()).toBeValid();
  });

  it("searches the trimmed word on Enter and on the button", async () => {
    const { onSearch } = setup();

    await userEvent.clear(field());
    await userEvent.type(field(), "  ice cream {Enter}");
    await userEvent.click(submitButton());

    expect(onSearch.mock.calls).toEqual([["ice cream"], ["ice cream"]]);
  });

  it("never lets the browser submit the form and reload the page", async () => {
    setup();
    const submitted = vi.fn((event: Event) => event.defaultPrevented);
    window.addEventListener("submit", submitted, { once: true });

    await userEvent.click(submitButton());

    expect(submitted).toHaveReturnedWith(true);
  });

  it.each(["", "   "])(
    "explains a blank submit of %o instead of searching",
    async (typed) => {
      const { onSearch } = setup();

      await userEvent.clear(field());
      if (typed) await userEvent.type(field(), typed);
      await userEvent.click(submitButton());

      expect(onSearch).not.toHaveBeenCalled();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Whoops, can’t be empty…",
      );
      expect(field()).toBeInvalid();
      expect(field()).toHaveAccessibleDescription("Whoops, can’t be empty…");
      expect(field()).toHaveFocus();
    },
  );

  it("announces the error again on a second blank submit", async () => {
    setup();
    await userEvent.clear(field());

    await userEvent.click(submitButton());
    const first = screen.getByRole("alert");
    await userEvent.click(submitButton());

    expect(screen.getByRole("alert")).not.toBe(first);
  });

  it("clears the error with the first letter typed", async () => {
    setup();
    await userEvent.clear(field());
    await userEvent.click(submitButton());

    await userEvent.type(field(), "l");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(field()).toBeValid();
    expect(field()).not.toHaveAccessibleDescription();
  });

  it("follows the word on the page and drops a stale error", async () => {
    const { show } = setup("lead");
    await userEvent.clear(field());
    await userEvent.click(submitButton());

    show("bank");

    expect(field()).toHaveValue("bank");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps what was typed before the page became interactive", async () => {
    const page = <SearchForm word="keyboard" onSearch={vi.fn()} />;
    const container = document.createElement("div");
    container.innerHTML = renderToString(page);
    document.body.append(container);
    await userEvent.clear(field());
    await userEvent.type(field(), "lead");

    let root: Root | undefined;
    await act(async () => {
      root = hydrateRoot(container, page);
    });

    expect(field()).toHaveValue("lead");

    await act(async () => root?.unmount());
    container.remove();
  });
});
