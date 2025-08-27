// src/app/(web)/media/page.tsx
"use client";

import React, { useState } from "react";
import { useQuery, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { MediaItem } from "@/types/strapi";

export default function MediaPage() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <MediaPageInner />
    </QueryClientProvider>
  );
}

function MediaPageInner() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["strapi-media-items"],
    queryFn: async () => {
      const qs = new URLSearchParams();
      qs.set("pagination[pageSize]", "100"); // load up to 100
      qs.set("sort", "updatedAt:desc");

      const res = await fetch(`/api/strapi/media-items?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as MediaItem[];
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Media Library</h1>
        <p className="px-4 py-10 sm:px-6 text-sm text-gray-600">Loading…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Media Library</h1>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="text-red-700">
            {(error as Error)?.message || "Failed to load media."}
          </p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">Media Library</h1>
        <div className="rounded-2xl bg-gray-50 p-12 text-center">
          <p className="text-gray-600">No media found.</p>
        </div>
      </div>
    );
  }

  const items = data.filter((f) => !!f.url);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Media Library</h1>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {items.map((file) => (
          <li
            key={file.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1"
          >
            <div className="h-48 w-full overflow-hidden bg-gray-100 relative group">
              <img
                src={file.url}
                alt={file.alternativeText || file.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="p-5">
              {file.text && (
                <p className="mt-2 text-sm text-gray-600 line-clamp-2">{file.text}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}