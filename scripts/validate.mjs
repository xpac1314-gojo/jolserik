import fs from "node:fs";
import path from "node:path";
import { unique } from "../portal/lib/core.mjs";
import { listingSchema, safeUrl, languages } from "../portal/lib/schema.mjs";
const read = (p) =>
  JSON.parse(fs.readFileSync("portal/data/" + p + ".json", "utf8"));
const listings = read("opportunities"),
  resources = read("resources"),
  phrases = read("phrasebook"),
  tasks = read("checklist");
unique([...listings, ...resources, ...phrases, ...tasks], "id");
unique(listings, "slug");
for (const row of listings) {
  listingSchema.parse(row);
  for (const [field, file] of [
    ["universityIds", "universities"],
    ["majorIds", "majors"],
  ])
    if (row[field].some((id) => !read(file).some((e) => e.id === id)))
      throw Error("Invalid " + field);
}
for (const r of resources) {
  safeUrl.parse(r.url);
  if (!["links", "resources"].includes(r.group)) throw Error(r.id);
}
for (const r of [...phrases, ...tasks, ...resources])
  if (!languages.every((l) => (r.text || r.title)[l]?.trim()))
    throw Error(r.id);
for (const r of phrases)
  if (!read("scenes")[r.group] || !Array.isArray(r.keywords)) throw Error(r.id);
for (const r of tasks) if (!read("stages")[r.stage]) throw Error(r.id);
for (const u of Object.values(read("site"))) if (u) safeUrl.parse(u);
for (const l of languages) {
  const d = "portal/data/guides/" + l;
  for (const name of fs.readdirSync(d)) {
    const body = fs
      .readFileSync(path.join(d, name), "utf8")
      .replaceAll("\r\n", "\n");
    if (
      !/^[a-z0-9-]+\.md$/.test(name) ||
      /<\/?[a-z!]|(?:javascript|data):|!\[|\]\((?!https?:\/\/)/i.test(body) ||
      !body.includes("slug: " + name.slice(0, -3) + "\n") ||
      !body.includes("lang: " + l + "\n")
    )
      throw Error("Invalid Markdown " + name);
    if (
      !/^group: (housing|student-life|exams|getting-started)$/m.test(body) ||
      !/^updated: "\d{4}-\d{2}-\d{2}"$/m.test(body)
    )
      throw Error("Invalid guide metadata " + name);
    safeUrl.parse(body.match(/source: "([^"]+)"/)?.[1]);
  }
}
for (const lang of languages) {
  const dir = path.join("portal/data/articles", lang);
  for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!file.isFile() || !file.name.match(/^[a-z0-9-]+\.md$/))
      throw Error("Invalid article path");
    const body = fs
      .readFileSync(path.join(dir, file.name), "utf8")
      .replaceAll("\r\n", "\n");
    const id = file.name.slice(0, -3);
    if (
      !listings.some((row) => row.id === id) ||
      !body.includes("listingId: " + id + "\n") ||
      !body.includes("lang: " + lang + "\n") ||
      /<\/?[a-z!]/i.test(body)
    )
      throw Error("Invalid article " + file.name);
  }
}
for (const row of [...resources, ...phrases, ...tasks])
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.id))
    throw Error("Invalid ID " + row.id);
const taskPaths = [
  "housing",
  "student-life",
  "getting-started",
  "tools/rent-calculator",
  "tools/phrasebook",
];
for (const task of tasks)
  if (!taskPaths.includes(task.path))
    throw Error("Invalid checklist path " + task.id);
for (const channel of read("channels")) safeUrl.parse(channel.url);
for (const group of ["universities", "majors"]) unique(read(group), "id");
const guideFiles = languages.map((l) =>
  fs
    .readdirSync("portal/data/guides/" + l)
    .sort()
    .join(","),
);
if (new Set(guideFiles).size !== 1)
  throw Error("Incomplete guide translations");
console.log(
  "Validated",
  listings.length,
  "opportunities,",
  resources.length,
  "resources,",
  phrases.length,
  "phrases,",
  tasks.length,
  "tasks and guide files.",
);
