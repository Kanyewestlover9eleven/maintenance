// app/api/blast/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';
import { cleanRegion, cleanIndustry } from '@/lib/cleanData';

export const runtime = "nodejs";
const prisma = new PrismaClient();

type BlastInput = { 
  subject: string; 
  body: string;
  sendToAll: boolean;
  regions?: string[];
  industries?: string[];
  statuses?: string[];
  genders?: string[];
};

export async function POST(request: NextRequest) {
  const url = process.env.N8N_BLAST_WEBHOOK_URL;
  const secret = process.env.N8N_SHARED_SECRET;
  const from = process.env.BLAST_FROM_EMAIL || "campaign@dayakchambers.org";

  try {
    const { subject, body, sendToAll, regions = [], industries = [], statuses = [], genders = [] }: BlastInput = await request.json();

    if (!subject?.trim()) throw new Error("Subject required");
    if (!body?.trim()) throw new Error("Message required");
    if (!url) throw new Error("Missing N8N_BLAST_WEBHOOK_URL");
    if (!secret) throw new Error("Missing N8N_SHARED_SECRET");

    // Build base where clause
    const where: any = { 
      status: { not: 'DECEASED' },
      email: { not: null }, // ✅ Now uses 'email' instead of 'addressEmail'
    };

    // Apply filters if not sending to all
    if (!sendToAll) {
      if (statuses.length) where.status = { in: statuses };
      if (genders.length) where.gender = { in: genders };
    }

    // Fetch all matching members
    let members = await prisma.contractor.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        region: true,
        industryType: true,
      },
    });

    // Apply region/industry filters in JS (using cleaned values)
    if (!sendToAll) {
      if (regions.length) {
        members = members.filter(m => regions.includes(cleanRegion(m.region)));
      }
      if (industries.length) {
        members = members.filter(m => industries.includes(cleanIndustry(m.industryType)));
      }
    }

    // Create blast job record
    const blastJob = await prisma.blastJob.create({
      data: {
        subject,
        emailBody: body,
        filters: {
          sendToAll,
          regions,
          industries,
          statuses,
          genders,
        },
        total: members.length,
        status: 'QUEUED',
        channelEmail: true,
      },
    });

    // Prepare payload for n8n
    const payload = { 
      from, 
      subject, 
      text: body,
      recipients: members.map(member => ({
        id: member.id,
        name: member.name,
        email: member.email,
      }))
    };

    // Send to n8n
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shared-secret": secret, // ✅ Required by your n8n
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let data: any;
    try { 
      data = JSON.parse(text); 
    } catch { 
      data = { raw: text }; 
    }

    if (!res.ok) {
      await prisma.blastJob.update({
        where: { id: blastJob.id },
        data: { status: 'FAILED' }
      });
      return NextResponse.json(
        { error: data?.message || data?.error || "n8n error" },
        { status: res.status }
      );
    }

    return NextResponse.json({ 
      message: "Blast queued", 
      processed: members.length,
      jobId: blastJob.id
    });
  } catch (e: any) {
    console.error("Blast API error", e);
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 });
  }
}