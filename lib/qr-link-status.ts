/** Local validation only. Never fetch customer destinations from the server. */
export function classifyDestination(value: unknown): "missing" | "invalid" | "configured" {
  if (typeof value !== "string" || !value.trim()) return "missing"
  try {
    const url = new URL(value.trim())
    if (!["https:", "http:"].includes(url.protocol)) return "invalid"
    if (!url.hostname || url.username || url.password) return "invalid"
    return "configured"
  } catch {
    return "invalid"
  }
}

export function summarizeDestinations(links: Array<{ destination_url?: unknown }>) {
  return links.reduce(
    (stats, link) => {
      stats[classifyDestination(link.destination_url)]++
      return stats
    },
    { configured: 0, invalid: 0, missing: 0 },
  )
}
