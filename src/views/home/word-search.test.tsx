import { firstEntry } from "@/data";
import { apiEntry, commonsPage, json, leadEntries, stubApi } from "@/test/api";
import { setMediaMatch } from "@/test/media";
import { installViewTransition } from "@/test/view-transition";
import { act, render, screen, waitFor, within } from "@testing-library/react";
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

function article() {
  return screen.getByRole("article");
}

function watchClick() {
  const click = { isLeftToBrowser: false };
  window.addEventListener(
    "click",
    (event) => {
      click.isLeftToBrowser = !event.defaultPrevented;
      event.preventDefault();
    },
    { once: true },
  );
  return click;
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
    guide: json([
      apiEntry({ word: "guide", phonetic: "/ɡaɪd/" }),
      apiEntry({ word: "guide", phonetic: "/ɡiːd/" }),
    ]),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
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
    expect(screen.getByText("Looking up the word…")).toBeInTheDocument();

    await headword("lead");
    expect(screen.queryByText("Looking up the word…")).not.toBeInTheDocument();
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

  it("lists each part of speech with its meanings, examples and synonyms", async () => {
    renderPage();

    const noun = screen
      .getByRole("heading", { level: 2, name: "noun" })
      .closest("section")!;
    const verb = screen
      .getByRole("heading", { level: 2, name: "verb" })
      .closest("section")!;

    expect(
      within(noun).getByRole("heading", { level: 3, name: "Meaning" }),
    ).toBeVisible();
    expect(within(noun).getByText(/^\(etc\.\) A set of keys/)).toBeVisible();
    expect(
      within(noun).getByRole("link", { name: "electronic keyboard" }),
    ).toHaveAttribute("href", "/?word=electronic+keyboard");
    expect(within(noun).queryByText(/“/)).not.toBeInTheDocument();

    expect(
      within(verb).getByText(
        "“Keyboarding is the part of this job I hate the most.”",
      ),
    ).toBeVisible();
    expect(
      within(verb).queryByRole("heading", { name: "Synonyms" }),
    ).not.toBeInTheDocument();
  });

  it("nests the meanings of a second sound under that sound", async () => {
    renderPage("/?word=lead");
    await headword("lead");

    const headings = within(article())
      .getAllByRole("heading")
      .map(({ tagName, textContent }) => `${tagName} ${textContent}`);

    expect(headings).toEqual([
      "H1 lead",
      "H2 noun",
      "H3 Meaning",
      "H2 lead",
      "H3 verb",
      "H4 Meaning",
      "H4 Synonyms",
    ]);
  });

  it("credits every page the entry came from, each in a new window", async () => {
    stubApi({
      café: json([
        apiEntry({
          word: "café",
          phonetics: [{ audio: "cafe.mp3", sourceUrl: commonsPage(7) }],
          sourceUrls: ["https://en.wiktionary.org/wiki/caf%C3%A9"],
        }),
      ]),
    });
    renderPage("/?word=café");
    await headword("café");

    const sources = within(
      screen.getByRole("list", { name: "Source" }),
    ).getAllByRole("link");

    expect(sources.map((link) => link.getAttribute("href"))).toEqual([
      "https://en.wiktionary.org/wiki/caf%C3%A9",
      commonsPage(7),
    ]);
    expect(sources[0]).toHaveAccessibleName(
      /^https:\/\/en\.wiktionary\.org\/wiki\/café.*opens in a new window/,
    );
    for (const link of sources)
      expect(link).toHaveAttribute("target", "_blank");
  });

  it("shows a source address it cannot decode as it came", async () => {
    const broken = "https://en.wiktionary.org/wiki/100%";
    stubApi({ lead: json([apiEntry({ sourceUrls: [broken] })]) });
    renderPage("/?word=lead");
    await headword("lead");

    expect(screen.getByText(broken)).toBeVisible();
  });

  it("opens a synonym in place and moves focus to its heading", async () => {
    renderPage("/?word=lead");
    await headword("lead");
    const click = watchClick();

    await userEvent.click(screen.getByRole("link", { name: "guide" }));

    expect(click.isLeftToBrowser).toBe(false);
    expect(await headword("guide")).toHaveFocus();
    expect(window.location.search).toBe("?word=guide");
    expect(field()).toHaveValue("guide");
  });

  it.each(["Control", "Meta", "Shift", "Alt"])(
    "leaves a synonym clicked with %s to the browser",
    async (modifier) => {
      renderPage("/?word=lead");
      await headword("lead");
      const user = userEvent.setup();
      const link = screen.getByRole("link", { name: "guide" });
      const click = watchClick();

      await user.keyboard(`{${modifier}>}`);
      await user.click(link);

      expect(click.isLeftToBrowser).toBe(true);
      expect(window.location.search).toBe("?word=lead");
    },
  );

  it("leaves focus alone when Back undoes a synonym", async () => {
    renderPage("/?word=lead");
    await headword("lead");
    await userEvent.click(screen.getByRole("link", { name: "guide" }));
    await headword("guide");

    await userEvent.click(field());
    window.history.back();

    await headword("lead");
    expect(field()).toHaveFocus();
  });

  it("leaves focus in the field for a typed search, even after a synonym", async () => {
    let answerGuide: () => void = () => undefined;
    stubApi({
      lead: json(leadEntries),
      guide: () =>
        new Promise((resolve) => {
          answerGuide = () => resolve(json([apiEntry({ word: "guide" })]));
        }),
      bank: json([apiEntry({ word: "bank" })]),
    });
    renderPage("/?word=lead");
    await headword("lead");

    await userEvent.click(screen.getByRole("link", { name: "guide" }));
    await search("bank");
    answerGuide();

    await headword("bank");
    expect(field()).toHaveFocus();
  });

  it("announces each new word, but not the one the page opens on", async () => {
    renderPage();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    await search("lead");
    await headword("lead");

    expect(screen.getByRole("status")).toHaveTextContent("Showing lead");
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
    expect(article().parentElement).toHaveAttribute("aria-busy", "true");
    expect(await headword("keyboard")).toBeVisible();

    answer();
    await headword("lead");
    expect(article().parentElement).toHaveAttribute("aria-busy", "false");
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

  it("names the page after the word on show", async () => {
    renderPage();
    const opening = "Lexmere | Look up any English word";
    expect(document.title).toBe(opening);

    await search("lead");
    await headword("lead");
    expect(document.title).toBe("Lexmere | lead");

    window.history.back();
    await headword("keyboard");
    expect(document.title).toBe(opening);
  });

  it("returns to a word it already looked up without asking again", async () => {
    renderPage();
    await search("lead");
    await headword("lead");
    await search("bank");
    await headword("bank");
    const requests = fetchStub.mock.calls.length;

    window.history.back();

    await headword("lead");
    expect(fetchStub).toHaveBeenCalledTimes(requests);
  });

  it("adds no history entry for the word already shown", async () => {
    renderPage();
    await search("lead");
    const entries = window.history.length;

    await search("lead");

    await waitFor(() => expect(window.history.length).toBe(entries));
  });

  describe("without an answer", () => {
    const notFound = "No Definitions Found";
    const unreachable = "Couldn’t Reach the Dictionary";

    function tryAgain() {
      return screen.queryByRole("button", { name: "Try again" });
    }

    it("says so for a word the dictionary does not know", async () => {
      document.documentElement.dataset.opening = "brnach";
      renderPage("/?word=brnach");

      expect(await headword(notFound)).toBeVisible();
      expect(document.documentElement.dataset.opening).toBeUndefined();
      expect(screen.queryByRole("article")).not.toBeInTheDocument();
      expect(tryAgain()).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(
        "No definitions found for brnach",
      );
    });

    it("moves focus to the message when a synonym leads nowhere", async () => {
      renderPage();

      await userEvent.click(
        screen.getByRole("link", { name: "electronic keyboard" }),
      );

      expect(await headword(notFound)).toHaveFocus();
    });

    it("recovers through Try again, and moves focus to the word", async () => {
      stubApi({ lead: json({}, 500) });
      renderPage("/?word=lead");
      await headword(unreachable);
      expect(screen.getByRole("status")).toHaveTextContent(
        "The dictionary couldn’t be reached",
      );

      stubApi({ lead: json(leadEntries) });
      await userEvent.click(tryAgain()!);

      expect(await headword("lead")).toHaveFocus();
      expect(tryAgain()).not.toBeInTheDocument();
    });

    it("keeps focus on Try again, and speaks up again, when it still fails", async () => {
      let fail: () => void = () => undefined;
      stubApi({
        lead: () =>
          new Promise((_, reject) => {
            fail = () => reject(new TypeError("Failed to fetch"));
          }),
      });
      renderPage("/?word=lead");
      act(() => fail());
      await headword(unreachable);

      await userEvent.click(tryAgain()!);
      expect(screen.getByRole("status")).toBeEmptyDOMElement();

      act(() => fail());
      await waitFor(() =>
        expect(screen.getByRole("status")).not.toBeEmptyDOMElement(),
      );
      expect(tryAgain()).toHaveFocus();
    });

    it("asks again when the same word is searched once more", async () => {
      renderPage("/?word=brnach");
      await headword(notFound);
      stubApi({ brnach: json([apiEntry({ word: "brnach" })]) });

      await userEvent.type(field(), "{Enter}");

      expect(await headword("brnach")).toBeVisible();
      expect(field()).toHaveFocus();
    });

    it("does not ask again for a word already on show", async () => {
      renderPage("/?word=lead");
      await headword("lead");
      const requests = fetchStub.mock.calls.length;

      await userEvent.type(field(), "{Enter}");

      expect(fetchStub).toHaveBeenCalledTimes(requests);
      expect(article().parentElement).toHaveAttribute("aria-busy", "false");
    });
  });

  describe("in motion", () => {
    const unreachable = "Couldn’t Reach the Dictionary";
    const { dataset } = document.documentElement;

    function face() {
      return screen.getByText("😕");
    }

    it("keeps the first word still", async () => {
      const captures = installViewTransition();
      renderPage();
      await headword("keyboard");

      expect(captures).toHaveLength(0);
      expect(article()).not.toHaveAttribute("data-arriving");
    });

    it("keeps a word opened from its address still", async () => {
      const captures = installViewTransition();
      dataset.opening = "lead";
      renderPage("/?word=lead");
      await headword("lead");

      expect(captures).toHaveLength(0);
      expect(article()).not.toHaveAttribute("data-arriving");
    });

    it("captures the old word before the next one arrives", async () => {
      const captures = installViewTransition();
      renderPage();

      await search("lead");
      await headword("lead");

      expect(captures.map(({ leaving }) => leaving)).toEqual(["entry"]);
      expect(dataset.leaving).toBeUndefined();
      expect(dataset.replaced).toBe("entry");
      expect(article()).toHaveAttribute("data-arriving");
    });

    it("travels forward for a search, back for Back, forward for Forward", async () => {
      renderPage();
      await search("lead");
      await headword("lead");
      expect(dataset.travel).toBe("forward");

      window.history.back();
      await headword("keyboard");
      expect(dataset.travel).toBe("back");

      window.history.forward();
      await headword("lead");
      expect(dataset.travel).toBe("forward");
    });

    it("travels forward again when a search follows Back", async () => {
      renderPage();
      await search("lead");
      await headword("lead");
      window.history.back();
      await headword("keyboard");

      await search("bank");
      await headword("bank");
      expect(dataset.travel).toBe("forward");

      window.history.back();
      await headword("keyboard");
      expect(dataset.travel).toBe("back");
    });

    it("still travels forward for Forward after going Back twice", async () => {
      renderPage();
      await search("lead");
      await headword("lead");
      await search("bank");
      await headword("bank");
      window.history.back();
      await headword("lead");
      window.history.back();
      await headword("keyboard");

      window.history.forward();
      await headword("lead");

      expect(dataset.travel).toBe("forward");
    });

    it("swaps without a capture under reduced motion", async () => {
      const captures = installViewTransition();
      setMediaMatch("(prefers-reduced-motion: reduce)", true);
      renderPage();

      await search("lead");
      await headword("lead");

      expect(captures).toHaveLength(0);
    });

    it("lets the new word arrive alone when the page jumps to the top", async () => {
      const captures = installViewTransition();
      renderPage();
      await search("lead");
      await headword("lead");
      vi.stubGlobal("scrollY", 300);

      await search("bank");
      await headword("bank");

      expect(captures).toHaveLength(1);
      expect(dataset.replaced).toBeUndefined();
      expect(article()).toHaveAttribute("data-arriving");
    });

    it("never shows a word that was overtaken while the old one was captured", async () => {
      const captures = installViewTransition({ isHeld: true });
      renderPage();
      await search("lead");
      await waitFor(() => expect(captures).toHaveLength(1));
      await search("bank");
      await waitFor(() => expect(captures).toHaveLength(2));

      act(() => captures[0].finish());
      expect(await headword("keyboard")).toBeVisible();

      act(() => captures[1].finish());
      expect(await headword("bank")).toBeVisible();
    });

    it("repeats only the face when Try again fails", async () => {
      const captures = installViewTransition();
      stubApi({ lead: json({}, 500) });
      renderPage();
      await search("lead");
      const message = (await headword(unreachable)).closest("section");
      expect(message).toHaveAttribute("data-arriving");
      const firstFace = face();
      expect(firstFace).toHaveAttribute("data-arriving");

      await userEvent.click(screen.getByRole("button", { name: "Try again" }));
      await waitFor(() => expect(face()).not.toBe(firstFace));

      expect(face()).toHaveAttribute("data-arriving");
      expect(screen.getByRole("heading").closest("section")).toBe(message);
      expect(message).not.toHaveAttribute("data-arriving");
      expect(captures).toHaveLength(1);
    });

    it("travels forward out of Try again, even after Back", async () => {
      stubApi({
        lead: json({}, 500),
        bank: json([apiEntry({ word: "bank" })]),
      });
      renderPage();
      await search("lead");
      await headword(unreachable);
      await search("bank");
      await headword("bank");
      window.history.back();
      await headword(unreachable);
      expect(dataset.travel).toBe("back");

      stubApi({ lead: json(leadEntries) });
      await userEvent.click(screen.getByRole("button", { name: "Try again" }));
      await headword("lead");

      expect(dataset.travel).toBe("forward");
    });
  });
});
