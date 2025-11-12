// src/app/api/reports/overview/route.ts
import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";

export const runtime = "nodejs";
const prisma = new PrismaClient();

const parseDate = (s?: string | null) => {
  if (!s) return undefined;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const from = parseDate(searchParams.get("from"));
  const to = parseDate(searchParams.get("to"));

  const where: Prisma.ContractorWhereInput = {
    ...(from && to ? { membershipDate: { gte: from, lte: to } } : {}),
  };

  try {
    const [
      totalMembers,
      activeCount,
      inactiveCount,
      deceasedCount,
      avgAge,
      topRegion,
      topIndustry,
    ] = await prisma.$transaction([
      prisma.contractor.count({ where }),
      prisma.contractor.count({ where: { ...where, status: 'ACTIVE' } }),
      prisma.contractor.count({ where: { ...where, status: 'INACTIVE' } }),
      prisma.contractor.count({ where: { ...where, status: 'DECEASED' } }),
      prisma.contractor.aggregate({
        where,
        _avg: { age: true },
      }),
      prisma.contractor.groupBy({
        by: ['region'],
        where,
        _count: { _all: true },
        orderBy: { region: 'desc' },
        take: 1,
      }),
      prisma.contractor.groupBy({
        by: ['industryType'],
        where,
        _count: { industryType: true },
        orderBy: { industryType: 'desc' },
        take: 1,
      }),
    ]);

    const overviewData = {
      totalMembers,
      activeCount,
      inactiveCount,
      deceasedCount,
      avgAge: avgAge._avg.age || 0, // Handle potential null
      topRegion: topRegion[0]?.region || 'N/A',
      topIndustry: topIndustry[0]?.industryType || 'N/A',
      // Add newRegistrations, renewals if needed - requires more logic on your data model
      // For now, using totalMembers as a placeholder for new registrations if no date filter
      newRegistrations: from && to ? totalMembers : 0,
    };

    return NextResponse.json({ data: overviewData });
  } catch (error) {
    console.error("Error fetching overview data", error);
    return NextResponse.json({ error: "Failed to fetch overview data" }, { status: 500 });
  }
}