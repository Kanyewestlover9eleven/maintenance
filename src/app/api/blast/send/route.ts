// app/api/blast/send/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';

export const runtime = "nodejs";
const prisma = new PrismaClient();

type BlastInput = { 
  subject: string; 
  body: string;
  recipientType: "all" | "filtered";
  filters?: any[];
};

export async function POST(request: NextRequest) {
  const url = process.env.N8N_BLAST_WEBHOOK_URL;
  const secret = process.env.N8N_SHARED_SECRET;
  const from = process.env.BLAST_FROM_EMAIL || "campaign@dayakchambers.org";

  try {
    const { subject, body, recipientType, filters }: BlastInput = await request.json();

    if (!subject?.trim()) throw new Error("Subject required");
    if (!body?.trim()) throw new Error("Message required");
    if (!url) throw new Error("Missing N8N_WEBHOOK_URL");
    if (!secret) throw new Error("Missing N8N_SHARED_SECRET");

    // Build where clause for recipients
    const where: any = { status: { not: 'DECEASED' } }; // Exclude deceased members
    
    if (recipientType === 'filtered' && filters && Array.isArray(filters)) {
      filters.forEach(filter => {
        const { field, operator, value } = filter;
        if (!field || !value) return;
        
        switch (operator) {
          case 'equals':
            where[field] = value;
            break;
          case 'contains':
            where[field] = { contains: value, mode: 'insensitive' };
            break;
          case 'startsWith':
            where[field] = { startsWith: value, mode: 'insensitive' };
            break;
          case 'endsWith':
            where[field] = { endsWith: value, mode: 'insensitive' };
            break;
          case 'notEquals':
            where[field] = { not: value };
            break;
        }
      });
    }
    
    // Only include members with email addresses
    where.addressEmail = { not: null };
    
    // Get matching members with email addresses
    const recipients = await prisma.contractor.findMany({
      where,
      select: {
        id: true,
        name: true,
        addressEmail: true,
      },
    });
    
    // Create blast job record
    const blastJob = await prisma.blastJob.create({
      data: {
        subject,
        emailBody: body,
        filters: filters,
        total: recipients.length,
        status: 'QUEUED',
      },
    });

    // Prepare payload for n8n with recipient list
    const payload = { 
      from, 
      subject, 
      text: body,
      recipients: recipients.map(member => ({
        id: member.id,
        name: member.name,
        email: member.addressEmail
      }))
    };

    // Send to n8n
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // must match your n8n IF node key: x-shared-secret
        "x-shared-secret": secret,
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
      console.error("n8n responded not-ok", { status: res.status, data });
      // Update blast job status to failed
      await prisma.blastJob.update({
        where: { id: blastJob.id },
        data: { status: 'FAILED' }
      });
      // Forward n8n's status instead of masking as 500
      return NextResponse.json(
        { error: data?.message || data?.error || data?.raw || "n8n error" },
        { status: res.status }
      );
    }

    return NextResponse.json({ 
      message: "Blast queued", 
      processed: recipients.length,
      n8nResponse: data,
      jobId: blastJob.id
    });
  } catch (e: any) {
    console.error("Blast API error", e);
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 });
  }
}