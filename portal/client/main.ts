import { labels, type Lang } from "../lib/site";
import translations from "../i18n/fields.json";
import { read, write, validMarks } from "./storage.mjs";
import { deadline } from "../lib/core.mjs";
export const lang = document.documentElement.lang as Lang,
  t = labels[lang],
  f: Record<string, string> = translations[lang];
export const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s);
export const $$ = <T extends HTMLElement = HTMLElement>(s: string) =>
  Array.from(document.querySelectorAll<T>(s));
export function say(message: string) {
  let notice = $("#notice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "notice";
    notice.setAttribute("role", "status");
    document.body.append(notice);
  }
  notice.textContent = message;
  setTimeout(() => {
    if (notice?.textContent === message) notice.textContent = "";
  }, 2500);
}
export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    say(t.copied);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    say(ok ? t.copied : t.invalid);
  }
}
export type Mark = { id: string; time: number };
export function marks(): Mark[] {
  const v = read("bookmarks", []);
  return validMarks(v) ? v : [];
}
export function syncMarks() {
  const ids = new Set(marks().map((m) => m.id));
  for (const b of $$("[data-save]")) {
    const saved = ids.has(b.dataset.save!);
    b.textContent = saved ? t.saved : t.save;
    b.setAttribute("aria-pressed", String(saved));
  }
}
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLElement>("[data-save]");
  if (!b) return;
  const id = b.dataset.save!,
    all = marks();
  write(
    "bookmarks",
    all.some((m) => m.id === id)
      ? all.filter((m) => m.id !== id)
      : [{ id, time: Date.now() }, ...all],
  );
  syncMarks();
  window.dispatchEvent(new Event("marks-changed"));
});
syncMarks();
window.addEventListener("storage", () => {
  syncMarks();
  window.dispatchEvent(new Event("marks-changed"));
});
const drawer = $<HTMLDialogElement>("#drawer")!;
$("#menu")!.onclick = () => drawer.showModal();
drawer.querySelector("button")!.onclick = () => drawer.close();
const language = $<HTMLSelectElement>("#lang")!;
language.onchange = () => {
  const dest = new URL(language.value, location.href);
  try {
    localStorage.setItem(
      "jol-language",
      dest.pathname.split("/").filter(Boolean)[
        (document.body.dataset.base || "").split("/").filter(Boolean).length
      ],
    );
  } catch {}
  location.assign(dest.href + location.search + location.hash);
};
const theme = $<HTMLSelectElement>("#theme")!;
theme.value = document.documentElement.dataset.theme || "system";
theme.onchange = () => {
  document.documentElement.dataset.theme = theme.value;
  try {
    localStorage.setItem("color-theme", theme.value);
  } catch {}
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    const input = $("#global-search #search");
    if (input) input.focus();
    else if ($("#search")) $("#search")!.focus();
    else
      location.assign(
        (document.body.dataset.base || "") + "/" + lang + "/search/?focus=1",
      );
  }
  if (e.key === "Escape" && document.activeElement instanceof HTMLInputElement)
    document.activeElement.blur();
});
function updateDates() {
  for (const feed of $$("[data-feed]")) {
    let shown = 0;
    for (const a of Array.from(
      feed.querySelectorAll<HTMLElement>("[data-row]"),
    )) {
      const status = deadline(JSON.parse(a.dataset.row!));
      a.hidden =
        shown >= 4 ||
        ["expired", "cancelled"].includes(status) ||
        (feed.dataset.feed === "soon" &&
          !["urgent", "today", "soon"].includes(status));
      if (!a.hidden) shown++;
    }
    feed.querySelector<HTMLElement>("[data-empty]")!.hidden = shown > 0;
  }
  const detail = $("[data-detail]");
  if (detail) {
    const r = JSON.parse(detail.dataset.detail!),
      status = deadline(r);
    const badge = detail.querySelector<HTMLElement>("[data-status]")!;
    badge.dataset.state = status;
    badge.textContent = f[status];
    detail.querySelector<HTMLElement>("[data-stale]")!.hidden =
      Date.now() - Date.parse(r.dates.verified) < 180 * 86400000;
  }
}
updateDates();
setInterval(updateDates, 60000);
const share = $("[data-share]");
if (share) share.onclick = () => copy(location.href);
const progress = $(".read-progress");
if (progress) {
  const update = () =>
    (progress.style.width =
      Math.min(
        100,
        (100 * scrollY) /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
      ) + "%");
  update();
  addEventListener("scroll", update, { passive: true });
}
if ($("#directory")) import("./directory");
if ($("#calculator") || $("#checklist") || $("#phrasebook")) import("./tools");
if ($("#global-search") || $("#bookmarks")) import("./search");
