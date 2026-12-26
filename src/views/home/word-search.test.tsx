import { firstEntry } from "@/data";
import { apiEntry, commonsPage, json, leadEntries, stubApi } from "@/test/api";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import WordSearch from "./word-search";

function renderPage(address = "/") {
  window.history.replaceState(null, "", address);
  return render(<WordSearch firstEntry={firstEntry} />);
}

function field() {
  return screen.getByRole("textbox", { name: "Search for any word" });
}

function headword(name: string) {
  return screen.findByRole("heading", { level: 1, name });
}

async function search(word: string) {
  await userEvent.clear(field());
  await userEvent.type(field(), `${word}{Enter}`);
}

let fetchStub: ReturnType<typeof stubApi>;

beforeEach(() => {
  fetchStub = stubApi({
    lead: json(leadEntries),
    bank: json([
      apiEntry({
        word: "bank",
        phonetic: "/bæŋk/",
        phonetics: [{ audio: "bank.mp3", sourceUrl: commonsPage(31) }],
      }),
    ]),
    hello: json([apiEntry({ word: "hello" })]),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.opening;
});

describe("WordSearch", () => {
  it("opens on keyboard without a single request", async () => {
    renderPage();

    expect(await headword("keyboard")).toBeVisible();
    expect(screen.getByText("/ˈkiːbɔːd/")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Play recording" }),
    ).toHaveAccessibleDescription("/ˈkiːbɔːd/");
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("opens on the word in the address, and reveals only that word", async () => {
    document.documentElement.dataset.opening = "lead";
    renderPage("/?word=lead");

    expect(field()).toHaveValue("lead");
    expect(document.documentElement.dataset.opening).toBe("lead");

    await headword("lead");
    expect(document.documentElement.dataset.opening).toBeUndefined();
  });

  it("gives each sound of a word its own heading and recording", async () => {
    renderPage("/?word=lead");
    await headword("lead");

    const second = screen.getByRole("heading", { level: 2, name: "lead" });

    expect(screen.getByText("/lɛd/")).toBeVisible();
    expect(
      within(second.closest("header")!).getByRole("button"),
    ).toHaveAccessibleDescription("/liːd/");
  });

  it("shows neither a phonetic nor a play button it does not have", async () => {
    renderPage("/?word=hello");
    await headword("hello");

    expect(screen.queryByText(/^\//)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Play recording" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the last word on show, marked busy, until the next one arrives", async () => {
    let answer: () => void = () => undefined;
    stubApi({
      lead: () =>
        new Promise((resolve) => {
          answer = () => resolve(json(leadEntries));
        }),
    });
    renderPage();

    await search("lead");
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "true");
    expect(await headword("keyboard")).toBeVisible();

    answer();
    await headword("lead");
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "false");
  });

  it("ignores an answer that arrives after a newer search", async () => {
    let answerLead: () => void = () => undefined;
    stubApi({
      lead: () =>
        new Promise((resolve) => {
          answerLead = () => resolve(json(leadEntries));
        }),
      bank: json([apiEntry({ word: "bank" })]),
    });
    renderPage();

    await search("lead");
    await search("bank");
    await headword("bank");
    answerLead();
    await new Promise((settled) => setTimeout(settled, 20));

    expect(await headword("bank")).toBeVisible();
  });

  it("gives each search its own address, and Back returns to the last word", async () => {
    renderPage();

    await search("lead");
    await headword("lead");
    expect(window.location.search).toBe("?word=lead");

    await search("bank");
    await headword("bank");
    expect(window.location.search).toBe("?word=bank");

    window.history.back();
    await headword("lead");
    expect(field()).toHaveValue("lead");

    window.history.back();
    await headword("keyboard");
    expect(field()).toHaveValue("keyboard");
  });

  it("adds no history entry for the word already shown", async () => {
    renderPage();
    await search("lead");
    const entries = window.history.length;

    await search("lead");

    await waitFor(() => expect(window.history.length).toBe(entries));
  });
});
