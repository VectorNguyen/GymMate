import { defineConfig } from "vitest/config";

// Test chạy trên bộ giả lập Firebase: npm run test:emulator
export default defineConfig({
  test: {
    include: ["tests/emulator/**/*.test.ts"],
    env: { VITE_EMULATOR: "1" },
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
