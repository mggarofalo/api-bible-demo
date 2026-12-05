"use client";

import { useEffect, useId, useRef, useState, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, XCircle } from "lucide-react";

interface MobileNavbarProps {
  children: ReactNode;
}

export const MobileNavbar = ({ children }: MobileNavbarProps) => {
  const [isOpened, setIsOpened] = useState(false);
  const pathname = usePathname();
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.style.overflowY = "auto";
    setIsOpened(false);
  }, [pathname]);

  const handleToggle = () => {
    document.body.style.overflowY = isOpened ? "auto" : "hidden";
    setIsOpened(!isOpened);
  };

  //Escape closes the open menu, and puts the focus back on the button. A control in the
  //menu that handles Escape itself (a drop-down list that closes) cancels the event, so
  //that Escape closes only the control.
  useEffect(() => {
    if (!isOpened) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        document.body.style.overflowY = "auto";
        setIsOpened(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpened]);

  return (
    <>
      {/* A button, so that the keyboard and a screen reader can use the menu */}
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpened ? "Close the menu" : "Open the menu"}
        aria-expanded={isOpened}
        //The menu is in the page only while it is open
        aria-controls={isOpened ? menuId : undefined}
        onClick={handleToggle}
        className="cursor-pointer"
      >
        {isOpened ? (
          <XCircle size={24} aria-hidden="true" />
        ) : (
          <Menu size={24} aria-hidden="true" />
        )}
      </button>
      {isOpened && (
        <div
          id={menuId}
          key={pathname}
          className="absolute z-50 w-full h-screen left-0 top-12 px-4 py-4 bg-white/95 flex flex-col gap-5 border-b-2 border-gray overflow-hidden"
        >
          {children}
        </div>
      )}
    </>
  );
};
