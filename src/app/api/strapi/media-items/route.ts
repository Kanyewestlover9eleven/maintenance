// src/app/api/strapi/media-items/route.ts
export const runtime = "nodejs";

function abs(u?: string) {
  if (!u) return "";
  const base = (process.env.STRAPI_URL || "").replace(/\/+$/, "");
  try { return new URL(u, base).href; } catch { return u; }
}

// Function to extract a single URL (as before, for the primary URL)
function pickUrl(row: any): string {
  if (row?.Asset?.url) return row.Asset.url;
  if (Array.isArray(row?.Asset) && row.Asset[0]?.url) return row.Asset[0].url;
  if (row?.Asset?.data?.attributes?.url) return row.Asset.data.attributes.url;
  if (Array.isArray(row?.Asset?.data) && row.Asset.data[0]?.attributes?.url) return row.Asset.data[0].attributes.url;
  // try common alt keys
  for (const k of ["image","file","media","cover","Image","File","Media","Cover"]) {
    const v = row?.[k];
    if (v?.url) return v.url;
    if (Array.isArray(v) && v[0]?.url) return v[0].url;
    if (v?.data?.attributes?.url) return v.data.attributes.url;
    if (Array.isArray(v?.data) && v.data[0]?.attributes?.url) return v.data[0].attributes.url;
  }
  // deep scan fallback
  const stack = [row];
  while (stack.length) {
    const cur: any = stack.pop();
    if (!cur || typeof cur !== "object") continue;
    if (typeof cur.url === "string" && cur.url.includes("/uploads/")) return cur.url;
    for (const v of Object.values(cur)) if (v && typeof v === "object") stack.push(v as any);
  }
  return "";
}

// NEW: Function to extract ALL URLs from a field (handles single or multiple media)
function extractUrlsFromField(fieldValue: any): string[] {
  const urls: string[] = [];
  
  if (!fieldValue) return urls;

  // Case 1: Direct array of objects with url (e.g., Asset: [{url: "..."}, {url: "..."}])
  if (Array.isArray(fieldValue)) {
    for (const item of fieldValue) {
      if (item && typeof item === 'object' && typeof item.url === 'string') {
        urls.push(item.url);
      }
    }
  }
  // Case 2: Single object with url (e.g., Asset: {url: "..."})
  else if (typeof fieldValue === 'object' && typeof fieldValue.url === 'string') {
    urls.push(fieldValue.url);
  }
  // Case 3: Object with a 'data' array (e.g., Asset: {data: [{attributes: {url: "..."}}, ...]})
  else if (fieldValue.data) {
    if (Array.isArray(fieldValue.data)) {
      for (const dataItem of fieldValue.data) {
        if (dataItem?.attributes?.url) {
          urls.push(dataItem.attributes.url);
        }
      }
    }
    // Case 4: Object with a single 'data' object (e.g., Asset: {data: {attributes: {url: "..."} }})
    else if (typeof fieldValue.data === 'object' && fieldValue.data.attributes?.url) {
      urls.push(fieldValue.data.attributes.url);
    }
  }

  return urls;
}

// NEW: Function to find and collect all image URLs associated with a row
function findAllImageUrls(row: any): string[] {
  const allUrls: string[] = [];
  
  // Check common field names that might hold media (single or multiple)
  const possibleMediaFields = ["Asset", "asset", "Image", "image", "File", "file", "Media", "media", "Cover", "cover"];
  
  for (const field of possibleMediaFields) {
    const fieldValue = row[field];
    if (fieldValue) {
      const urls = extractUrlsFromField(fieldValue);
      allUrls.push(...urls);
    }
  }

  // If no URLs found from named fields, try a deep scan (less efficient but thorough)
  if (allUrls.length === 0) {
    const stack = [row];
    while (stack.length) {
      const cur: any = stack.pop();
      if (!cur || typeof cur !== "object") continue;
      if (typeof cur.url === "string" && cur.url.includes("/uploads/")) {
        allUrls.push(cur.url);
      }
      for (const v of Object.values(cur)) {
        if (v && typeof v === "object") {
          stack.push(v as any);
        }
      }
    }
  }

  return allUrls;
}


export async function GET(req: Request) {
  const base = (process.env.STRAPI_URL || "").replace(/\/+$/, "");
  if (!base) return new Response("STRAPI_URL missing", { status: 500 });

  const u = new URL(req.url);
  const sp = new URLSearchParams(u.search);
  sp.set("populate", "*"); // Populate related fields to get multiple images
  if (!sp.has("pagination[page]")) sp.set("pagination[page]", "1");
  if (!sp.has("pagination[pageSize]")) sp.set("pagination[pageSize]", "24");
  if (!sp.has("sort")) sp.set("sort", "updatedAt:desc");

  const r = await fetch(`${base}/api/media-items?${sp.toString()}`, {
    headers: process.env.STRAPI_API_TOKEN ? { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` } : {},
    cache: "no-store",
  });

  const txt = await r.text();
  if (!r.ok) return new Response(txt || `Upstream ${r.status}`, { status: r.status });

  let json: any = {};
  try { json = JSON.parse(txt); } catch {}
  const rows: any[] = Array.isArray(json?.data) ? json.data : [];

  const out = rows.flatMap((row) => {
    // Use the new function to find ALL URLs
    const allImageUrls = findAllImageUrls(row).map(u => abs(u));
    // Use the old function to get the primary/default URL
    const primaryUrl = abs(pickUrl(row));

    if (allImageUrls.length === 0) return []; // Skip if no images found

    const name = row?.Name || row?.name || `media-${row?.id ?? "x"}`;
    const alt =
      row?.Asset?.alternativeText ??
      row?.asset?.alternativeText ??
      row?.Image?.alternativeText ??
      row?.image?.alternativeText ??
      name ?? null;
    const text = row?.text ?? row?.Text ?? null;

    // Return an object that includes the primary URL (for compatibility) and the full array of images
    return [{
      id: row.id ?? Math.random(),
      name,
      url: primaryUrl, // Keep primary URL for backward compatibility if needed
      images: allImageUrls, // This is the new field containing all images
      alternativeText: alt,
      text
    }];
  });

  return Response.json(out);
}