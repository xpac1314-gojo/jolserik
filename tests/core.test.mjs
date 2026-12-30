import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  rent,
  deadline,
  matches,
  isPublic,
  unique,
} from "../portal/lib/core.mjs";
import { validMarks } from "../portal/client/storage.mjs";
import { listingSchema, safeUrl } from "../portal/lib/schema.mjs";
const row = JSON.parse(fs.readFileSync("portal/data/opportunities.json"))[0];
test("shared housing and personal expenses", () => {
  const v = {
    rent: 100,
    utilities: 8,
    internet: 2,
    deposit: 100,
    fee: 30,
    people: 2,
    living: 40,
  };
  assert.deepEqual(rent(v), {
    first: 240,
    perFirst: 120,
    monthly: 110,
    perMonthly: 55,
    budget: 95,
  });
  for (const patch of [
    { people: 0 },
    { people: 1.5 },
    { rent: -1 },
    { fee: NaN },
  ])
    assert.equal(rent({ ...v, ...patch }), null);
});
test("Almaty midnight, exact time, 3 and 7 day windows", () => {
  const now = Date.parse("2026-12-28T20:00:00Z");
  for (const [closes, want] of [
    ["2026-12-29", "today"],
    ["2026-12-28", "expired"],
    ["2027-01-01", "urgent"],
    ["2027-01-05", "soon"],
    ["2027-01-06", "open"],
    ["2026-12-29T00:30:00+05:00", "expired"],
    [null, "unknown"],
  ])
    assert.equal(deadline({ ...row, dates: { closes } }, now), want);
  assert.equal(
    deadline({ ...row, dates: {}, deadlineType: "rolling" }, now),
    "rolling",
  );
  assert.equal(
    deadline({ ...row, dates: { opens: "2026-12-30" } }, now),
    "upcoming",
  );
  assert.equal(
    deadline({ ...row, applicationStatus: "cancelled" }, now),
    "cancelled",
  );
});
test("combined facets and multilingual terms", () => {
  const r = {
    words: "交换 Sweden exchange",
    facets: { country: ["SE"], term: ["year"] },
  };
  assert.ok(matches(r, "交换 SWE", { country: "SE", term: "year" }));
  assert.ok(!matches(r, "交换", { country: "SE", term: "summer" }));
});
test("publication decisions", () => {
  assert.ok(isPublic(row));
  for (const p of [
    { verification: "pending" },
    { verification: "rejected" },
    { publicationStatus: "draft" },
    { publicationStatus: "withdrawn" },
    { dates: { verified: null } },
  ])
    assert.ok(!isPublic({ ...row, ...p }));
});
test("schema rejects invalid dates, paths, urls, categories, missing fields and duplicate ids", () => {
  listingSchema.parse(row);
  for (const p of [
    { slug: "../oops" },
    { type: "other" },
    { dates: { ...row.dates, opens: "2026-02-31" } },
    { applicationUrl: "javascript:alert(1)" },
    { organization: "" },
    { publicationStatus: "private" },
  ])
    assert.equal(listingSchema.safeParse({ ...row, ...p }).success, false);
  assert.equal(safeUrl.safeParse("data:text/html,hello").success, false);
  assert.throws(() => unique([row, row], "id"));
});
test("bookmark import validation", () => {
  assert.ok(validMarks([{ id: "guide-arrival", time: 0 }]));
  for (const v of [
    null,
    [{}],
    [{ id: "//bad", time: 0 }],
    [{ id: "ok", time: Infinity }],
  ])
    assert.ok(!validMarks(v));
});
