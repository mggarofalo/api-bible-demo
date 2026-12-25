import { API_CACHE_SECONDS, API_MAX_AGE_SECONDS } from "@/utils/api";
import { JsonView } from "./JsonView";

type ResponseViewProps = {
  /** What the SDK returned for the request */
  response?: unknown;
};

/**
 * The response to a page's request
 */
export const ResponseView = ({ response }: ResponseViewProps) => {
  return (
    <>
      <p className="px-5 pt-4 text-xs text-slate-400">
        {`Responses are cached and refreshed about every ${API_CACHE_SECONDS / 3600} hours, so this one may not be fresh from the API. On a page that hasn't been viewed lately it can be older, but never more than ${API_MAX_AGE_SECONDS / 86400} days old.`}
      </p>
      <JsonView value={response} />
    </>
  );
};
