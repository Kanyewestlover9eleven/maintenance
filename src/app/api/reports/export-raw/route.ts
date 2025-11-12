// src/app/api/reports/export-raw/route.ts
import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";

export const runtime = "nodejs";
const prisma = new PrismaClient();

// Helpers (copied from your aggregate route)
const toInt = (v: any) => (v === "" || v == null ? undefined : parseInt(String(v), 10));
const parseDate = (s?: string | null) => {
  if (!s) return undefined;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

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

  try {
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

    return NextResponse.json({ data: members });
  } catch (error) {
    console.error("Export error:", error);
    return new NextResponse("Failed to generate export", { status: 500 });
  }
}