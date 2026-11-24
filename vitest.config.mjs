import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.js"],
    env: { MONGODB_URI: "mongodb://127.0.0.1:1/unit-tests-never-connect", TOKEN_SECRET: "test-secret" },
  },
  esbuild: { jsx: "automatic" },
});
