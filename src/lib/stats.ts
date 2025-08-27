// src/lib/stats.ts
export async function getStatSections() {
  const res = await fetch("/api/strapi/stats", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch stats");
  return res.json();
}