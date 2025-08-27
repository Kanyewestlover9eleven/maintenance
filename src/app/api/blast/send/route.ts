// app/api/blast/send/route.ts
import { NextResponse } from "next/server";
export const runtime = "nodejs";

type BlastInput = { subject: string; body: string };

export async function POST(req: Request) {
  const url = process.env.N8N_WEBHOOK_URL;
  const secret = process.env.N8N_SHARED_SECRET;
  const from = process.env.BLAST_FROM_EMAIL || "campaign@dayakchambers.org";

  try {
    const { subject, body } = (await req.json()) as BlastInput;

    if (!subject?.trim()) throw new Error("Subject required");
    if (!body?.trim()) throw new Error("Message required");
    if (!url) throw new Error("Missing N8N_WEBHOOK_URL");
    if (!secret) throw new Error("Missing N8N_SHARED_SECRET");

    const payload = { from, subject, text: body };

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
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    if (!res.ok) {
      console.error("n8n responded not-ok", { status: res.status, data });
      // Forward n8n's status instead of masking as 500
      return NextResponse.json(
        { error: data?.message || data?.error || data?.raw || "n8n error" },
        { status: res.status }
      );
    }

    return NextResponse.json({ message: "Blast queued", n8nResponse: data });
  } catch (e: any) {
    console.error("Blast API error", e);
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 });
  }
}
