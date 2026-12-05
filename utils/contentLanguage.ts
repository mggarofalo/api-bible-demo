import type { Bible } from "@americanbible/api-bible-sdk";

/**
 * HTML `lang` and `dir` attributes for content written in a Bible's language.
 * Spread onto the element that wraps the content: `<p {...contentLanguage(bible)}>`.
 */
export type ContentLanguage = {
  lang?: string;
  dir: "ltr" | "rtl" | "auto";
};

/**
 * Returns the `lang` and `dir` attributes for content from the given Bible, such as
 * scripture text, the Bible's name, and book names or references.
 *
 * API.Bible identifies languages with ISO 639-3 codes (`eng`, `heb`, `arb`), while HTML
 * `lang` takes a BCP 47 tag, which should use the shortest form (`en`, `he`, `ar`).
 * `Intl.getCanonicalLocales` performs that mapping. A script subtag (`sr-Latn`) is only
 * added when the Bible's script differs from the language's usual script.
 *
 * The UI around this content is English, so the root `<html lang="en">` is unchanged.
 */
export function contentLanguage({
  language,
}: {
  language?: Pick<Bible["language"], "id" | "scriptCode" | "scriptDirection">;
}): ContentLanguage {
  //A Bible without language data: let the browser find the direction, and set no language
  if (!language) {
    return { dir: "auto" };
  }
  return {
    lang: languageTag(language.id, language.scriptCode),
    dir: textDirection(language.scriptDirection),
  };
}

function languageTag(iso6393: string, scriptCode?: string | null) {
  let tag: string;
  try {
    [tag] = Intl.getCanonicalLocales(iso6393);
  } catch {
    //An invalid tag is worse than none: leave `lang` unset so the content inherits
    return undefined;
  }
  return scriptCode ? withScript(tag, scriptCode) : tag;
}

//Adds the script subtag when the script is not the usual one of the language. A script
//code that is not valid (for example "Latin") gives the tag without a script.
function withScript(tag: string, scriptCode: string) {
  try {
    const usualScript = new Intl.Locale(tag).maximize().script;
    const locale = new Intl.Locale(tag, { script: scriptCode });
    return locale.script === usualScript ? tag : locale.toString();
  } catch {
    return tag;
  }
}

function textDirection(scriptDirection?: string | null): ContentLanguage["dir"] {
  switch (scriptDirection?.toLowerCase()) {
    case "rtl":
      return "rtl";
    case "ltr":
      return "ltr";
    default:
      //Unknown direction: let the browser infer it from the first strong character
      return "auto";
  }
}
