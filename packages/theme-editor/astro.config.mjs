import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: { plugins: [tailwind()] },
});
