import { UI_LOCALE } from "@/utils/format";
import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/NavBar";
import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";
import { INITIAL_SETTINGS_SCRIPT } from "@/components/NavControls";
import { FumsPanel } from "@/components/FumsPanel";
import { FUMS_SCRIPT_URL, FUMS_SHIM_SCRIPT } from "@/utils/fums";
import Script from "next/script";

/**
 * UI font. `subsets` only controls which files are preloaded: next/font still serves
 * Ubuntu's Latin Extended, Cyrillic and Greek files, which browsers download only when a
 * page uses those characters (via `unicode-range`).
 *
 * Ubuntu has no Hebrew, Arabic, CJK, Indic or other scripts, so `fontFamily` below ends
 * the stack with the generic `sans-serif` family. The browser then falls back to its
 * default sans-serif font for each script, chosen using the `lang` attribute on Bible
 * content (see `contentLanguage`). Without it, those characters use the browser's
 * default font, often a serif.
 *
 * The `fallback` option would also do this, but it replaces next/font's metric-matched
 * "Ubuntu Fallback" font, which prevents layout shift while Ubuntu loads.
 */
const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});
const fontFamily = `${ubuntu.style.fontFamily}, sans-serif`;

export const metadata: Metadata = {
  title: {
    default: "API.Bible Demo",
    //Pages set their own title, e.g. "Books · KJV | API.Bible Demo"
    template: "%s | API.Bible Demo",
  },
  description: "API.Bible NextJS Demo Application",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

/**
 * Global layout for the application. Renders a skip link, the Navbar and the page's main landmark
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={UI_LOCALE}
      className="min-h-full antialiased w-[100vw]"
      style={{ fontFamily }}
      suppressHydrationWarning
    >
      <head>
        {/* Sets the theme and the help setting before the page shows */}
        <script dangerouslySetInnerHTML={{ __html: INITIAL_SETTINGS_SCRIPT }} />
        {/* FUMS: makes the `fums` function before the FUMS script loads (see utils/fums.ts) */}
        <script dangerouslySetInnerHTML={{ __html: FUMS_SHIM_SCRIPT }} />
      </head>
      <body className="w-full h-full flex flex-col items-center">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:border-[1px] focus:border-black"
        >
          Skip to main content
        </a>
        {/* The page has a fixed width at each screen size, so it does not change with its content */}
        <div className="w-full max-w-full md:w-[768px] xl:w-[960px] flex flex-col border-line border-l-[1px] border-r-[1px] pb-[20vh]">
          <Suspense fallback={<PageLoader />}>
            <Navbar />
            <main id="main-content" tabIndex={-1} className="flex flex-col">
              {children}
            </main>
          </Suspense>
        </div>
        {/* FUMS: the script that sends each report, and the panel that shows the reports */}
        <Script src={FUMS_SCRIPT_URL} strategy="afterInteractive" />
        <FumsPanel />
      </body>
    </html>
  );
}
