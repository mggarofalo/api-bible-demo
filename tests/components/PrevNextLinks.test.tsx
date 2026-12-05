import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PrevNextLinks } from "@/components/PrevNextLinks";

describe("PrevNextLinks", () => {
  it("names both the arrow link and the text link of each direction", () => {
    render(<PrevNextLinks previousHref="/p" nextHref="/n" />);
    const previous = screen.getAllByRole("link", { name: "Previous" });
    const next = screen.getAllByRole("link", { name: "Next" });
    expect(previous).toHaveLength(2);
    expect(next).toHaveLength(2);
    previous.forEach((link) => expect(link).toHaveAttribute("href", "/p"));
    next.forEach((link) => expect(link).toHaveAttribute("href", "/n"));
  });

  it("shows no link for a direction without a target", () => {
    render(<PrevNextLinks nextHref="/n" />);
    expect(screen.queryByRole("link", { name: "Previous" })).toBeNull();
    expect(screen.getAllByRole("link", { name: "Next" })).toHaveLength(2);
  });
});
