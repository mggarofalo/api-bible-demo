import { notFound } from "next/navigation";
import { demoBiblesOnly } from "@/utils/demoBibles";
import { BibleListPage } from "../_components/BibleListPage";

export const dynamic = "force-static";

/**
 * All Bibles page of the application. Lists every Bible the API key can access.
 *
 * No Bible's ID is `all`, and Next.js matches this page before `[bibleId]`.
 */
export default function AllBiblesPage() {
  //This page doesn't exist when the app is limited to the demo's Bibles
  if (demoBiblesOnly) {
    notFound();
  }

  return <BibleListPage list="all" />;
}
