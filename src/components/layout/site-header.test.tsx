import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import SiteHeader from "./site-header";

describe("SiteHeader", () => {
  it("is the banner, with the site's name and both reading controls", () => {
    render(<SiteHeader />);

    const banner = within(screen.getByRole("banner"));

    expect(banner.getByText("Lexmere")).toBeInTheDocument();
    expect(banner.getByRole("button", { name: /Reading font/ })).toBeVisible();
    expect(banner.getByRole("switch", { name: "Dark theme" })).toBeVisible();
  });
});
