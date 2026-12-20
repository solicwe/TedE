import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site run from any folder, such as https://solicwe.github.io/TedE/
export default defineConfig({
  base: "./",
  plugins: [react()],
});
