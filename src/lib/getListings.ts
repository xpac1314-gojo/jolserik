import { getCollection } from "astro:content";
import { isPublic } from "../../portal/lib/core.mjs";
export async function getListings() {
  return (await getCollection("directory"))
    .map((e) => ({ ...e.data, id: e.id }))
    .filter(isPublic);
}
