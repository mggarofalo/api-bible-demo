import { formatCount } from "@/utils/format";
import { getBibles } from "@/utils/getDemoBible";
import { ContentLanguage, contentLanguage } from "@/utils/contentLanguage";
import { Chapter, Section, Verse } from "@americanbible/api-bible-sdk";
import { PrevNextLinks } from "../PrevNextLinks";

type Content = Verse["content"];

type VerseContentProps = {
  linkBase?: string;
  /** Query string for the "Previous" and "Next" links, so they keep the query parameters of the page */
  query?: string;
  verseContent: Verse | Chapter | Section;
  title?: string;
  /** Language of the Bible of the page, for the content (see `contentLanguage`) */
  language?: ContentLanguage;
};

/**
 * Shows one block of content in the format that the API gave:
 *   - `html`: shown as formatted text
 *   - `text`: shown as plain text
 *   - `json`: shown as the JSON structure
 */
const ContentBlock = ({
  content,
  language,
}: {
  content: Content;
  /** Language of the Bible that the content comes from */
  language?: ContentLanguage;
}) => {
  //HTML content starts with a tag. Plain text does not.
  if (typeof content === "string" && /^\s*</.test(content)) {
    return (
      <div
        className="scripture-styles p-4"
        {...language}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return (
    <pre
      className="p-4 whitespace-pre-wrap break-words"
      //JSON is not text in the language of the Bible
      {...(typeof content === "string" ? language : {})}
    >
      {typeof content === "string" ? content : JSON.stringify(content, null, 2)}
    </pre>
  );
};

/**
 * Renders verse content returned from the API. Leverages the [scripture-styles](https://npmjs.org/package/scripture-styles) `npm`
 * package for styling. The `content-type` query parameter of the request controls the
 * format of the content.
 *
 * When the request has the `parallels` query parameter, the response also has the same
 * content from other Bibles, in `parallels`. Each of those shows below the content of
 * the current Bible, with the name of its Bible.
 */
export const VerseContentSection = async ({
  linkBase,
  query = "",
  title = "Verses",
  verseContent,
  language,
}: VerseContentProps) => {
  const { previous, next, content, verseCount } = verseContent;
  //The SDK does not give a type to `parallels`, because the API adds it only on request
  const parallels =
    (verseContent as { parallels?: { bibleId: string; content?: Content }[] })
      .parallels ?? [];
  //The names and languages of the Bibles, to give a title to each block. The list of Bibles is in memory.
  const bibles = parallels.length ? await getBibles() : [];
  const findBible = (bibleId: string) => bibles.find(({ id }) => id === bibleId);
  const bibleName = (bibleId: string) => {
    const bible = findBible(bibleId);
    return bible ? `${bible.name} (${bible.abbreviation})` : bibleId;
  };
  //The language of a parallel's Bible (not known for a Bible that is not in the list).
  //The page gives the language of its own Bible.
  const parallelLanguage = (bibleId: string) =>
    contentLanguage(findBible(bibleId) ?? {});

  return (
    <>
      <div className="w-full h-12" />
      <div className="flex items-end gap-3 border-line border-b-[1px] px-3 sm:px-8 sticky top-[-1px] bg-white">
        <h2 className="folder-tab text-xl font-bold px-4 py-2">{title}</h2>
        {/* A passage can come without a count */}
        {verseCount !== undefined && (
          <p className="folder-tab text-lg px-4 py-2">
            {formatCount(verseCount, { one: "Verse", other: "Verses" })}
          </p>
        )}
        {!!linkBase && (
          <>
            <div className="grow" />
            <PrevNextLinks
              previousHref={
                previous?.id ? `${linkBase}/${previous.id}${query}` : undefined
              }
              nextHref={next?.id ? `${linkBase}/${next.id}${query}` : undefined}
            />
          </>
        )}
      </div>
      <div className="w-full border-b-[1px]">
        {!!parallels.length && (
          <h3
            className="px-4 pt-4 text-sm font-bold"
          >
            {/* Inline, so that a right-to-left name does not align right; the content below does */}
            <span {...language}>{bibleName(verseContent.bibleId)}</span>
          </h3>
        )}
        <ContentBlock content={content} language={language} />
        {parallels.map((parallel) => (
          <div key={parallel.bibleId} className="border-line border-t-[1px]">
            <h3
              className="px-4 pt-4 text-sm font-bold"
            >
              <span {...parallelLanguage(parallel.bibleId)}>
                {bibleName(parallel.bibleId)}
              </span>
            </h3>
            <ContentBlock
              content={parallel.content}
              language={parallelLanguage(parallel.bibleId)}
            />
          </div>
        ))}
      </div>
    </>
  );
};
