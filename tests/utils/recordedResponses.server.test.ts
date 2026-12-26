import { PassThrough } from "node:stream";
import { createElement } from "react";
import { renderToPipeableStream } from "next/dist/compiled/react-server-dom-webpack/server.node";
import { describe, expect, it } from "vitest";
import { findResponse, recordResponse } from "@/utils/recordedResponses";

const url = "https://rest.api.bible/v1/bibles";

describe("the recorded responses", () => {
  it("are kept for one render", async () => {
    //Two renders at once, each recording a different body for the same URL, then
    //waiting so the other can record before it looks up its own
    const found: (string | undefined)[] = [];
    async function Page({ body }: { body: string }) {
      await recordResponse(url, new Response(body), 1024);
      await new Promise((resolve) => setTimeout(resolve, 10));
      found.push(findResponse(url)?.body);
      return null;
    }
    const render = (body: string) =>
      new Promise((resolve) => {
        const out = new PassThrough().on("data", () => {}).on("end", resolve);
        renderToPipeableStream(createElement(Page, { body }), {}).pipe(out);
      });

    await Promise.all([render("first"), render("second")]);
    expect(found.sort()).toEqual(["first", "second"]);
    expect(findResponse(url)).toBeUndefined();
  });
});
