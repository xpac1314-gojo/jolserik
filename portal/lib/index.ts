import { getCollection } from "astro:content";
import { getListings } from "../../src/lib/getListings";
import resources from "../data/resources.json";
import phrases from "../data/phrasebook.json";
import { langs, labels } from "./site";
export async function makeIndex() {
  const guides = await getCollection("guides");
  const ids = [...new Set(guides.map((x) => x.data.slug))];
  const entries = ids.map((id) => {
    const copies = guides.filter((g) => g.data.slug === id);
    return {
      id: "guide-" + id,
      group: "guides",
      path: "guides/" + id,
      title: Object.fromEntries(copies.map((g) => [g.data.lang, g.data.title])),
      words: copies.map((g) => g.data.title + " " + g.body).join(" "),
    };
  });
  const index = [
    ...entries,
    ...resources.map((r) => ({
      ...r,
      path: r.url,
      words: Object.values(r.title).join(" "),
    })),
    ...phrases.map((p) => ({
      id: p.id,
      group: "tools/phrasebook",
      path: "tools/phrasebook/#" + p.id,
      title: p.text,
      words: [...Object.values(p.text), ...p.keywords].join(" "),
    })),
    ...(await getListings()).map((r) => ({
      id: r.id,
      group:
        r.type === "scholarship"
          ? "scholarships"
          : r.type === "exchange"
            ? "exchange"
            : "opportunities",
      path: "listing/" + r.slug,
      title: r.title,
      words:
        langs.map((l) => r.title[l] + " " + r.summary[l]).join(" ") +
        " " +
        r.tags.join(" "),
      dates: r.dates,
      deadlineType: r.deadlineType,
      applicationStatus: r.applicationStatus,
    })),
  ];
  return index.map((item) => ({
    ...item,
    words: item.words + " " + langs.map((l) => labels[l][item.group]).join(" "),
  }));
}
