import { ArrowLeftCircle, ArrowRightCircle } from "lucide-react";
import { LinkButton } from "./LinkButton";

type PrevNextLinksProps = {
  previousHref?: string;
  nextHref?: string;
};

/**
 * "Previous" and "Next" folder tabs at the end of a sticky section header. Small screens
 * show an arrow, with the same name for a screen reader. Larger screens show the text.
 *
 * These links are part of the English UI, so they stay left-to-right even when the
 * Bible's content is right-to-left: "Previous" means earlier in the Bible's order.
 */
export const PrevNextLinks = ({ previousHref, nextHref }: PrevNextLinksProps) => (
  <>
    {!!previousHref && (
      <>
        <LinkButton tab className="sm:hidden" href={previousHref} title="">
          <ArrowLeftCircle size={16} aria-hidden="true" />
          {/* The name of the link for a screen reader, the same as the text link */}
          <span className="sr-only">Previous</span>
        </LinkButton>
        <LinkButton
          tab
          className="hidden sm:flex"
          href={previousHref}
          title="Previous"
        />
      </>
    )}
    {!!nextHref && (
      <>
        <LinkButton tab className="sm:hidden" href={nextHref} title="">
          <ArrowRightCircle size={16} aria-hidden="true" />
          {/* The name of the link for a screen reader, the same as the text link */}
          <span className="sr-only">Next</span>
        </LinkButton>
        <LinkButton tab className="hidden sm:flex" href={nextHref} title="Next" />
      </>
    )}
  </>
);
