import { describe, expect, it } from "vitest";
import {
  formatCount,
  formatNumber,
  formatNumberRange,
  pluralForm,
  UI_LOCALE,
} from "@/utils/format";

const VERSE = { one: "verse", other: "verses" };

describe("format", () => {
  it("formats the UI's text in English", () => {
    expect(UI_LOCALE).toBe("en");
  });

  it("groups the digits of a number", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });

  it("formats a range with an en dash", () => {
    expect(formatNumberRange(1, 10)).toBe("1–10");
    expect(formatNumberRange(1001, 1010)).toBe("1,001–1,010");
  });

  it("formats a range of one number as that number, not as an approximation", () => {
    expect(formatNumberRange(11, 11)).toBe("11");
  });

  it.each([
    [0, "verses"],
    [1, "verse"],
    [2, "verses"],
  ])("selects the plural form for %i", (count, form) => {
    expect(pluralForm(count, VERSE)).toBe(form);
  });

  it("uses the 'other' form when a category has no form", () => {
    expect(pluralForm(1, { other: "sheep" })).toBe("sheep");
  });

  it("formats a count with its word", () => {
    expect(formatCount(1, VERSE)).toBe("1 verse");
    expect(formatCount(1234, VERSE)).toBe("1,234 verses");
  });
});
