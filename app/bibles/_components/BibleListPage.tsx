import { BibleListParams } from "@americanbible/api-bible-sdk";
import Link from "next/link";
import { ExplorerLayout } from "@/components/explorer/ExplorerLayout";
import { RequestPanel } from "@/components/explorer/RequestPanel";
import { PageHeader } from "@/components/PageHeader";
import { ResultCard } from "@/components/ResultCard";
import { ResultList } from "@/components/ResultList";
import { client } from "@/utils/api";
import { demoBibleIds, demoBiblesOnly } from "@/utils/demoBibles";

type BibleListPageProps = {
  /** Which Bibles to list: the demo's, or every Bible the API key can access */
  list: "demo" | "all";
};

/**
 * Componentized Bibles page. Provides the list of Bibles this application has access to:
 * the demo's Bibles in [demoBibles.ts](../../../utils/demoBibles.ts), or every Bible the API
 * key can access. Readers switch between the two lists with the links in the page's
 * header, unless `DEMO_BIBLES_ONLY` limits the app to the demo's Bibles.
 *
 * See our [Bibles Guide](https://docs.api.bible/guides/bibles) for more.
 */
export async function BibleListPage({ list }: BibleListPageProps) {
  //Fetch bibles from the `/bibles` endpoint. `ids` limits them to the demo's Bibles,
  //and without it the endpoint returns every Bible the API key can access.
  const options: BibleListParams = list === "demo" ? { ids: demoBibleIds } : {};
  const response = await client.bibles.list(options);
  const bibles = response.data;

  return (
    <>
      <PageHeader
        title="Available Bibles"
        details={[`${bibles.length} Bibles`]}
        breadcrumbs={[{ title: "Bibles" }]}
        actions={!demoBiblesOnly && <BibleListSwitch current={list} />}
      />

      <ExplorerLayout
        result={
          <ResultCard>
            <ResultList
              items={bibles.map((bible) => ({
                title: (
                  <>
                    <span className="font-semibold">{bible.name}</span> (
                    {bible.abbreviation})
                  </>
                ),
                href: `/bibles/${bible.id}`,
                info: bible.id,
              }))}
            />
          </ResultCard>
        }
        request={
          <RequestPanel
            title="List Bibles"
            request={{ sdkMethod: "bibles.list", path: "/bibles", options }}
            response={response}
          >
            <p>
              To fetch your list of available Bibles, send a <code>GET</code>{" "}
              request to the endpoint above. It returns every Bible you have
              access to through API.Bible: all Public Domain and Creative
              Commons versions, and any Bibles licensed through a{" "}
              <b>Pro Plan</b> subscription. For more information, check out our{" "}
              <a href="https://docs.api.bible/guides/bibles">Bibles Guide</a>.
            </p>
            {list === "demo" ? (
              <p>
                This demo also sends the <code>ids</code> parameter, to list
                only a short set of Bibles.
                {!demoBiblesOnly && (
                  <>
                    {" "}
                    Choose{" "}
                    <Link href="/bibles/all" prefetch={false}>
                      All Bibles
                    </Link>{" "}
                    to send the request without it.
                  </>
                )}
              </p>
            ) : (
              <p>
                This request has no <code>ids</code> parameter, so it lists
                every Bible the API key can access. Choose{" "}
                <Link href="/bibles" prefetch={false}>
                  Demo Bibles
                </Link>{" "}
                to list a short set of Bibles with <code>ids</code>.
              </p>
            )}
            <p>
              Tip: Which Bibles you can use depends on your plan. The{" "}
              <b>Starter Plan</b> provides Public Domain and Creative Commons
              versions, while the <b>Pro Plan</b> may include more licensed
              translations. See our{" "}
              <a href="https://api.bible/bibles">Bible Versions Table</a> for
              more information.
            </p>
          </RequestPanel>
        }
      />
    </>
  );
}

const bibleLists = [
  { list: "demo", title: "Demo Bibles", href: "/bibles" },
  { list: "all", title: "All Bibles", href: "/bibles/all" },
] as const;

/**
 * Links that switch between the demo's Bibles and every Bible the API key can access.
 * Each list is its own page, so these are links and work without JavaScript.
 */
const BibleListSwitch = ({ current }: { current: "demo" | "all" }) => {
  return (
    <nav
      aria-label="Bible list"
      className="flex gap-0.5 rounded-lg border border-slate-300 bg-white p-0.5"
    >
      {bibleLists.map(({ list, title, href }) => (
        <Link
          key={list}
          href={href}
          //Each page calls the API when it renders, so only load it when the link is clicked
          prefetch={false}
          aria-current={list === current ? "page" : undefined}
          className="inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-slate-700 hover:bg-slate-100 aria-[current]:bg-slate-900 aria-[current]:text-white"
        >
          {title}
        </Link>
      ))}
    </nav>
  );
};
