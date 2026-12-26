import { describe, expect, it, vi } from "vitest";
import BiblesPage from "@/app/bibles/page";
import { demoBibles } from "@/utils/demoBibles";
import { panelProps } from "../panelProps";

const listBibles = vi.hoisted(() =>
  vi.fn<(options: object) => Promise<{ data: [] }>>(async () => ({ data: [] })),
);
vi.mock("@/utils/api", () => ({ client: { bibles: { list: listBibles } } }));
//`server-only` throws outside a React Server Components build
vi.mock("server-only", () => ({}));

describe("BiblesPage", () => {
  it("shows the request without ids, and finds its response by the one sent", async () => {
    const props = panelProps(await BiblesPage());
    const [sent] = listBibles.mock.calls[0];

    expect(props?.request?.options).toBeUndefined();
    expect(props?.sentRequest?.options).toBe(sent);
    expect(props?.sentRequest?.options).toEqual({
      ids: demoBibles.map(({ id }) => id),
    });
  });
});
