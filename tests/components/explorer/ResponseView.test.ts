import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResponseView } from "@/components/explorer/ResponseView";
import { RecordedResponse } from "@/utils/recordedResponses";

const render = (props: Parameters<typeof ResponseView>[0]) =>
  renderToStaticMarkup(createElement(ResponseView, props));

/** The text a reader sees, without tags and with quotes decoded */
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'");

const recorded = (
  body: string,
  status = 200,
  headers: [string, string][] = [],
): RecordedResponse => ({ status, statusText: "", headers, body });

describe("ResponseView", () => {
  it("shows what the SDK returned when nothing was recorded", () => {
    const html = render({ response: { data: { id: "JHN.3" } } });
    expect(text(html)).toContain('"id": "JHN.3"');
    expect(text(html)).toContain("never more than 30 days old");
    expect(html).not.toContain("<details");
  });

  it("shows a JSON body formatted, and exactly as sent behind a toggle", () => {
    const body = '{"data":{"id":"JHN.3","big":12345678901234567890}}';
    const html = render({ recorded: recorded(body) });
    expect(html).toContain("<pre");
    //The body as sent, in one block of plain text, before the formatted view
    expect(html).toContain(`>${body.replaceAll('"', "&quot;")}</pre>`);
    expect(text(html)).toContain("Show the whole response as sent");
    expect(text(html)).toContain('"id": "JHN.3"');
  });

  it("shows a body that isn't JSON as text, once", () => {
    const html = render({
      recorded: recorded("<html>Bad gateway</html>", 502),
    });
    expect(html.split("&lt;html&gt;Bad gateway&lt;/html&gt;")).toHaveLength(2);
    expect(html).not.toContain("<details");
    expect(text(html)).toContain("502 Bad Gateway");
  });

  it("marks only a successful status as a success", () => {
    const badge = (status: number) =>
      render({ recorded: recorded("{}", status) }).match(
        /<span class="[^"]*(bg-\w+-\d+)[^"]*">\d+/,
      )?.[1];
    expect(badge(200)).toBe("bg-green-400");
    expect(badge(304)).toBe("bg-amber-300");
    expect(badge(404)).toBe("bg-amber-300");
  });

  it("shows an error's status and body", () => {
    const body = '{"statusCode":404,"message":"Sections not found for bookId"}';
    const html = render({ recorded: recorded(body, 404) });
    expect(text(html)).toContain("404 Not Found");
    expect(text(html)).toContain('"message": "Sections not found for bookId"');
  });

  it("says when the API sent the response, and shows its headers", () => {
    const html = render({
      recorded: recorded("{}", 200, [
        ["content-type", "application/json"],
        ["date", "Fri, 25 Dec 2026 18:26:47 GMT"],
      ]),
    });
    expect(html).toContain(
      '<time dateTime="2026-12-25T18:26:47.000Z">Dec 25, 2026, 6:26:47 PM UTC</time>',
    );
    expect(text(html)).toContain("never more than 30 days old");
    expect(html).toMatch(
      /<th[^>]*>content-type<\/th><td[^>]*>application\/json/,
    );
  });
});
