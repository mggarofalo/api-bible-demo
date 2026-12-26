import { BibleListPage } from "./_components/BibleListPage";

export const dynamic = "force-static";

/**
 * Bibles page of the application. Lists the demo's Bibles.
 */
export default function BiblesPage() {
  return <BibleListPage list="demo" />;
}
