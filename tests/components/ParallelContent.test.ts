import { isValidElement, ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ParallelContent } from "@/components/ParallelContent";
import { ResultCard } from "@/components/ResultCard";
import { ScriptureContent } from "@/components/ScriptureContent";

vi.mock("@/utils/getDemoBible", () => ({
  getDemoBibles: async () => [{ id: "b1", name: "Demo Bible One" }],
}));

type CardElement = ReactElement<{
  label: string;
  caption: ReactElement;
  footer?: string;
  children: ReactElement<{ content: unknown; contentType?: string }>;
}>;

const cards = async (data: object, contentType?: "html" | "text") =>
  ((await ParallelContent({ data, contentType })) ?? []) as CardElement[];

describe("ParallelContent", () => {
  it("shows nothing when the response has no parallels", async () => {
    expect(await cards({ id: "JHN.3.16", content: "" })).toEqual([]);
  });

  it("shows each parallel in a card of its own, with its copyright", async () => {
    const shown = await cards(
      {
        parallels: [
          { bibleId: "b1", content: "For God", copyright: "Public Domain" },
          { bibleId: "b2", content: "Denn also" },
        ],
      },
      "text",
    );

    expect(shown).toHaveLength(2);
    expect(shown.every((card) => isValidElement(card))).toBe(true);
    expect(shown.map((card) => card.type)).toEqual([ResultCard, ResultCard]);
    //A demo Bible is named; any other Bible goes by its ID
    expect(shown.map((card) => card.props.label)).toEqual([
      "Parallel from Demo Bible One",
      "Parallel from b2",
    ]);
    expect(shown.map((card) => card.props.footer)).toEqual([
      "Public Domain",
      undefined,
    ]);

    const content = shown[1].props.children;
    expect(content.type).toBe(ScriptureContent);
    expect(content.props).toEqual({
      content: "Denn also",
      contentType: "text",
    });
  });

  it.each([
    ["an object", { b1: { bibleId: "b1" } }],
    ["a string", "b1"],
    ["null", null],
  ])("shows nothing when parallels is %s", async (_name, parallels) => {
    expect(await cards({ parallels })).toEqual([]);
  });

  it("skips entries without a Bible ID, and keeps the others' places", async () => {
    const shown = await cards({
      parallels: [null, { content: "x" }, { bibleId: "b2", content: "y" }],
    });
    expect(shown.map((card) => card.props.label)).toEqual([
      "Parallel from b2",
    ]);
    expect(renderToStaticMarkup(shown[0].props.caption)).toContain(
      "data.parallels[2].content",
    );
  });
});
