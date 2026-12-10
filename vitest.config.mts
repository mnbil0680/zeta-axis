import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "next/image": fromRoot("./tests/mocks/next-image.tsx"),
      "server-only": fromRoot("./tests/mocks/server-only.ts"),
    },
  },
  test: {
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: [
            "tests/unit/lib/**/*.test.ts",
            "tests/unit/app/**/*.test.ts",
          ],
        },
      },
      {
        test: {
          name: "dom",
          environment: "jsdom",
          setupFiles: ["./tests/setup.tsx"],
          include: ["tests/unit/components/**/*.test.tsx"],
        },
      },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      include: [
        "lib/**/*.ts",
        "app/**/actions.ts",
        "app/sitemap.ts",
        "app/robots.ts",
        "components/**/*.tsx",
        "components/**/*.ts",
      ],
      exclude: [
        "components/**/*.d.ts",
        "components/layout/navbar/nav-config.ts",
      ],
      thresholds: {
        statements: 90,
        branches: 82,
        functions: 90,
        lines: 90,
      },
    },
  },
});
