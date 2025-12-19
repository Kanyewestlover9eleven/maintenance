// src/app/(web)/directories/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";

// Use your exact Contractor type from type.ts
export type MemberStatus = "ACTIVE" | "INACTIVE" | "DECEASED";

export type Contractor = {
  id: number;
  name: string | null;
  gender: string | null;
  age: number | null;
  nationalId: string | null;
  membershipDate: string | null;

  // Fields we need for display
  companyName: string | null; // → "Company Name"
  companyRegNo: string | null; // → "Company Reg No"
  businessAddress: string | null; // → "Company Address"
  postalAddress: string | null; // Fallback for address if businessAddress is empty
  email: string | null; // → "Email"
  officePhone: string | null; // → "Contact Office"
  fax: string | null; // → "Fax"
  region: string | null; // → "Region"
  coreBusiness: string | null; // → "Core Business"

  // Other fields (we won't display them but keep for compatibility)
  mobilePhone: string | null;
  website: string | null;
  companyLicense: string | null;
  addressEmail: string | null;
  contactFax: string | null;
  industryType: string | null;
  status: MemberStatus | null;
  createdAt: string;
};

type StaffMember = {
  no: number;
  name: string;
  position: string;
  contact: string | null;
};

const STAFF: StaffMember[] = [
  {
    no: 1,
    name: "DR CAROLINA SANDRA GIANG",
    position: "MANAGER, DCCI",
    contact: "H/P : 014 - 8088097\nOffice : 082-425821 (ext: 104)\nE-mail : csgiang211@gmail.com",
  },
  {
    no: 2,
    name: "NIL",
    position: "EXECUTIVE SECRETARY, DCCI",
    contact: null,
  },
  {
    no: 3,
    name: "MR. GEORGE GAWING ABIT",
    position: "OPERATION OFFICER, DCCI",
    contact: "H/P : 014 - 8088097\nOffice : 082-425821 (ext: 103)\nE-mail : dcci.secretariat@gmail.com",
  },
  {
    no: 4,
    name: "MS YVONNE ISABELLE JOSHUA",
    position: "ASST. EXECUTIVE, DCCI\n(CAPACITY BUILDING AND EVENT MANAGEMENT UNIT)",
    contact: "H/P : 014 - 8088097\nOffice : 082-425821 (ext: 102)\nE-mail : dcci.secretariat@gmail.com",
  },
  {
    no: 5,
    name: "MS CECELIA ROBERT ALING",
    position: "ASST. EXECUTIVE, DCCI\n(MEMBERSHIP & WEBSITE MANAGEMENT CUM HR)",
    contact: "H/P : 014 - 8088097\nOffice : 082-425821 (ext: 102)\nE-mail : dcci.secretariat@gmail.com",
  },
  {
    no: 6,
    name: "MS NANCY NGANG",
    position: "ADMINISTRATIVE ASST, DCCI",
    contact: "H/P : 014 - 8088097\nOffice : 082-425821 (ext: 101)\nE-mail : dcci.secretariat@gmail.com",
  },
  {
    no: 7,
    name: "MDM MANGGU JIMBAU",
    position: "HOUSEKEEPING & OFFICE SUPPORT",
    contact: null,
  },
];

type Tab = "members" | "staff";
const PAGE_SIZE = 10;

