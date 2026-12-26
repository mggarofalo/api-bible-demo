const demoBiblesOnlySetting = process.env.DEMO_BIBLES_ONLY || "false";
if (demoBiblesOnlySetting !== "true" && demoBiblesOnlySetting !== "false") {
  throw new Error(
    `DEMO_BIBLES_ONLY must be "true" or "false", but it is "${demoBiblesOnlySetting}"`,
  );
}

/**
 * Whether this app is limited to the demo's Bibles, which the live demo sets with the
 * `DEMO_BIBLES_ONLY` environment variable. Otherwise the Bibles page lets readers
 * switch between the demo's Bibles and every Bible the API key can access, and any of
 * those Bibles can be opened.
 */
export const demoBiblesOnly = demoBiblesOnlySetting === "true";

/**
 * List of Bibles this demo app shows by default, which
 * has been minimized to reduce the number of API calls made by this app.
 *
 * `hasSections` marks the Bibles that include section headings in every book.
 */
const demoBibles: { id: string; hasSections: boolean }[] = [
  { id: "de4e12af7f28f599-01", hasSections: false },
  { id: "179568874c45066f-01", hasSections: false },
  { id: "9879dbb7cfe39e4d-01", hasSections: false },
  { id: "685d1470fe4d5c3b-01", hasSections: false },
  { id: "bba9f40183526463-01", hasSections: true },
  { id: "55212e3cf5d04d49-01", hasSections: false },
  { id: "01b29f4b342acc35-01", hasSections: false },
  { id: "f72b840c855f362c-04", hasSections: false },
  { id: "65eec8e0b60e656b-01", hasSections: false },
  { id: "c315fa9f71d4af3a-01", hasSections: false },
  { id: "40072c4a5aba4022-01", hasSections: false },
];

/**
 * The demo Bibles' IDs, which the Bibles page sends as the `ids` option of the
 * `/bibles` endpoint
 */
export const demoBibleIds = demoBibles.map(({ id }) => id);

/**
 * The Bibles page a Bible is chosen from: the demo's list, or the list of every Bible
 * for a Bible that isn't one of the demo's
 */
export const bibleListPath = (bibleId: string) =>
  demoBibleIds.includes(bibleId) ? "/bibles" : "/bibles/all";

/**
 * Whether to link to the given Bible's sections. Only the demo Bibles are known not to
 * have them, so any other Bible is linked, and its sections pages say when it has none.
 */
export const mayHaveSections = (bibleId: string) =>
  demoBibles.find(({ id }) => id === bibleId)?.hasSections ?? true;
