// src/app/api/reports/overview/route.ts
import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";
import { cleanRegion, cleanIndustry } from "@/lib/cleanData";

export const runtime = "nodejs";
const prisma = new PrismaClient();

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

  // Optional filters
  const status = searchParams.get("status")?.split(",").filter(Boolean);
  const gender = searchParams.get("gender")?.split(",").filter(Boolean);
  const region = searchParams.get("region")?.split(",").filter(Boolean)?.map(cleanRegion);
  const industryType = searchParams.get("industryType")?.split(",").filter(Boolean)?.map(cleanIndustry);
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
    const [
      totalMembers,
      activeCount,
      avgAge,
      topRegionRow,
      topIndustryRow,
    ] = await prisma.$transaction([
      prisma.contractor.count({ where }),
      prisma.contractor.count({ where: { ...where, status: 'ACTIVE' } }),
      prisma.contractor.aggregate({
        where,
        _avg: { age: true },
      }),
      prisma.contractor.groupBy({
        by: ['region'],
        where,
        _count: { region: true },
        orderBy: { _count: { region: 'desc' } },
        take: 1,
      }),
      prisma.contractor.groupBy({
        by: ['industryType'],
        where,
        _count: { industryType: true },
        orderBy: { _count: { industryType: 'desc' } },
        take: 1,
      }),
    ]);

    const topRegion = topRegionRow[0] ? cleanRegion(topRegionRow[0].region) : "N/A";
    const topIndustry = topIndustryRow[0] ? cleanIndustry(topIndustryRow[0].industryType) : "N/A";

    const overviewData = {
  totalMembers,
  activeMembers: activeCount, // ← critical rename
  avgAge: avgAge._avg.age || 0,
  topRegion,
  topIndustry,
};

return NextResponse.json({ data: overviewData }); // ✅ matches frontend
  } catch (error) {
    console.error("Error fetching overview data", error);
    return NextResponse.json({ error: "Failed to fetch overview data" }, { status: 500 });
  }
}