import { describe, expect, it } from "vitest";
import { contentLanguage } from "@/utils/contentLanguage";

const of = (id: string, scriptCode?: string | null, scriptDirection?: string | null) =>
  contentLanguage({ language: { id, scriptCode, scriptDirection } });

describe("contentLanguage", () => {
  it.each([
    ["eng", "Latn", "LTR", "en", "ltr"],
    ["spa", "Latn", "LTR", "es", "ltr"],
    ["heb", "Hebr", "RTL", "he", "rtl"],
    ["arb", "Arab", "RTL", "ar", "rtl"],
    ["cmn", "Hans", "LTR", "zh", "ltr"],
    ["cak", "Latn", "LTR", "cak", "ltr"],
  ])("maps %s in %s to the shortest tag", (id, script, direction, lang, dir) => {
    expect(of(id, script, direction)).toEqual({ lang, dir });
  });

  it.each([
    ["srp", "Latn", "sr-Latn"],
    ["cmn", "Hant", "zh-Hant"],
    ["aze", "Arab", "az-Arab"],
  ])("adds the script of %s only when it is not the usual one (%s)", (id, script, lang) => {
    expect(of(id, script, "LTR").lang).toBe(lang);
  });

  it("keeps the language when the script code is not valid", () => {
    expect(of("srp", "Latin", "LTR")).toEqual({ lang: "sr", dir: "ltr" });
  });

  it("uses the language alone when the script is not known", () => {
    expect(of("eng", null, "LTR")).toEqual({ lang: "en", dir: "ltr" });
  });

  it("reads the direction without regard to case", () => {
    expect(of("heb", "Hebr", "rtl").dir).toBe("rtl");
  });

  it("lets the browser find the direction when the API does not give it", () => {
    expect(of("eng", "Latn", null).dir).toBe("auto");
  });

  it("marks the language as not known, and lets the browser find the direction, for a Bible with no language data", () => {
    expect(contentLanguage({})).toEqual({ lang: "", dir: "auto" });
  });

  it("marks the language as not known for a code that is not a valid language tag", () => {
    expect(of("not a code", "Latn", "LTR")).toEqual({ lang: "", dir: "ltr" });
  });
});
