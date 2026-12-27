import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A relative "base" lets the app be published to GitHub Pages under any subpath.
export default defineConfig({
  base: "./",
  plugins: [react()],
});


