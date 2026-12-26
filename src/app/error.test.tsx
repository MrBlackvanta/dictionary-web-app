import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vite-plus/test";
import HomeError from "./error";

it("tries again in place", async () => {
  const reset = vi.fn();
  render(<HomeError error={new Error("broken")} reset={reset} />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Something Went Wrong" }),
  ).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(reset).toHaveBeenCalledOnce();
});
