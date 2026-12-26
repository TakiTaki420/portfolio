import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the site work on GitHub Pages under /portfolio/ and on a custom domain.
export default defineConfig({
  base: "./",
  // small thumbnails go inside the script, so the canvas is always allowed to read them
  build: { assetsInlineLimit: (file) => (file.includes("/yt/small/") ? true : undefined) },
  plugins: [react()],
});
