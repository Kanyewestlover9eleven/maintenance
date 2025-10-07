// src/lib/strapi.ts
const BASE = (process.env.STRAPI_URL || "").replace(/\/+$/, "");
const TOKEN = process.env.STRAPI_API_TOKEN;

type FetchInit = Omit<RequestInit, "headers"> & { headers?: Record<string,string> };

export async function strapiGet<T>(path: string, init?: FetchInit): Promise<T> {
  // Instead of throwing, return a more descriptive error in the response
  if (!BASE) {
    throw new Error("STRAPI_URL environment variable is not configured");
  }
  
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 
      "Content-Type": "application/json", 
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}), 
      ...(init?.headers || {}) 
    },
    cache: "no-store",
  });
  
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Strapi ${res.status}: ${errorText || path}`);
  }
  
  return res.json() as Promise<T>;
}

// src/lib/strapi.ts
// ... other code ...

export function strapiImg(u?: string): string | null { // <-- Ensure this type annotation exists
  if (!u || !BASE) return null;
  try {
    const url = new URL(u, BASE);
    if (url.hostname === "0.0.0.0") url.hostname = "localhost";
    return url.href;
  } catch { 
    return null; 
  }
}