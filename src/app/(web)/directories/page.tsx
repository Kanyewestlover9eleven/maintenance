// src/app/(web)/directories/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";

type Contractor = {
  id: number;
  name?: string | null;
  companyName?: string | null;
  location?: string | null; // from Contractor.region
  phone?: string | null;     // parsed from contactFax
};

const STAFF = [
  "Dr. Carolina Sandra Giang, DCCI Manager",
  "Mr. Terence Temenggong Jayang, Executive Secretary",
  "Mr. George Gawing, Operations Officer",
  "Ms. Yvonne Isabelle Joshua, Asst. Executive (Capacity Building & Events)",
  "Ms. Cecelia Robert Aling, Asst. Executive (Membership & HR)",
  "Ms. Nancy Ngang, Administrative Assistant",
  "Mdm. Manggu Jimbau, Housekeeping & Office Support",
];

type Tab = "members" | "staff";

const extractPhone = (s?: string | null) => (!s ? "" : (s.split("/")[0] || "").trim());

const PAGE_SIZE = 10;

export default function DirectoriesPage() {
  const [tab, setTab] = useState<Tab>("members");

  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/contractors")
      .then(r => {
        if (!r.ok) throw new Error("Failed to load contractors");
        return r.json();
      })
      .then(payload => {
        const raw: any[] = Array.isArray(payload) ? payload : payload?.data ?? [];
        setContractors(
          raw.map(c => ({
            id: c.id,
            name: c.name ?? "",
            companyName: c.companyName ?? "",
            location: c.region ?? c.location ?? "",
            phone: extractPhone(c.contactFax),
          }))
        );
      })
      .catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    
    // Single search function that checks name, company, location, and phone
    const matchesSearch = (c: Contractor) => {
      const searchableFields = [
        c.name,
        c.companyName,
        c.location,
        c.phone
      ].filter(Boolean).join(" ").toLowerCase();
      
      return searchableFields.includes(term);
    };

    return contractors
      .filter(matchesSearch)
      .sort((a, b) => {
        // Sort by name by default
        const nameA = (a.name || a.companyName || "").toLowerCase();
        const nameB = (b.name || b.companyName || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });
  }, [contractors, search]);

  // clamp page when filters change
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, totalPages, page]);

  const start = (page - 1) * PAGE_SIZE;
  const paged = filtered.slice(start, start + PAGE_SIZE);

  return (
    <section className="py-12 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <h1 className="text-3xl font-bold text-center">Directories</h1>

        <div className="flex justify-center gap-4">
          <button
            onClick={() => setTab("members")}
            className={`px-4 py-2 rounded ${tab === "members" ? "bg-blue-600 text-white" : "bg-white text-gray-700"}`}
          >
            Members
          </button>
          <button
            onClick={() => setTab("staff")}
            className={`px-4 py-2 rounded ${tab === "staff" ? "bg-blue-600 text-white" : "bg-white text-gray-700"}`}
          >
            Staff
          </button>
        </div>

        {tab === "members" && (
          <div className="space-y-6">
            {/* Single Search Input */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <input
                className="flex-1 min-w-[250px] px-3 py-2 border rounded"
                placeholder="Search by name, company, location, or phone…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value ?? "");
                  setPage(1);
                }}
              />
            </div>

            {/* Cards (paginated) */}
            <ul className="space-y-4">
              {paged.map((c) => {
                const displayName = c.name || c.companyName || "Unknown";
                return (
                  <li key={c.id} className="border rounded-lg p-4 shadow bg-white">
                    <div className="min-w-0">
                      <h2 className="font-semibold text-lg break-words">{displayName}</h2>
                      <div className="mt-2 space-y-1">
                        <p className="text-gray-600">
                          <span className="font-medium">Location:</span> {c.location || "-"}
                        </p>
                        <p className="text-gray-600">
                          <span className="font-medium">Phone:</span> {c.phone || "-"}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}

              {paged.length === 0 && (
                <li className="text-center text-gray-500 py-8">No contractors found.</li>
              )}
            </ul>

            {/* Pagination controls */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="text-sm text-gray-600">
                Showing {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className={`px-3 py-1 rounded border ${page <= 1 ? "text-gray-400 border-gray-200" : "hover:bg-gray-100"}`}
                >
                  Prev
                </button>
                <span className="text-sm">{page} / {totalPages}</span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className={`px-3 py-1 rounded border ${page >= totalPages ? "text-gray-400 border-gray-200" : "hover:bg-gray-100"}`}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "staff" && (
          <div className="bg-white rounded shadow divide-y">
            {STAFF.map((s) => (
              <div key={s} className="p-4">
                {s}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}