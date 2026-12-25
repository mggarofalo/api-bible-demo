/**
 * Numbers and counts in the demo's own text, which is English. These use the `Intl`
 * APIs built into Node and every modern browser, so they need no library.
 */
const locale = "en";

const numberFormat = new Intl.NumberFormat(locale);
const pluralRules = new Intl.PluralRules(locale);

/** The word for each plural category, such as `{ one: "verse", other: "verses" }` */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

/** `1234` → `"1,234"` */
export const formatNumber = (value: number) => numberFormat.format(value);

/** `(1, 10)` → `"1–10"`, and `(11, 11)` → `"11"` */
export const formatNumberRange = (start: number, end: number) =>
  start === end ? formatNumber(start) : numberFormat.formatRange(start, end);

/** A count with the word that matches it: `"1 verse"`, `"1,234 verses"` */
export const formatCount = (count: number, forms: PluralForms) =>
  `${formatNumber(count)} ${forms[pluralRules.select(count)] ?? forms.other}`;
