import { beforeEach, describe, expect, it, vi } from "vitest";
import BooksListPage from "@/app/bibles/[bibleId]/books/page";
import { ResultList } from "@/components/ResultList";
import { bookListParamSpec } from "@/utils/apiParams";
import { panelProps, propsOf } from "../../../panelProps";

const listBooks = vi.hoisted(() => vi.fn());

vi.mock("@/utils/api", () => ({
  client: { books: { list: listBooks } },
}));
vi.mock("@/utils/getDemoBible", () => ({
  getDemoBible: async (id: string) => ({ id, name: "Demo Bible" }),
}));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

const bibleId = "de4e12af7f28f599-01";

beforeEach(() => {
  listBooks.mockReset();
  listBooks.mockResolvedValue({ data: [{ id: "GEN", name: "Genesis" }] });
});

const render = (searchParams: Record<string, string>) =>
  BooksListPage({
    params: Promise.resolve({ bibleId }),
    searchParams: Promise.resolve(searchParams),
  });

describe("BooksListPage", () => {
  it("asks for chapters when its URL sets nothing", async () => {
    await render({});
    expect(listBooks).toHaveBeenCalledWith(bibleId, { includeChapters: true });
  });

  it("lets its URL replace and add options", async () => {
    await render({
      "include-chapters": "false",
      "include-chapters-and-sections": "true",
    });
    expect(listBooks).toHaveBeenCalledWith(bibleId, {
      includeChapters: false,
      includeChaptersAndSections: true,
    });
  });

  it("doesn't send a value the API wouldn't accept, and says why", async () => {
    const page = await render({ "include-chapters": "1" });
    expect(listBooks).toHaveBeenCalledWith(bibleId, { includeChapters: true });
    expect(panelProps(page)?.query?.errors).toEqual([
      {
        name: "include-chapters",
        value: "1",
        message: "must be true or false",
      },
    ]);
  });

  it("shows a book's chapter count only when it has chapters", async () => {
    listBooks.mockResolvedValueOnce({
      data: [
        { id: "GEN", name: "Genesis", chapters: [{ id: "GEN.1" }] },
        { id: "EXO", name: "Exodus" },
      ],
    });
    const list = propsOf(await render({}), ResultList);
    expect(list?.items.map(({ info }) => info)).toEqual([
      "1 chapters",
      undefined,
    ]);
  });

  it("shows the panel the options it sent", async () => {
    const panel = panelProps(await render({ "include-chapters": "false" }));
    expect(panel?.request?.options).toBe(listBooks.mock.calls[0][1]);
    expect(panel?.query?.spec).toBe(bookListParamSpec);
  });
});
