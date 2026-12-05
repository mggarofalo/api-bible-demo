import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BibleNavProvider, BiblePicker, NavBible } from "@/components/BibleNav";
import { BibleSidebar } from "@/components/BibleSidebar";
import { EndpointNav } from "@/components/EndpointNav";
import { ReferencePanel, ReferencePicker } from "@/components/ReferencePicker";
import type { SidebarBook } from "@/utils/getSidebarBooks";

//The navigation shows the names of books and Bibles. Each one is in the language of its
//Bible, so it carries the `lang` and `dir` of that Bible.

const route = vi.hoisted(() => ({
  pathname: "/bibles/heb/chapters/GEN.1",
  params: { bibleId: "heb", chapterId: "GEN.1" } as Record<string, string>,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => route.pathname,
  useParams: () => route.params,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/link", () => ({
  default: ({
    prefetch,
    children,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) => (
    <a data-prefetch={String(prefetch)} {...rest}>
      {children}
    </a>
  ),
}));

const hebrew = { lang: "he", dir: "rtl" as const };
const bibles: NavBible[] = [
  { id: "heb", name: "תנ״ך", abbreviation: "HEB", language: "Hebrew", textLanguage: hebrew },
  { id: "eng", name: "English Bible", abbreviation: "EB", language: "English" },
];
const books: SidebarBook[] = [
  { id: "GEN", name: "בראשית", chapters: [{ id: "GEN.1", number: "1" }] },
];

const withNav = (children: ReactNode, bibleList = bibles) =>
  render(
    <BibleNavProvider bibleId="heb" bibles={bibleList} books={books}>
      {children}
    </BibleNavProvider>,
  );

const expectHebrew = (element: Element) => {
  expect(element).toHaveAttribute("lang", "he");
  expect(element).toHaveAttribute("dir", "rtl");
};

describe("language of Bible text in the navigation", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => [] })));
  });

  it("tags the Bible and book names of the endpoint rows", () => {
    withNav(<EndpointNav />);
    expectHebrew(screen.getByText("HEB"));
    expectHebrew(screen.getByText("בראשית"));
    expectHebrew(screen.getByText("בראשית 1"));
  });

  it("does not tag the English fallback name of a Bible with no abbreviation", () => {
    withNav(<EndpointNav />, [{ ...bibles[0], abbreviation: "" }]);
    //The "Bible" link and the row name have the same text. The row name is a span.
    const rowName = screen.getAllByText("Bible").find((element) => element.tagName === "SPAN");
    expect(rowName).toBeDefined();
    expect(rowName).not.toHaveAttribute("lang");
  });

  it("tags the book names in the sidebar", async () => {
    const user = userEvent.setup();
    withNav(<BibleSidebar />);
    await user.hover(screen.getByRole("button", { name: "Open the sidebar" }));
    const link = await screen.findByRole("link", { name: "בראשית" });
    //The name is inline in the link, so the link itself keeps the English UI's alignment
    expect(link).not.toHaveAttribute("dir");
    expectHebrew(within(link).getByText("בראשית"));
  });

  it("tags the reference text and the book options of the reference form", () => {
    withNav(
      <>
        <ReferencePicker />
        <ReferencePanel />
      </>,
    );
    expectHebrew(screen.getByText("בראשית 1"));
    const options = within(screen.getByRole("combobox", { name: "Book" })).getAllByRole("option");
    //The first option is the English "Book" prompt
    expect(options[0]).not.toHaveAttribute("lang");
    expectHebrew(options[1]);
  });

  it("tags each Bible name in the Bible list with its own language", async () => {
    const user = userEvent.setup();
    document.cookie = "bible-scope=all; path=/";
    withNav(<BiblePicker />);
    await user.click(screen.getByRole("button", { name: "Bible: HEB" }));
    const list = screen.getByRole("listbox");
    const name = within(list).getByText("תנ״ך");
    expectHebrew(name);
    //Inline: the option's paragraph keeps the list's alignment
    expect(name.parentElement).not.toHaveAttribute("dir");
    expect(within(list).getByText("English Bible")).not.toHaveAttribute("lang");
  });
});
