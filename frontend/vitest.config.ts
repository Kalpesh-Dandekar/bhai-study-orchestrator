import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: {
    "server-only": path.resolve(__dirname, "../tests/server-only-shim.ts"),
    "@": path.resolve(__dirname, "./"),
    "@frontend": path.resolve(__dirname, "./"),
    "@backend": path.resolve(__dirname, "../backend"),
    "@ai-services": path.resolve(__dirname, "../ai-services"),
  } },
  test: { environment: "node", include: ["../tests/**/*.test.ts"], fileParallelism: false },
});
