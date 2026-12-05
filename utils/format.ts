/**
 * Formatting for the UI's own text, which is English. Bible content carries its own
 * language instead, see `contentLanguage`.
 *
 * These wrap the built-in `Intl` APIs, which use CLDR data shipped with Node and every
 * modern browser. An i18n library (such as next-intl) earns its place once the UI is
 * translated; until then it would add a dependency for a single locale.
 */
export const UI_LOCALE = "en";

const numberFormat = new Intl.NumberFormat(UI_LOCALE);
const pluralRules = new Intl.PluralRules(UI_LOCALE);

/** The forms of a word for each plural category the UI locale uses, e.g. `{ one: "verse", other: "verses" }` */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

/** `1234` → `"1,234"` */
export const formatNumber = (value: number) => numberFormat.format(value);

/** `(1, 10)` → `"1–10"`; `(11, 11)` → `"11"` */
export const formatNumberRange = (start: number, end: number) =>
  start === end
    ? numberFormat.format(start)
    : numberFormat.formatRange(start, end);

/** The form of a word that matches a count: `(1, forms)` → `"verse"`, `(2, forms)` → `"verses"` */
export const pluralForm = (count: number, forms: PluralForms) =>
  forms[pluralRules.select(count)] ?? forms.other;

/** A formatted count with its word: `"1 verse"`, `"1,234 verses"` */
export const formatCount = (count: number, forms: PluralForms) =>
  `${formatNumber(count)} ${pluralForm(count, forms)}`;
