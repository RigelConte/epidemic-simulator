import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "base" relativo permite publicar no GitHub Pages em qualquer subcaminho.
export default defineConfig({
  base: "./",
  plugins: [react()],
});

