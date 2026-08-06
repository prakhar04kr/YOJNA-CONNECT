/**
 * Normalize any inbound scheme record into the MySQL schemes table shape.
 */
export function normalizeScheme(raw, { defaultIsState = false, defaultSource = "curated" } = {}) {
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid scheme record");
  }

  const id = slugify(
    raw.id || raw.schemeId || raw.scheme_id || raw.slug || raw.name
  );
  if (!id) throw new Error("Scheme missing id/name");

  const name = String(raw.name || raw.schemeName || raw.title || "").trim();
  if (!name) throw new Error(`Scheme ${id} missing name`);

  const asArray = (v) => {
    if (Array.isArray(v)) return v.map(String);
    if (v == null || v === "") return [];
    if (typeof v === "string") {
      try {
        const parsed = JSON.parse(v);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch {
        /* split on ; or , */
      }
      return v.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
    }
    return [String(v)];
  };

  const isState = Boolean(
    raw.isState ?? raw.is_state ?? defaultIsState ?? Boolean(raw.state)
  );

  return {
    id,
    name,
    name_hindi: String(raw.nameHindi || raw.name_hindi || name),
    ministry: String(raw.ministry || raw.department || "Government of India"),
    age_groups: asArray(raw.ageGroups || raw.age_groups).length
      ? asArray(raw.ageGroups || raw.age_groups)
      : ["youngAdult", "middleAge"],
    sectors: asArray(raw.sectors || raw.sector),
    income_limit: (() => {
      const v = raw.incomeLimit ?? raw.income_limit;
      if (v === null || typeof v === "undefined" || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    })(),
    categories: asArray(raw.categories || raw.category).length
      ? asArray(raw.categories || raw.category)
      : ["general"],
    benefit: String(raw.benefit || raw.benefits || "See official portal for benefits"),
    description: String(
      raw.description || raw.briefDescription || raw.benefit || name
    ),
    eligibility: asArray(raw.eligibility || raw.eligibilityCriteria),
    documents: asArray(raw.documents || raw.requiredDocuments),
    how_to_apply: String(
      raw.howToApply || raw.how_to_apply || raw.applicationProcess || "Apply via the official portal."
    ),
    official_link: String(
      raw.officialLink || raw.official_link || raw.url || "https://www.myscheme.gov.in/"
    ),
    deadline: raw.deadline ?? null,
    terms_and_conditions: asArray(
      raw.termsAndConditions || raw.terms_and_conditions || raw.terms
    ),
    is_state: isState ? 1 : 0,
    state: isState ? String(raw.state || raw.stateName || "").trim() || null : null,
    tags: asArray(raw.tags),
    popularity_score: Math.max(
      0,
      Math.min(100, Number(raw.popularityScore ?? raw.popularity_score ?? 60) || 60)
    ),
    is_active: raw.isActive === false || raw.is_active === 0 ? 0 : 1,
    source: String(raw.source || defaultSource),
  };
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 100);
}
