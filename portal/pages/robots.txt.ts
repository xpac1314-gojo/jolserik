import { base } from "../lib/site";
import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    "User-agent: *\nAllow: /\nSitemap: " +
      new URL(base + "/sitemap-index.xml", site).href +
      "\n",
  );
