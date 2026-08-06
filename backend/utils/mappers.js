import { parseField } from "./parseFields.js";

/** Columns needed for scheme cards / list endpoints (skip LONGTEXT bodies). */
export const SCHEME_CARD_COLUMNS = [
  "id",
  "name",
  "name_hindi",
  "ministry",
  "age_groups",
  "sectors",
  "income_limit",
  "categories",
  "benefit",
  "official_link",
  "deadline",
  "is_state",
  "state",
  "tags",
  "popularity_score",
].join(", ");

/** Full detail columns (everything the Scheme type needs). */
export const SCHEME_DETAIL_COLUMNS = [
  SCHEME_CARD_COLUMNS,
  "description",
  "eligibility",
  "documents",
  "how_to_apply",
  "terms_and_conditions",
].join(", ");

/**
 * Map a MySQL schemes row to the camelCase Scheme DTO the frontend expects.
 * Preserves snake_case aliases for older clients.
 */
export function toSchemeDto(row, { includeDetail = true } = {}) {
  if (!row) return null;

  const ageGroups = parseField(row.age_groups);
  const sectors = parseField(row.sectors);
  const categories = parseField(row.categories);
  const eligibility = parseField(row.eligibility);
  const documents = parseField(row.documents);
  const tags = parseField(row.tags);
  const termsAndConditions = parseField(row.terms_and_conditions);
  const isState = Boolean(row.is_state);

  const dto = {
    id: row.id,
    name: row.name,
    nameHindi: row.name_hindi,
    ministry: row.ministry,
    ageGroups,
    sectors,
    incomeLimit: row.income_limit ?? null,
    categories,
    benefit: row.benefit,
    officialLink: row.official_link,
    deadline: row.deadline ?? null,
    isState,
    state: row.state ?? null,
    tags,
    popularityScore: Number(row.popularity_score ?? 0),
    // snake_case aliases (compat)
    name_hindi: row.name_hindi,
    age_groups: ageGroups,
    income_limit: row.income_limit ?? null,
    official_link: row.official_link,
    is_state: isState,
    popularity_score: Number(row.popularity_score ?? 0),
  };

  if (includeDetail) {
    dto.description = row.description ?? "";
    dto.eligibility = eligibility;
    dto.documents = documents;
    dto.howToApply = row.how_to_apply ?? "";
    dto.termsAndConditions = termsAndConditions;
    dto.how_to_apply = row.how_to_apply ?? "";
    dto.terms_and_conditions = termsAndConditions;
  } else {
    // Cards still need a short description-safe shape
    dto.description = row.description ?? "";
    dto.eligibility = eligibility.length ? eligibility : [];
    dto.documents = documents.length ? documents : [];
    dto.howToApply = "";
    dto.termsAndConditions = [];
    dto.how_to_apply = "";
    dto.terms_and_conditions = [];
  }

  return dto;
}

export function toSchemeCardDto(row) {
  return toSchemeDto(row, { includeDetail: false });
}
