import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "tests.js",
  reporter: "list",
  use: { screenshot: "only-on-failure" },
});
