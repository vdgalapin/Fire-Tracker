import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves a project site from /<repo-name>/, so assets need
  // that prefix. Change "fire-tracker" if you name the repo something else.
  base: "/fire-tracker/",
});
