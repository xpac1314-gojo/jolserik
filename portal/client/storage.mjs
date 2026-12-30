const memory = new Map();
const prefix = "jol-v1-";

export function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  for (const store of ["sessionStorage", "localStorage"]) {
    try {
      const raw = globalThis[store].getItem(prefix + key);
      if (raw !== null) return JSON.parse(raw);
    } catch {}
  }
  return fallback;
}

export function write(key, value) {
  const serialized = JSON.stringify(value);
  memory.set(key, value);
  try {
    localStorage.setItem(prefix + key, serialized);
  } catch {
    try { sessionStorage.setItem(prefix + key, serialized); } catch {}
    return;
  }
  try { sessionStorage.removeItem(prefix + key); } catch {}
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", event => {
    if (!event.key) memory.clear();
    else if (event.key.startsWith(prefix)) memory.delete(event.key.slice(prefix.length));
  });
}

export function validMarks(rows) {
  return Array.isArray(rows) && rows.length <= 5000 && rows.every(row =>
    row && typeof row.id === "string" && /^[a-z0-9-]{1,100}$/.test(row.id) &&
    Number.isSafeInteger(row.time) && row.time >= 0
  );
}