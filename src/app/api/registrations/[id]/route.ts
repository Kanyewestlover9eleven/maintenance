import { NextResponse } from "next/server";
import { PrismaClient, RegistrationStatus } from "@prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const row = await prisma.registration.findUnique({ where: { id: idNum } });
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ data: row });
}

export async function PATCH(req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const status = body?.status as RegistrationStatus | undefined;

  if (status && !["PENDING", "APPROVED", "REJECTED"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const row = await prisma.registration.update({
    where: { id: idNum },
    data: { status: status ?? undefined },
  });

  // Trigger n8n workflow if status changed to REJECTED
  // In your PATCH function, after updating the registration to REJECTED
if (status === "REJECTED") {
  try {
    const n8nPayload = {
      id: row.id,
      status: "REJECTED", // This will route to the REJECTED case in the switch
      companyName: row.companyName,
      email: row.email,
      contactPersonName: row.contactPersonName,
      registeredAddress: row.registeredAddress,
      rejectionDate: new Date().toISOString(),
      rejectionReason: body.reason || "Application did not meet membership requirements",
      otherRegistrations: row.otherRegistrations,
      licenses: row.licenses
    };

    await fetch(`${process.env.N8N_WEBHOOK_URL}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.N8N_SHARED_SECRET}` // This matches your secret
      },
      body: JSON.stringify(n8nPayload),
    });
  } catch (error) {
    console.error('Failed to trigger n8n workflow for application rejection:', error);
    // Don't fail the rejection if email notification fails
  }
}

  return NextResponse.json({ data: row });
}
