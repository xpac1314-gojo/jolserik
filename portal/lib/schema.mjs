import { z } from "zod";
export const languages = ["kk", "zh", "ru", "en"];
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const localized = z.object({ kk: text, zh: text, ru: text, en: text });
export const safeUrl = z
  .string()
  .url()
  .refine((v) => {
    try {
      const u = new URL(v);
      return /^https?:\/\//i.test(v) && !u.username && !u.password;
    } catch {
      return false;
    }
  });
const date = z
  .string()
  .refine(
    (v) =>
      /^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d))?$/.test(
        v,
      ) &&
      Number.isFinite(Date.parse(v)) &&
      new Date(v.slice(0, 10)).toISOString().slice(0, 10) === v.slice(0, 10),
  );
const strings = z.array(text);
export const listingSchema = z
  .object({
    id,
    slug: id,
    type: z.enum([
      "scholarship",
      "exchange",
      "internship",
      "part-time",
      "volunteer",
      "remote",
    ]),
    title: localized,
    summary: localized,
    organization: text,
    universityIds: strings,
    majorIds: strings,
    degreeLevels: strings,
    cities: strings,
    countries: strings,
    tags: strings,
    featured: z.boolean(),
    eligibility: z.object({
      foreignStudents: z.enum(["yes", "no", "confirm"]),
      nationalities: strings,
      notes: localized,
    }),
    funding: z.object({
      type: text,
      amount: z.number().nonnegative().nullable(),
      currency: text,
      notes: localized,
    }),
    dates: z.object({
      published: date.nullable(),
      collected: date,
      opens: date.nullable(),
      closes: date.nullable(),
      verified: date.nullable(),
    }),
    source: z.object({
      name: text,
      url: safeUrl,
      type: z.enum(["official", "institution", "community"]),
    }),
    verification: z.enum(["verified", "pending", "rejected"]),
    deadlineType: z.enum(["fixed", "rolling", "unknown"]),
    publicationStatus: z.enum(["draft", "published", "withdrawn"]),
    applicationStatus: z.enum(["active", "cancelled"]),
    applicationUrl: safeUrl.nullable(),
    details: z.record(localized).default({}),
    facets: z.record(strings).default({}),
  })
  .superRefine((v, ctx) => {
    if (
      (v.deadlineType === "fixed") !== Boolean(v.dates.closes) ||
      (v.verification === "verified" && !v.dates.verified)
    )
      ctx.addIssue({
        code: "custom",
        message: "Inconsistent deadline or verification date",
      });
  });
