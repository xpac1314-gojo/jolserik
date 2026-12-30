export const fields = {
  scholarships: [
    "organization",
    "majorIds",
    "degreeLevels",
    "funding",
    "nationalities",
    "status",
  ],
  exchange: [
    "universityIds",
    "countries",
    "programme",
    "duration",
    "funding",
    "language",
    "status",
  ],
  opportunities: [
    "cities",
    "industry",
    "mode",
    "type",
    "language",
    "foreignStudents",
    "status",
  ],
};
export const groupOf = (t) =>
  t === "scholarship"
    ? "scholarships"
    : t === "exchange"
      ? "exchange"
      : "opportunities";
export function facets(r) {
  return {
    ...r.facets,
    organization: [r.organization],
    majorIds: r.majorIds,
    universityIds: r.universityIds,
    degreeLevels: r.degreeLevels,
    countries: r.countries,
    cities: r.cities,
    type: [r.type],
    funding: [r.funding.type],
    nationalities: r.eligibility.nationalities.length
      ? r.eligibility.nationalities
      : [r.eligibility.foreignStudents],
    foreignStudents: [r.eligibility.foreignStudents],
  };
}
