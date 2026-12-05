import Link from "next/link";
import { ReactNode } from "react";

export type ListItemProps = {
  title: ReactNode;
  href: string;
  info?: string;
};

/**
 * Simple list item component for rendering an item returned from the API that navigates on click
 */
export const ListItem = ({ title, href, info }: ListItemProps) => {
  return (
    <Link
      href={href}
      prefetch={false}
      className="min-w-[100px] p-4 flex justify-between items-center gap-2 hover:bg-accent-soft focus-visible:bg-accent-soft border-line group border-b-[1px]"
    >
      <div className="w-full flex flex-col items-center sm:items-start text-center sm:text-start">
        {title}
        {/* Every row is a link, so a "Click to open" hint would only repeat on each row for a screen reader */}
        {!!info && (
          //zinc-500 on the light blue of hover and focus is 4.44:1, under the 4.5:1 of WCAG AA. zinc-600 is 7:1.
          <p className="text-sm text-zinc-500 group-hover:text-zinc-600 group-focus-visible:text-zinc-600">
            {info}
          </p>
        )}
      </div>
    </Link>
  );
};
