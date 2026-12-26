import { Chapter, ContentRenderingParams } from "@americanbible/api-bible-sdk";
import { getDemoBibles } from "@/utils/getDemoBible";
import { ResultCard } from "./ResultCard";
import { ScriptureContent } from "./ScriptureContent";

/**
 * The same verses from another Bible, shaped like a chapter. The SDK doesn't give the
 * API's `parallels` a type, because the API adds them only when the request asks for them.
 */
type Parallel = {
  bibleId: string;
  /** In the same format as the response's own `content` */
  content?: Chapter["content"];
  copyright?: string;
};

type ParallelContentProps = {
  /** The response's `data`: a chapter, verse, passage or section */
  data: object;
  /** The `contentType` the content was requested with */
  contentType?: ContentRenderingParams["contentType"];
};

/**
 * Whether `value` is a parallel this component can show. The SDK passes `parallels`
 * through unchecked, so anything without a Bible ID is skipped rather than crashing
 * the page.
 */
const isParallel = (value: unknown): value is Parallel =>
  typeof (value as Partial<Parallel> | null)?.bibleId === "string";

/**
 * Shows the parallels a request named in its `parallels` query parameter, one card for
 * each Bible, with that Bible's copyright. Shows nothing when there are none.
 */
export const ParallelContent = async ({
  data,
  contentType,
}: ParallelContentProps) => {
  const value = (data as { parallels?: unknown }).parallels;
  //Each parallel keeps its place in the response, for the caption
  const parallels = (Array.isArray(value) ? value : [])
    .map((parallel: unknown, index) => ({ parallel, index }))
    .filter((entry): entry is { parallel: Parallel; index: number } =>
      isParallel(entry.parallel),
    );
  if (!parallels.length) {
    return null;
  }

  //Name each card for the Bible it's from, when that is one of the demo Bibles
  const bibles = await getDemoBibles();
  const nameOf = (bibleId: string) =>
    bibles.find(({ id }) => id === bibleId)?.name ?? bibleId;

  return parallels.map(({ parallel, index }) => (
    <ResultCard
      key={`${parallel.bibleId}-${index}`}
      label={`Parallel from ${nameOf(parallel.bibleId)}`}
      caption={
        <>
          <code>{parallel.bibleId}</code>, rendered from{" "}
          <code>data.parallels[{index}].content</code>
        </>
      }
      footer={parallel.copyright}
    >
      <ScriptureContent content={parallel.content} contentType={contentType} />
    </ResultCard>
  ));
};
