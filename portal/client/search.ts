import { $, $$, lang, t, f, marks, syncMarks, say, type Mark } from "./main";
import { read, write, validMarks } from "./storage.mjs";
import { deadline } from "../lib/core.mjs";
import { search } from "../../src/store.js";
type Item = {
  id: string;
  group: string;
  title: Record<string, string>;
  path: string;
  words: string;
  dates?: object;
};
const base = document.body.dataset.base || "",
  out = $("#results")!;
const data: Item[] = await fetch(base + "/search-index.json")
  .then((r) => {
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  })
  .catch(() => {
    say(t.invalid);
    return [];
  });
function link(item: Item) {
  const a = document.createElement("a");
  a.href = /^https?:\/\//i.test(item.path)
    ? item.path
    : base +
      "/" +
      lang +
      "/" +
      (item.path.includes("#") ? item.path : item.path + "/");
  a.textContent =
    item.title[lang] || t.missing + " · " + Object.values(item.title)[0];
  return a;
}
if ($("#global-search")) {
  const input = $<HTMLInputElement>("#search")!,
    form = input.form!,
    recent = $("#history")!;
  const readHistory = (): string[] => {
    const v = read("search", []);
    return Array.isArray(v)
      ? v.filter((s) => typeof s === "string").slice(0, 10)
      : [];
  };
  function remember() {
    const q = input.value.trim().slice(0, 200);
    if (q)
      write(
        "search",
        [q, ...readHistory().filter((x) => x !== q)].slice(0, 10),
      );
    historyList();
  }
  function historyList() {
    recent.replaceChildren();
    const entries = readHistory();
    if (!entries.length) return;
    recent.append(t.recent);
    for (const q of entries) {
      const b = document.createElement("button");
      b.className = "ghost";
      b.textContent = q;
      b.onclick = () => {
        input.value = q;
        search.set(q);
      };
      recent.append(b);
    }
    const clear = document.createElement("button");
    clear.className = "ghost";
    clear.textContent = t.clear;
    clear.onclick = () => {
      write("search", []);
      historyList();
    };
    recent.append(clear);
  }
  function render(query: string) {
    const q = query.trim().toLowerCase();
    out.replaceChildren();
    const u = new URL(location.href);
    if (q) u.searchParams.set("q", query);
    else u.searchParams.delete("q");
    history.replaceState(null, "", u);
    const rows = q
      ? data.filter((x) =>
          q.split(/\s+/).every((term) => x.words.toLowerCase().includes(term)),
        )
      : [];
    $("#global-search [data-empty]")!.hidden = !q || !!rows.length;
    for (const group of new Set(rows.map((x) => x.group))) {
      const h = document.createElement("h2");
      h.textContent = t[group];
      out.append(h);
      for (const item of rows.filter((x) => x.group === group)) {
        const a = link(item),
          title = a.textContent!,
          idx = title.toLowerCase().indexOf(q);
        if (idx >= 0) {
          const mark = document.createElement("mark");
          mark.textContent = title.slice(idx, idx + q.length);
          a.replaceChildren(
            title.slice(0, idx),
            mark,
            title.slice(idx + q.length),
          );
        }
        a.onclick = remember;
        out.append(a);
      }
    }
  }
  input.value = new URLSearchParams(location.search).get("q") || "";
  search.set(input.value);
  search.subscribe(render);
  input.oninput = () => search.set(input.value);
  form.onsubmit = (e) => {
    e.preventDefault();
    remember();
    search.set(input.value);
  };
  document.addEventListener("keydown", (e) => {
    const links = $$<HTMLAnchorElement>("#results a");
    if (e.key === "Escape") {
      input.blur();
      return;
    }
    if (!links.length) return;
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (
      (e.key === "ArrowDown" || e.key === "ArrowUp") &&
      (i >= 0 || document.activeElement === input)
    ) {
      e.preventDefault();
      links[
        (i + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length
      ].focus();
    }
    if (e.key === "Enter" && document.activeElement === input && links.length) {
      e.preventDefault();
      remember();
      links[0].click();
    }
  });
  historyList();
  if (input.value) remember();
  if (location.search.includes("focus=1")) input.focus();
}
if ($("#bookmarks")) {
  const filter = $<HTMLSelectElement>("#bm-filter")!;
  function render() {
    out.replaceChildren();
    for (const m of marks().sort((a, b) => b.time - a.time)) {
      const item = data.find((x) => x.id === m.id);
      if (!item || (filter.value !== "all" && filter.value !== item.group))
        continue;
      const row = document.createElement("div"),
        b = document.createElement("button");
      row.className = "entry";
      b.className = "save";
      b.dataset.save = m.id;
      row.append(link(item));
      if (item.dates) {
        const badge = document.createElement("span");
        badge.dataset.state = deadline(item);
        badge.textContent = f[badge.dataset.state];
        row.append(badge);
      }
      row.append(b);
      out.append(row);
    }
    $("#bookmarks [data-empty]")!.hidden = out.children.length > 0;
    syncMarks();
  }
  filter.onchange = render;
  window.addEventListener("marks-changed", render);
  $("#clear")!.onclick = () => {
    if (confirm(t.confirm)) {
      write("bookmarks", []);
      render();
    }
  };
  $("#export")!.onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, items: marks() }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "jolserik-bookmarks.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const upload = $<HTMLInputElement>("#import")!;
  upload.onchange = async () => {
    try {
      const file = upload.files?.[0];
      if (!file) return;
      if (file.size > 512000) throw Error();
      const obj = JSON.parse(await file.text());
      if (obj.version !== 1 || !validMarks(obj.items)) throw Error();
      const merged = new Map<string, Mark>();
      for (const m of [...marks(), ...obj.items].sort(
        (a, b) => a.time - b.time,
      ))
        if (data.some((x) => x.id === m.id)) merged.set(m.id, m);
      write("bookmarks", [...merged.values()]);
      render();
    } catch {
      say(t.invalid);
    } finally {
      upload.value = "";
    }
  };
  render();
}
