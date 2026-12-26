//Next.js bundles React's server renderer without types. Only what the tests use.
declare module "next/dist/compiled/react-server-dom-webpack/server.node" {
  import type { ReactNode } from "react";
  export function renderToPipeableStream(
    model: ReactNode,
    webpackMap: object,
  ): { pipe<T extends NodeJS.WritableStream>(destination: T): T };
}
