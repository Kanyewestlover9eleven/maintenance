// app/api/blast/preview/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cleanRegion, cleanIndustry } from "@/lib/cleanData";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { regions = [], industries = [], statuses = [], genders = [] } = await req.json();

    let members = await prisma.contractor.findMany({
      where: {
        status: { not: 'DECEASED' },
        email: { not: null },
        ...(statuses.length ? { status: { in: statuses as any } } : {}),
        ...(genders.length ? { gender: { in: genders } } : {}),
      },
      select: {
        id: true,
        region: true,
        industryType: true,
      },
    });

    if (regions.length) {
      members = members.filter(m => regions.includes(cleanRegion(m.region)));
    }
    if (industries.length) {
      members = members.filter(m => industries.includes(cleanIndustry(m.industryType)));
    }

    return NextResponse.json({ count: members.length });
  } catch (error) {
    console.error("Preview error:", error);
    return NextResponse.json({ error: "Failed to preview" }, { status: 500 });
  }
}