export default function DirectoriesPage() {
  const [tab, setTab] = useState<Tab>("members");
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Fetch contractor data
  useEffect(() => {
    fetch("/api/contractors")
      .then(r => {
        if (!r.ok) throw new Error("Failed to load contractors");
        return r.json();
      })
      .then((data: any[]) => {
        // Map the API response to our Contractor type
        const mappedContractors = data.map(c => ({
          id: c.id,
          name: c.name || null,
          // Map the fields based on the Excel data structure
          companyName: c.companyName || null,
          companyRegNo: c.companyRegNo || c.orgName || null,
          businessAddress: c.businessAddress || c.address || c.postalAddress || c.addressEmail || null,
          postalAddress: c.postalAddress || c.businessAddress || c.address || c.addressEmail || null,
          email: c.email || null,
          officePhone: c.officePhone || c.contactOffice || c.contactFax || null,
          fax: c.fax || null,
          region: c.region || null,
          coreBusiness: c.coreBusiness || null,
          // Keep other fields for compatibility
          gender: c.gender || null,
          age: c.age || null,
          nationalId: c.nationalId || null,
          membershipDate: c.membershipDate || null,
          mobilePhone: c.mobilePhone || null,
          website: c.website || null,
          companyLicense: c.companyLicense || null,
          addressEmail: c.addressEmail || null,
          contactFax: c.contactFax || null,
          industryType: c.industryType || null,
          status: c.status || null,
          createdAt: c.createdAt || new Date().toISOString(),
        }));
        setContractors(mappedContractors);
      })
      .catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return contractors
      .filter(c => {
        const searchable = [
          c.name,
          c.companyName,
          c.companyRegNo,
          c.businessAddress,
          c.email,
          c.officePhone,
          c.fax,
          c.region,
          c.coreBusiness,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return searchable.includes(term);
      })
      .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  }, [contractors, search]);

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
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <input
                className="flex-1 min-w-[250px] px-3 py-2 border rounded"
                placeholder="Search by name, company, address, phone, region, or business..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <ul className="space-y-4">
              {paged.map((c) => (
                <li key={c.id} className="border rounded-lg p-4 shadow bg-white">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-lg break-words">{c.name || "—"}</h2>
                    <div className="mt-2 space-y-1 text-sm">
                      {/* Company Name */}
                      {c.companyName && (
                        <p className="text-gray-600">
                          <span className="font-medium">Company Name:</span> {c.companyName}
                        </p>
                      )}

                      {/* Company Reg No */}
                      {c.companyRegNo && (
                        <p className="text-gray-600">
                          <span className="font-medium">Company Reg No:</span> {c.companyRegNo}
                        </p>
                      )}

                      {/* Company Address */}
                      {c.businessAddress && (
                        <p className="text-gray-600">
                          <span className="font-medium">Company Address:</span> {c.businessAddress}
                        </p>
                      )}

                      {/* Contact Office */}
                      {c.officePhone && (
                        <p className="text-gray-600">
                          <span className="font-medium">Contact Office:</span> {c.officePhone}
                        </p>
                      )}

                      {/* Fax */}
                      {c.fax && (
                        <p className="text-gray-600">
                          <span className="font-medium">Fax:</span> {c.fax}
                        </p>
                      )}

                      {/* Region */}
                      {c.region && (
                        <p className="text-gray-600">
                          <span className="font-medium">Region:</span> {c.region}
                        </p>
                      )}

                      {/* Core Business */}
                      {c.coreBusiness && (
                        <p className="text-gray-600">
                          <span className="font-medium">Core Business:</span> {c.coreBusiness}
                        </p>
                      )}

                      {/* Email */}
                      {c.email && (
                        <p className="text-gray-600">
                          <span className="font-medium">Email:</span> {c.email}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}

              {paged.length === 0 && (
                <li className="text-center text-gray-500 py-8">
                  No members found.
                </li>
              )}
            </ul>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="text-sm text-gray-600">
                Showing {filtered.length === 0 ? 0 : start + 1}–
                {Math.min(start + PAGE_SIZE, filtered.length)} of {filtered.length}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className={`px-3 py-1 rounded border ${
                    page <= 1 ? "text-gray-400 border-gray-200" : "hover:bg-gray-100"
                  }`}
                >
                  Prev
                </button>
                <span className="text-sm">{page} / {totalPages}</span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className={`px-3 py-1 rounded border ${
                    page >= totalPages ? "text-gray-400 border-gray-200" : "hover:bg-gray-100"
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "staff" && (
  <div className="space-y-4">
    {/* Hidden on mobile, visible on medium screens and up */}
    <div className="hidden md:block bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NO</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STAFF NAME</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">POSITION</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CONTACT DETAILS</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {STAFF.map((staff) => (
            <tr key={staff.no} className="hover:bg-gray-50">
              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{staff.no}</td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{staff.name}</td>
              <td className="px-4 py-3 text-sm text-gray-900">
                <div className="whitespace-pre-line">{staff.position}</div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-900">
                {staff.contact ? (
                  <div className="whitespace-pre-line font-mono text-xs leading-relaxed">{staff.contact}</div>
                ) : (
                  <span className="text-gray-500">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* Mobile: Card layout (visible only on small screens) */}
    <div className="md:hidden space-y-4">
      {STAFF.map((staff) => (
        <div key={staff.no} className="bg-white rounded-lg shadow p-4 border">
          <div className="flex justify-between items-start">
            <div>
              <span className="inline-block px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded">
                #{staff.no}
              </span>
              <h3 className="font-bold text-gray-900 mt-1">{staff.name}</h3>
            </div>
          </div>
          <div className="mt-3 space-y-2 text-sm text-gray-700">
            <div>
              <span className="font-medium">Position:</span>
              <div className="mt-1 whitespace-pre-line text-gray-900">{staff.position}</div>
            </div>
            {staff.contact ? (
              <div>
                <span className="font-medium">Contact:</span>
                <div className="mt-1 font-mono text-xs whitespace-pre-line leading-relaxed text-gray-900">
                  {staff.contact}
                </div>
              </div>
            ) : (
              <p className="text-gray-500 italic">No contact details available.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
)}
      </div>
    </section>
  );
}