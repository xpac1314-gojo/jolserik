import ui from "../i18n/ui.json";
import categories from "../data/categories.json";
export type Lang = keyof typeof ui;
export const langs = Object.keys(ui) as Lang[];
export const labels: Record<Lang, Record<string, string>> = ui;
export const names = {
  kk: "Қазақша",
  zh: "中文",
  ru: "Русский",
  en: "English",
};
export const base = import.meta.env.BASE_URL.replace(/\/$/, "");
export const url = (lang: Lang, path = "") =>
  base + "/" + lang + "/" + (path ? path + "/" : "");
export const paths = [
  "",
  ...categories,
  "student-life",
  "getting-started",
  "links",
  "tools/rent-calculator",
  "tools/checklist",
  "tools/phrasebook",
  "bookmarks",
  "search",
  "contribute",
  "about",
  "disclaimer",
];
export const icons: Record<string, string> = {
  scholarships: "graduation-cap",
  exchange: "globe",
  opportunities: "briefcase-business",
  housing: "house",
  exams: "languages",
  resources: "book-open",
  "tools/rent-calculator": "calculator",
  "tools/checklist": "list-checks",
  "tools/phrasebook": "messages-square",
  bookmarks: "bookmark",
};
export const toolPaths = [
  "tools/rent-calculator",
  "tools/checklist",
  "tools/phrasebook",
  "bookmarks",
];
