import { FONT_STORAGE_KEY } from "@/lib/reading-font";
import { installViewTransition } from "@/test/view-transition";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import FontPicker from "./font-picker";

function trigger() {
  return screen.getByRole("button", { name: /^Reading font:/ });
}

function menu() {
  return screen.queryByRole("group", { name: "Reading font" });
}

describe("FontPicker", () => {
  it("names the control and the font in use", () => {
    render(<FontPicker />);

    expect(trigger()).toHaveAccessibleName("Reading font: Sans Serif");
    expect(menu()).not.toBeInTheDocument();
  });

  it("opens on the font in use", async () => {
    document.documentElement.dataset.font = "mono";
    render(<FontPicker />);

    await userEvent.click(trigger());

    expect(menu()).toBeVisible();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Mono" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Mono" })).toHaveFocus();
  });

  it("applies a clicked font, remembers it and closes", async () => {
    render(<FontPicker />);

    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("radio", { name: "Serif" }));

    expect(document.documentElement.dataset.font).toBe("serif");
    expect(localStorage.getItem(FONT_STORAGE_KEY)).toBe("serif");
    expect(menu()).not.toBeInTheDocument();
    expect(trigger()).toHaveAccessibleName("Reading font: Serif");
    expect(trigger()).toHaveFocus();
  });

  it("closes when the font in use is clicked again", async () => {
    render(<FontPicker />);

    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("radio", { name: "Sans Serif" }));

    expect(menu()).not.toBeInTheDocument();
  });

  it("previews fonts with the arrow keys, and Enter closes the menu without reopening it", async () => {
    render(<FontPicker />);
    await userEvent.click(trigger());

    await userEvent.keyboard("{ArrowDown}");

    expect(document.documentElement.dataset.font).toBe("serif");
    expect(menu()).toBeVisible();

    await userEvent.keyboard("{Enter}");

    expect(menu()).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("captures the old font with the menu still open, then swaps both", async () => {
    const captures = installViewTransition({ isHeld: true });
    render(<FontPicker />);
    await userEvent.click(trigger());

    await userEvent.click(screen.getByRole("radio", { name: "Serif" }));

    expect(captures.map(({ leaving }) => leaving)).toEqual(["font"]);
    expect(menu()).toBeVisible();
    expect(document.documentElement.dataset.font).toBeUndefined();

    act(() => captures[0].finish());

    expect(menu()).not.toBeInTheDocument();
    expect(document.documentElement.dataset.font).toBe("serif");
    expect(document.documentElement.dataset.replaced).toBe("font");
  });

  it("changes the font at once for the arrow keys", async () => {
    const captures = installViewTransition();
    render(<FontPicker />);
    await userEvent.click(trigger());

    await userEvent.keyboard("{ArrowDown}");

    expect(captures).toHaveLength(0);
    expect(document.documentElement.dataset.font).toBe("serif");
  });

  it("closes instead of covering the page when focus tabs out", async () => {
    render(
      <>
        <FontPicker />
        <button type="button">Next control</button>
      </>,
    );
    await userEvent.click(trigger());

    await userEvent.tab();

    expect(menu()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next control" })).toHaveFocus();
  });
});
