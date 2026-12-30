import { safeMarkdown } from "./portal/lib/markdown.mjs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import { ViteToml } from "vite-plugin-toml";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  markdown: { remarkPlugins: [safeMarkdown] },
  srcDir: "./portal",
  site: process.env.SITE_URL || "http://localhost:4321",
  base: process.env.BASE_PATH || "/",
  output: "static",
  trailingSlash: "always",
  devToolbar: { enabled: false },
  integrations: [
    icon({ include: { lucide: ["*"] } }),
    sitemap({ filter: (url) => !url.endsWith("/404/") }),
  ],
  vite: { plugins: [tailwindcss(), ViteToml()] },
});
