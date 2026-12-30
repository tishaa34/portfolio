import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the build works on GitHub Pages (tishaa34.github.io/portfolio/) or any host.
export default defineConfig({
  base: "./",
  plugins: [react()],
  assetsInclude: ["**/*.exr"],
});
