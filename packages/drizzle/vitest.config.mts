import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["./test/globalSetup.ts"],
    setupFiles: ["./test/localSetup.ts"],
    include: ["./src/**/*.test.ts", "./test/**/*.test.ts"],
    exclude: ["./test/hardhat"],
  },
});
