import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwind()],
    // The prerender bundle needs jiti's transform even on a cold config load.
    resolve: {
      alias:
        process.env.NODE_ENV === "production"
          ? [{ find: /^jiti$/, replacement: "jiti/static" }]
          : [],
    },
  },
});
