import { $, $$, lang, t, copy } from "./main";
import { rent } from "../lib/core.mjs";
import { read, write } from "./storage.mjs";
if ($("#calculator")) {
  const form = $<HTMLFormElement>("#calculator form")!,
    out = $(".outputs")!,
    copyBtn = $<HTMLButtonElement>("[data-copy-results]")!;
  const fields = $$<HTMLInputElement>("#calculator input"),
    saved = read("rent", {});
  if (saved && typeof saved === "object" && rent(saved))
    for (const i of fields) i.value = String(saved[i.name]);
  function update() {
    const values = Object.fromEntries(
        fields.map((i) => [
          i.name,
          i.value === "" && i.name !== "living" ? NaN : Number(i.value),
        ]),
      ),
      result = rent(values);
    out.replaceChildren();
    copyBtn.disabled = !result;
    if (!result) {
      out.textContent = t.invalid;
      return;
    }
    write("rent", values);
    for (const [k, v] of Object.entries(result)) {
      const row = document.createElement("div"),
        n = document.createElement("strong"),
        label = document.createElement("span");
      label.textContent = t[k];
      n.textContent = new Intl.NumberFormat(lang, {
        style: "currency",
        currency: "KZT",
        maximumFractionDigits: 2,
      }).format(v);
      row.append(label, n);
      out.append(row);
    }
  }
  form.oninput = update;
  form.onsubmit = (e) => e.preventDefault();
  $("[data-reset]")!.onclick = () => {
    form.reset();
    update();
  };
  copyBtn.onclick = () => copy(out.innerText);
  update();
}
if ($("#checklist")) {
  const boxes = $$<HTMLInputElement>("#checklist input"),
    saved = read("tasks", []);
  for (const b of boxes)
    b.checked = Array.isArray(saved) && saved.includes(b.value);
  function update() {
    const ids = boxes.filter((b) => b.checked).map((b) => b.value);
    write("tasks", ids);
    $("#checklist output")!.textContent =
      Math.round((100 * ids.length) / boxes.length) + "%";
    $<HTMLProgressElement>("#checklist progress")!.value = ids.length;
  }
  boxes.forEach((b) => (b.onchange = update));
  $("[data-reset]")!.onclick = () => {
    boxes.forEach((b) => (b.checked = false));
    update();
  };
  $("[data-copy-results]")!.onclick = () =>
    copy(
      boxes
        .map((b) => (b.checked ? "☑ " : "☐ ") + b.parentElement!.textContent)
        .join("\n"),
    );
  update();
}
if ($("#phrasebook")) {
  const q = $<HTMLInputElement>("#phrase-q")!,
    scene = $<HTMLSelectElement>("#scene")!,
    src = $<HTMLSelectElement>("#phrase-source")!,
    dst = $<HTMLSelectElement>("#phrase-target")!,
    rows = $$(".phrase");
  const params = new URLSearchParams(location.search);
  q.value = params.get("q") || "";
  scene.value = params.get("scene") || "";
  function update() {
    let count = 0;
    for (const r of rows) {
      const text = JSON.parse(r.dataset.text!);
      r.hidden =
        !!(scene.value && scene.value !== r.dataset.group) ||
        !r.dataset.words!.toLowerCase().includes(q.value.trim().toLowerCase());
      if (!r.hidden) count++;
      r.querySelector("h3")!.textContent = text[src.value];
      r.querySelector("p")!.textContent = text[dst.value];
      r.querySelector<HTMLButtonElement>(".copy")!.onclick = () =>
        copy(text[dst.value]);
    }
    $("#phrasebook [data-empty]")!.hidden = count > 0;
    const u = new URL(location.href);
    for (const [k, v] of [
      ["q", q.value],
      ["scene", scene.value],
    ])
      if (v) u.searchParams.set(k, v);
      else u.searchParams.delete(k);
    history.replaceState(null, "", u);
  }
  for (const el of [q, scene, src, dst]) el.oninput = update;
  update();
}
