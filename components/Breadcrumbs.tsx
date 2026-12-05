import { ChevronRight } from "lucide-react";
import Link from "next/link";

export type BreadcrumbItem = { title: string; href?: string };

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
};

/**
 * Simple component for rendering breadcrumbs, allowing users to backtrack as they navigate the site.
 *
 * A navigation landmark with an ordered list. The last item is the current page. Its name,
 * "Location", is the same as that of the breadcrumbs on the pages of a Bible (see BibleBreadcrumbs).
 */
export const Breadcrumbs = ({ items }: BreadcrumbsProps) => {
  //No empty landmark
  if (!items.length) {
    return null;
  }

  return (
    <nav aria-label="Location">
      <ol className="flex items-center flex-wrap gap-1">
        {items.map(({ title, href }, i) => {
          const current = i === items.length - 1 ? "page" : undefined;
          return (
            <li key={title + i} className="flex items-center gap-1">
              {!!href ? (
                <Link
                  href={href}
                  prefetch={false}
                  aria-current={current}
                  className="text-sm hover:underline"
                >
                  {title}
                </Link>
              ) : (
                <span className="text-sm" aria-current={current}>
                  {title}
                </span>
              )}
              {/* Decorative: lucide icons are hidden from screen readers */}
              {(i !== items.length - 1 || items.length === 1) && (
                <ChevronRight size={12} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
