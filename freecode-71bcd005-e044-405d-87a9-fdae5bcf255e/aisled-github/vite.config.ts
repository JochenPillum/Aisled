import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths so the built site works from any folder (domain root
  // or a subfolder) and on any static host without rebuilding.
  base: "./",
  server: {
    allowedHosts: process.env.FREECODE_PREVIEW_HOST ? [process.env.FREECODE_PREVIEW_HOST] : [],
  },
  fmt: {},
  test: {
    // aisled-github/ is a copy of this project exported for GitHub and
    // aisled-server/ is generated output — neither should run tests twice.
    // .pdtmp*/ folders are stray upload temp folders; if one ever lands in the
    // repo it must not be picked up here.
    exclude: ["**/node_modules/**", "**/dist/**", "**/.pdtmp*/**", "aisled-github/**", "aisled-server/**", "mobile/**"],
  },
  lint: {
    // aisled-server/ is generated output (the packed, minified site) and
    // mobile/ is a separate Capacitor project with its own tooling — neither
    // is hand-written source of the web app.
    ignorePatterns: ["**/.pdtmp*/**", "aisled-server/**", "aisled-github/**", "dist/**", "mobile/**"],
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  plugins: lazyPlugins(() => [react()]),
});
