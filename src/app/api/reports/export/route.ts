// src/app/api/reports/export/route.ts
import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";

export const runtime = "nodejs";
const prisma = new PrismaClient();

// --- Reuse the logic from export-raw directly ---
const toInt = (v: any) => (v === "" || v == null ? undefined : parseInt(String(v), 10));
const parseDate = (s?: string | null) => {
  if (!s) return undefined;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

// Helper to escape CSV fields
const escapeCsvField = (value: any): string => {
  if (value == null) return "";
  const str = String(value);
  // If the field contains a comma, newline, or double quote, enclose it in quotes
  if (str.includes(",") || str.includes("\n") || str.includes('"')) {
    // Escape double quotes by doubling them
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

// Reuse the member selection logic (copied from export-raw)
async function fetchMembersForExport(searchParams: URLSearchParams) {
  const from = parseDate(searchParams.get("from"));
  const to = parseDate(searchParams.get("to"));

  // optional filters (comma-separated lists)
  const status = searchParams.get("status")?.split(",").filter(Boolean);
  const gender = searchParams.get("gender")?.split(",").filter(Boolean);
  const region = searchParams.get("region")?.split(",").filter(Boolean);
  const industryType = searchParams.get("industryType")?.split(",").filter(Boolean);

  const ageMin = toInt(searchParams.get("ageMin"));
  const ageMax = toInt(searchParams.get("ageMax"));

  const where: Prisma.ContractorWhereInput = {
    ...(from && to ? { membershipDate: { gte: from, lte: to } } : {}),
    ...(status?.length ? { status: { in: status as any } } : {}),
    ...(gender?.length ? { gender: { in: gender } } : {}),
    ...(region?.length ? { region: { in: region } } : {}),
    ...(industryType?.length ? { industryType: { in: industryType } } : {}),
    ...(ageMin != null || ageMax != null
      ? {
          age: {
            ...(ageMin != null ? { gte: ageMin } : {}),
            ...(ageMax != null ? { lte: ageMax } : {}),
          },
        }
      : {}),
  };

  // Fetch the full member data
  const members = await prisma.contractor.findMany({
    where,
    select: {
      id: true,
      name: true,
      gender: true,
      age: true,
      nationalId: true,
      membershipDate: true,
      companyRegNo: true,
      businessAddress: true,
      postalAddress: true,
      email: true,
      officePhone: true,
      mobilePhone: true,
      fax: true,
      website: true,
      companyLicense: true,
      region: true,
      coreBusiness: true,
      industryType: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return members;
}
// --- End of reused logic ---

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  try {
    // Call the logic directly instead of using fetch
    const members = await fetchMembersForExport(searchParams);

    // Define the CSV header
    const headers = [
      "ID",
      "Name",
      "Gender",
      "Age",
      "National ID",
      "Membership Date",
      "Company Registration No.",
      "Business Address",
      "Postal Address",
      "Email",
      "Office Phone",
      "Mobile Phone",
      "Fax",
      "Website",
      "Company License",
      "Region",
      "Core Business",
      "Industry Type",
      "Status",
      "Created At",
      "Updated At"
    ];

    // Generate CSV lines
    const lines = [
      headers.map(escapeCsvField).join(","),
      ...members.map((member: any) => [
        member.id,
        member.name,
        member.gender,
        member.age,
        member.nationalId,
        member.membershipDate ? new Date(member.membershipDate).toLocaleDateString() : "",
        member.companyRegNo,
        member.businessAddress,
        member.postalAddress,
        member.email,
        member.officePhone,
        member.mobilePhone,
        member.fax,
        member.website,
        member.companyLicense,
        member.region,
        member.coreBusiness,
        member.industryType,
        member.status,
        member.createdAt ? new Date(member.createdAt).toLocaleString() : "",
        member.updatedAt ? new Date(member.updatedAt).toLocaleString() : ""
      ].map(escapeCsvField).join(","))
    ];

    // Send the CSV file
    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="dcci-members-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error: any) { // Use 'any' type for error
     console.error("Export error:", error); // Log the full error for debugging
     return new NextResponse(`Failed to generate export: ${error.message || 'Unknown error'}`, { status: 500 });
  }
}