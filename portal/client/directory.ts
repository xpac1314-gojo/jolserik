import { $, $$, t, f } from "./main";
import { deadline, matches } from "../lib/core.mjs";
const inputs = $$<HTMLSelectElement>("[data-facet]"),
  search = $<HTMLInputElement>("#dir-q")!,
  sort = $<HTMLSelectElement>("#sort")!,
  archive = $<HTMLInputElement>("#archive")!,
  pager = $("#pages")!;
const cards = $$(".listing").map((el) => ({
  el,
  data: JSON.parse(el.dataset.record!),
}));
const params = new URLSearchParams(location.search);
let page = Number(params.get("page")) || 1;
for (const i of inputs) i.value = params.get(i.dataset.facet!) || "";
search.value = params.get("q") || "";
sort.value = params.get("sort") || "collected";
archive.checked = params.get("history") === "1";
const mq = matchMedia("(max-width:740px)"),
  filtersPanel = $<HTMLDetailsElement>(".filters")!,
  dialog = $<HTMLDialogElement>("#filter-dialog")!,
  trigger = $("#open-filters")!;
function positionFilters() {
  if (mq.matches) {
    dialog.append(filtersPanel);
  } else {
    dialog.close();
    dialog.after(filtersPanel);
  }
  filtersPanel.open = true;
}
mq.onchange = positionFilters;
positionFilters();
trigger.onclick = () => dialog.showModal();
dialog.querySelector("button")!.onclick = () => dialog.close();
function render() {
  const filters = Object.fromEntries(
    inputs.map((i) => [i.dataset.facet!, i.value]),
  );
  const found = cards.filter(({ el, data }) => {
    const s = deadline(data);
    el.hidden = true;
    data.facets.status = [s];
    const status = el.querySelector<HTMLElement>("[data-status]")!;
    status.dataset.state = s;
    status.textContent = f[s];
    return (
      (archive.checked ||
        filters.status === s ||
        !["expired", "cancelled"].includes(s)) &&
      matches(data, search.value, filters)
    );
  });
  const dateKey = (date: string | null) => {
    if (!date) return "9999";
    if (date.length === 10) return date + " 23:59:59";
    return new Intl.DateTimeFormat("sv-SE", { timeZone:"Asia/Almaty", dateStyle:"short",timeStyle:"medium" }).format(new Date(date));
  };
  const rank = (words: string) => {
    const content = words.toLowerCase();
    const query = search.value.trim().toLowerCase();
    const exact = content.indexOf(query);
    return exact >= 0 ? exact : content.length + query.split(/\s+/).reduce((score, term) => score + content.indexOf(term), 0);
  };
  found.sort((a,b) => {
    if (sort.value === "deadline") return dateKey(a.data.dates.closes).localeCompare(dateKey(b.data.dates.closes));
    if (sort.value === "relevance") return rank(a.data.words) - rank(b.data.words);
    return Date.parse(b.data.dates.collected) - Date.parse(a.data.dates.collected);
  });
  const pages = Math.ceil(found.length / 12);
  page = Math.min(Math.max(1, Math.floor(page)), pages || 1);
  for (const { el } of found.slice((page - 1) * 12, page * 12)) {
    el.parentElement!.append(el);
    el.hidden = false;
  }
  $("#count")!.textContent = t.results + " · " + found.length;
  $("[data-dir-empty]")!.hidden = found.length > 0;
  pager.replaceChildren();
  for (let n = 1; n <= pages; n++) {
    const b = document.createElement("button");
    b.textContent = String(n);
    b.disabled = n === page;
    b.className = "ghost";
    b.onclick = () => {
      page = n;
      render();
    };
    pager.append(b);
  }
  const u = new URL(location.href);
  for (const [k, v] of Object.entries({
    ...filters,
    q: search.value,
    sort: sort.value === "collected" ? "" : sort.value,
    history: archive.checked ? "1" : "",
    page: page === 1 ? "" : String(page),
  }))
    if (v) u.searchParams.set(k, v);
    else u.searchParams.delete(k);
  history.replaceState(null, "", u);
}
for (const e of [...inputs, search, sort, archive])
  e.oninput = () => {
    page = 1;
    render();
  };
$("#reset-filter")!.onclick = () => {
  for (const i of inputs) i.value = "";
  search.value = "";
  sort.value = "collected";
  archive.checked = false;
  page = 1;
  render();
};
render();
setInterval(render, 60000);
