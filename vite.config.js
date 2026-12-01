import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the site work on GitHub Pages under /portfolio/ and on a custom domain.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
