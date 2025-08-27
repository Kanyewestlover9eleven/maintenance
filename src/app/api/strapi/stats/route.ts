// src/app/api/strapi/stats/route.ts
export const runtime = "nodejs";

function abs(u?: string) {
  if (!u) return "";
  const base = (process.env.STRAPI_URL || "").replace(/\/+$/, "");
  try { 
    const url = new URL(u, base);
    return url.href;
  } catch {
    return u;
  }
}

export async function GET() {
  try {
    if (process.env.NODE_ENV === 'development' || true) {
  console.log("=== ENV DEBUG ===");
  console.log("STRAPI_URL:", process.env.STRAPI_URL ? "SET" : "NOT SET");
  console.log("STRAPI_API_TOKEN:", process.env.STRAPI_API_TOKEN ? "SET (length: " + process.env.STRAPI_API_TOKEN.length + ")" : "NOT SET");
  console.log("NEXT_PUBLIC_BASE_URL:", process.env.NEXT_PUBLIC_BASE_URL ? "SET" : "NOT SET");
  console.log("===============");
}
    const base = (process.env.STRAPI_URL || "").replace(/\/+$/, "");
    if (!base) {
      return new Response("STRAPI_URL missing", { status: 500 });
    }

    const sp = new URLSearchParams();
    sp.set("populate", "image");
    sp.set("sort", "id:asc");

    const r = await fetch(`${base}/api/stat-sections?${sp.toString()}`, {
      headers: process.env.STRAPI_API_TOKEN ? { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` } : {},
      cache: "no-store",
    });

    const txt = await r.text();
    if (!r.ok) {
      return new Response(txt || `Upstream ${r.status}`, { status: r.status });
    }

    let json: any = {};
    try { json = JSON.parse(txt); } catch {}
    const rows: any[] = Array.isArray(json?.data) ? json.data : [];

    const out = rows.map((row) => {
      const title = row.Title || "";
      const description = row.Description || "";

      // Extract image URL directly (no .data wrapper)
      const imageUrl = row.image?.url ? abs(row.image.url) : "";
      const imageAlt = row.image?.alternativeText || title || "";

      return {
        id: row.id,
        title,
        description,
        imageUrl,
        imageAlt,
      };
    });

    return Response.json(out);
  } catch (error) {
    console.error("Stats API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}