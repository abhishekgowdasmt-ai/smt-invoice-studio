import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const githubPages =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.GITHUB_PAGES === "true";

export default defineConfig({
  plugins: [react()],
  base: githubPages ? "/smt-invoice-studio/" : "/",
  server: {
    port: 5173,
    host: true,
  },
});
