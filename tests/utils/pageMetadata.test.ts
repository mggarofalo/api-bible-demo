import { beforeEach, describe, expect, it, vi } from "vitest";

const getDemoBible = vi.fn();
vi.mock("@/utils/getDemoBible", () => ({ getDemoBible: (id: string) => getDemoBible(id) }));

import { bibleMetadata } from "@/utils/pageMetadata";

describe("bibleMetadata", () => {
  beforeEach(() => {
    getDemoBible.mockReset();
    getDemoBible.mockResolvedValue({ id: "kjv", name: "King James Version", abbreviation: "KJV" });
  });

  it("titles a page with its label and the abbreviation of its Bible", async () => {
    expect(await bibleMetadata("kjv", "Chapter GEN.1")).toEqual({ title: "Chapter GEN.1 · KJV" });
    expect(getDemoBible).toHaveBeenCalledWith("kjv");
  });

  it("titles the page of a Bible with the Bible's name", async () => {
    expect(await bibleMetadata("kjv")).toEqual({ title: "King James Version" });
  });

  it.each([null, ""])("uses the Bible's name when its abbreviation is %j", async (abbreviation) => {
    getDemoBible.mockResolvedValue({ id: "x", name: "Example Bible", abbreviation });
    expect(await bibleMetadata("x", "Books")).toEqual({ title: "Books · Example Bible" });
  });
});
