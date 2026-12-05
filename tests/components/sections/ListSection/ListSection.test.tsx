import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListSection } from "@/components/sections/ListSection/ListSection";

const items = [
  { title: "One", href: "/one" },
  { title: "Two", href: "/two", info: "second" },
];

describe("ListSection", () => {
  it("renders a link for each item, with the default title and count", () => {
    render(<ListSection items={items} />);
    expect(screen.getByRole("heading", { name: "Results", level: 2 })).toBeInTheDocument();
    expect(screen.getByText("2").tagName).toBe("P");
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(
      ["/one", "/two"],
    );
  });

  it("shows the info of each item and no empty message", () => {
    render(<ListSection items={items} />);
    expect(screen.getByText("second")).toBeInTheDocument();
    //The item without info shows only its title
    expect(screen.getByRole("link", { name: "One" })).toHaveTextContent(/^One$/);
    expect(
      screen.queryByText("This list has no items for this Bible."),
    ).not.toBeInTheDocument();
  });

  it("uses a custom title", () => {
    render(<ListSection title="Books" items={items} />);
    expect(screen.getByRole("heading", { name: "Books" })).toBeInTheDocument();
  });

  it("hides the header when hideHeader is set", () => {
    render(<ListSection hideHeader items={items} />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("shows an empty message when there are no items", () => {
    render(<ListSection items={[]} />);
    expect(
      screen.getByText("This list has no items for this Bible."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("0").tagName).toBe("P");
  });
});
