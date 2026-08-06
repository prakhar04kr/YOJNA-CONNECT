/**
 * Optional data.gov.in resource pull.
 * Requires DATA_GOV_API_KEY and DATA_GOV_RESOURCE_ID.
 * Mapped loosely into our scheme shape; incomplete rows are skipped by upsert.
 */
export async function loadDataGovInSchemes() {
  const apiKey = process.env.DATA_GOV_API_KEY;
  const resourceId = process.env.DATA_GOV_RESOURCE_ID;
  if (!apiKey || !resourceId) return [];

  const url = new URL("https://api.data.gov.in/resource/" + resourceId);
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", String(process.env.DATA_GOV_LIMIT || 1000));

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 YojnaConnect-SchemeSync/1.0",
    },
  });

  if (!res.ok) {
    throw new Error(`data.gov.in HTTP ${res.status}`);
  }

  const data = await res.json();
  const records = data.records || data.data || [];

  return records.map((r) => ({
    id: r.scheme_id || r.slug || r.scheme_name || r.name,
    name: r.scheme_name || r.name || r.title,
    nameHindi: r.scheme_name_hindi || r.name_hindi || r.scheme_name || r.name,
    ministry: r.ministry || r.department || r.nodal_ministry || "Government of India",
    description: r.description || r.details || r.scheme_name,
    benefit: r.benefits || r.benefit || r.scheme_name,
    eligibility: r.eligibility || [],
    documents: r.documents || [],
    howToApply: r.how_to_apply || r.application_process || "",
    officialLink: r.official_url || r.url || "https://www.myscheme.gov.in/",
    sectors: r.sector ? [r.sector] : ["social-security"],
    ageGroups: ["youngAdult", "middleAge", "senior"],
    isState: String(r.scheme_type || r.type || "").toLowerCase().includes("state"),
    state: r.state || r.state_name || null,
    tags: ["data-gov-in"],
    source: "data.gov.in",
    popularityScore: 55,
  }));
}
