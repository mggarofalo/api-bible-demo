import { Bible } from "@americanbible/api-bible-sdk";
import { notFound } from "next/navigation";
import { client } from "./api";
import { demoBibles } from "./demoBibles";

let demoBiblesRequest: Promise<Bible[]> | null = null;

/**
 * Returns the demo Bibles' details, such as their names and abbreviations.
 *
 * Every page needs these details, but they rarely change. Rather than calling the
 * `/bibles/{bibleId}` endpoint on every page render, all demo Bibles are fetched once
 * with a single call to the `/bibles` endpoint and kept in memory for the life of the
 * server. A failed request isn't kept, so the next render tries again.
 */
export function getDemoBibles(): Promise<Bible[]> {
  //Fetch all demo bibles from the `/bibles` endpoint, once per server
  demoBiblesRequest ??= client.bibles
    .list({ ids: demoBibles.map(({ id }) => id) })
    .then(({ data }) => data)
    .catch((error) => {
      demoBiblesRequest = null;
      throw error;
    });
  return demoBiblesRequest;
}

/**
 * Returns a demo Bible's details, for page headers. Shows the 404 page for a Bible
 * that isn't one of the demo Bibles.
 */
export async function getDemoBible(bibleId: string): Promise<Bible> {
  const bible = (await getDemoBibles()).find(({ id }) => id === bibleId);
  if (!bible) {
    notFound();
  }

  return bible;
}
