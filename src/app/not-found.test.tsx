import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import NotFound, { metadata } from "./not-found";

describe("NotFound", () => {
  it("names the problem and links back to the dictionary", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Page Not Found" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Back to the dictionary" }),
    ).toHaveAttribute("href", "/");
  });

  it("carries its own title and drops the home canonical", () => {
    expect(metadata.title).toBe("Lexmere | Page not found");
    expect(metadata.alternates).toEqual({ canonical: null });
  });
});
