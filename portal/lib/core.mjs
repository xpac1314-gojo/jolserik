export const isPublic = (r) =>
  r.publicationStatus === "published" &&
  r.verification === "verified" &&
  !!r.dates.verified;
const localDay = (t) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Almaty",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(t));
export function deadline(r, now = Date.now()) {
  const today = localDay(now),
    { opens, closes } = r.dates;
  if (r.applicationStatus === "cancelled") return "cancelled";
  if (opens && (opens.length === 10 ? opens > today : Date.parse(opens) > now))
    return "upcoming";
  if (!closes) return r.deadlineType === "rolling" ? "rolling" : "unknown";
  const end = closes.length === 10 ? closes : localDay(closes);
  if (end < today || (closes.length > 10 && Date.parse(closes) < now))
    return "expired";
  const days = (Date.parse(end) - Date.parse(today)) / 86400000;
  return days === 0
    ? "today"
    : days <= 3
      ? "urgent"
      : days <= 7
        ? "soon"
        : "open";
}
export function rent(values) {
  const { rent, deposit, utilities, internet, fee, people, living } = values;
  if (
    ![rent, deposit, utilities, internet, fee, living].every(
      (n) => Number.isFinite(n) && n >= 0,
    ) ||
    !Number.isInteger(people) ||
    people < 1
  )
    return null;
  const monthly = rent + utilities + internet,
    first = monthly + deposit + fee;
  const result = {
    first,
    perFirst: first / people,
    monthly,
    perMonthly: monthly / people,
    budget: monthly / people + living,
  };
  return Object.values(result).every(Number.isFinite) ? result : null;
}
export function matches(row, query, filters) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/);
  return (
    terms.every((t) => row.words.toLocaleLowerCase().includes(t)) &&
    Object.entries(filters).every(([k, v]) => !v || row.facets[k]?.includes(v))
  );
}
export function unique(rows, key) {
  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row[key])) throw Error("Duplicate " + key + ": " + row[key]);
    seen.add(row[key]);
  }
}
