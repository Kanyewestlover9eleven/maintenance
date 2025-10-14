import { NextResponse } from "next/server";
import { PrismaClient, MemberStatus, Prisma } from "@prisma/client";

export const runtime = "nodejs";
const prisma = new PrismaClient();

const toInt = (v: any): number | undefined => {
  if (v === null || v === undefined || v === "") return undefined;
  const n = parseInt(String(v), 10);
  return Number.isNaN(n) ? undefined : n;
};

const parseMaybeDate = (v: any): Date | undefined => {
  if (!v) return undefined;
  if (typeof v === "number") {
    const epoch = new Date(Date.UTC(1899, 11, 30));
    return new Date(epoch.getTime() + v * 86400000);
  }
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();

  const where: Prisma.ContractorWhereInput | undefined = q
    ? {
        OR: [
          { name:         { contains: q, mode: Prisma.QueryMode.insensitive } },
          { nationalId:   { contains: q, mode: Prisma.QueryMode.insensitive } },
          { addressEmail: { contains: q, mode: Prisma.QueryMode.insensitive } },
          { contactFax:   { contains: q, mode: Prisma.QueryMode.insensitive } },
          { region:       { contains: q, mode: Prisma.QueryMode.insensitive } },
          { coreBusiness: { contains: q, mode: Prisma.QueryMode.insensitive } },
          { industryType: { contains: q, mode: Prisma.QueryMode.insensitive } },
        ],
      }
    : undefined;

  const rows = await prisma.contractor.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();

  const created = await prisma.contractor.create({
    data: {
      name:            b.name ?? null,
      gender:          b.gender ?? null,
      age:             toInt(b.age) ?? null,
      nationalId:      b.nationalId ?? null,
      membershipDate:  parseMaybeDate(b.membershipDate),

      // ✅ New fields
      companyRegNo:    b.companyRegNo ?? null,
      businessAddress: b.businessAddress ?? null,
      postalAddress:   b.postalAddress ?? null,
      email:           b.email ?? null,
      officePhone:     b.officePhone ?? null,
      mobilePhone:     b.mobilePhone ?? null,
      fax:             b.fax ?? null,
      website:         b.website ?? null,

      companyLicense:  b.companyLicense ?? null,
      addressEmail:    b.addressEmail ?? null,
      contactFax:      b.contactFax ?? null,
      region:          b.region ?? null,
      coreBusiness:    b.coreBusiness ?? null,
      industryType:    b.industryType ?? null,
      status:          (b.status as MemberStatus) ?? MemberStatus.ACTIVE,
    },
  });

  return NextResponse.json(created, { status: 201 });
}

// NEW: DELETE method to handle deletion
export async function DELETE(req: Request) {
  // Extract the ID from the URL (assuming /api/contractors/:id)
  const url = new URL(req.url);
  const pathSegments = url.pathname.split('/');
  const id = parseInt(pathSegments[pathSegments.length - 1], 10);

  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid contractor ID" }, { status: 400 });
  }

  try {
    const deletedContractor = await prisma.contractor.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Contractor deleted successfully", deletedId: deletedContractor.id });
  } catch (error) {
    // Check if the error is because the record doesn't exist
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json({ error: "Contractor not found" }, { status: 404 });
      }
    }
    // Handle other potential errors (e.g., foreign key constraint)
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Failed to delete contractor" }, { status: 500 });
  }
}