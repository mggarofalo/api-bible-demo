import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

//Unit tests live in `tests/`, at the same path as the file they test:
//`utils/apiRequest.ts` is tested by `tests/utils/apiRequest.test.ts`.
//They run in Node and make no calls to the API.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    environment: "node",
    //`utils/api.ts` makes its client on import and needs a key. It is not a real one.
    env: { API_BIBLE_API_KEY: "test-api-key" },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["tests/**/*.test.ts"],
          exclude: ["tests/**/*.server.test.ts"],
        },
      },
      //Tests named `*.server.test.ts` load React's server build, which Next.js renders
      //server components with, so they can render a component as Next.js does
      {
        extends: true,
        ssr: { resolve: { conditions: ["react-server"] } },
        test: { name: "server", include: ["tests/**/*.server.test.ts"] },
      },
    ],
  },
});
