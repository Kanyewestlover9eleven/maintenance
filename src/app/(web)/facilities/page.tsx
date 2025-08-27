// src/app/(web)/facilities/page.tsx
"use client";

import React, { useState } from "react";
import { useQuery, QueryClient, QueryClientProvider } from "@tanstack/react-query";

type Facility = {
  id: number | string;
  slug: string;
  name: string;
  description: string | null;
  photo: string;
  ctaLabel: string;
  ctaUrl: string;
};

function FacilitiesPageInner() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["strapi-facilities"],
    queryFn: async () => {
      const res = await fetch("/api/strapi/facilities", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as Facility[];
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">Loading facilities...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-red-800 font-semibold mb-2">Error Loading Facilities</h2>
          <p className="text-red-600">{(error as Error)?.message || "Failed to load facilities"}</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No facilities available at the moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Our Facilities</h1>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((facility) => (
          <div
            key={facility.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
          >
            <div className="h-48 overflow-hidden">
              <img
                src={facility.photo || "/placeholder.jpg"}
                alt={facility.name}
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
              />
            </div>
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-3">{facility.name}</h2>
              {facility.description && (
                <div 
                  className="text-gray-600 text-sm mb-4 line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: facility.description }}
                />
              )}
              <a
                href={facility.ctaUrl}
                target={facility.ctaUrl.startsWith('http') ? "_blank" : undefined}
                rel={facility.ctaUrl.startsWith('http') ? "noopener noreferrer" : undefined}
                className="inline-block w-full text-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors duration-200 shadow-sm"
              >
                {facility.ctaLabel}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FacilitiesPage() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <FacilitiesPageInner />
    </QueryClientProvider>
  );
}