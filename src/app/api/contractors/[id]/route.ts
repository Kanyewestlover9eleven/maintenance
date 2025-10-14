// src/app/api/contractors/[id]/route.ts
import { NextResponse } from "next/server";
import { PrismaClient, MemberStatus, Prisma } from "@prisma/client";

const prisma = new PrismaClient();
const toInt = (v: any) => (v === "" || v == null ? undefined : parseInt(String(v), 10));
const parseMaybeDate = (v: any): Date | undefined => {
  if (!v) return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

type Params = Promise<{ id: string }>;

export async function PATCH(request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const b = await request.json();

// whitelist allowed fields
const data: any = {};
if ("name" in b) data.name = b.name ?? null;
if ("gender" in b) data.gender = b.gender ?? null;
if ("age" in b) data.age = toInt(b.age) ?? null;
if ("nationalId" in b) data.nationalId = b.nationalId ?? null;
if ("membershipDate" in b) data.membershipDate = parseMaybeDate(b.membershipDate);

// ✅ New fields
if ("companyRegNo" in b) data.companyRegNo = b.companyRegNo ?? null;
if ("businessAddress" in b) data.businessAddress = b.businessAddress ?? null;
if ("postalAddress" in b) data.postalAddress = b.postalAddress ?? null;
if ("email" in b) data.email = b.email ?? null;
if ("officePhone" in b) data.officePhone = b.officePhone ?? null;
if ("mobilePhone" in b) data.mobilePhone = b.mobilePhone ?? null;
if ("fax" in b) data.fax = b.fax ?? null;
if ("website" in b) data.website = b.website ?? null;

if ("companyLicense" in b) data.companyLicense = b.companyLicense ?? null;
if ("addressEmail" in b) data.addressEmail = b.addressEmail ?? null;
if ("contactFax" in b) data.contactFax = b.contactFax ?? null;
if ("region" in b) data.region = b.region ?? null;
if ("coreBusiness" in b) data.coreBusiness = b.coreBusiness ?? null;
if ("industryType" in b) data.industryType = b.industryType ?? null;
if ("status" in b) data.status = b.status as MemberStatus;

  try {
    const updated = await prisma.contractor.update({ where: { id: idNum }, data });
    return NextResponse.json(updated);
  } catch (error) {
    // Handle potential errors like record not found (P2025) or validation errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json({ error: "Contractor not found" }, { status: 404 });
      }
    }
    // For other errors, re-throw or return a generic error
    console.error("Update error:", error);
    return NextResponse.json({ error: "Failed to update contractor" }, { status: 500 });
  }
}

export async function GET(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const contractor = await prisma.contractor.findUnique({ where: { id: idNum } });
  if (!contractor) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(contractor);
}

// NEW: DELETE method to handle deletion
export async function DELETE(_request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const idNum = Number(id);

  if (!Number.isFinite(idNum)) {
    return NextResponse.json({ error: "Invalid contractor ID" }, { status: 400 });
  }

  try {
    const deletedContractor = await prisma.contractor.delete({
      where: { id: idNum },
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