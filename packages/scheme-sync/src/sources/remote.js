/**
 * Optional remote JSON feed (your own CDN / GitHub raw / Cloud Storage).
 * Set SCHEME_FEED_URL to a JSON array or { schemes: [...] }.
 */
export async function loadRemoteFeed() {
  const url = process.env.SCHEME_FEED_URL;
  if (!url) return [];

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "YojnaConnect-SchemeSync/1.0",
    },
  });

  if (!res.ok) {
    throw new Error(`Remote feed HTTP ${res.status}: ${url}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data : data.schemes || [];
}
