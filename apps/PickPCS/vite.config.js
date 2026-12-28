import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./" /* opens from any folder: a checkout, the site, GitHub Pages */,
});
