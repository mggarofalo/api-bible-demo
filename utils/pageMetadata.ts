import type { Metadata } from "next";
import { getDemoBible } from "./getDemoBible";

/**
 * Metadata for a page within a Bible, titled "{label} · {Bible abbreviation}", or the
 * Bible's name when there is no label or no abbreviation. The root layout appends "| API.Bible Demo".
 *
 * Titles use route IDs (such as `GEN.1`) rather than fetched names, and the Bible comes
 * from the cached demo Bible list, so building a title makes no extra API call.
 */
export async function bibleMetadata(
  bibleId: string,
  label?: string,
): Promise<Metadata> {
  const bible = await getDemoBible(bibleId);
  //The SDK allows a Bible with no abbreviation. Its name stands in for it.
  return {
    title: label ? `${label} · ${bible.abbreviation || bible.name}` : bible.name,
  };
}
