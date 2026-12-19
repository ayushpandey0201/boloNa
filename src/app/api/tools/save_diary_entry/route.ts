import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

/** P1 custom function: the agent saves a symptom note mid-call. */
export async function POST(req: NextRequest) {
  const secret = process.env.BOLNA_WEBHOOK_SECRET;
  if (secret && req.headers.get("x-webhook-secret") !== secret) return NextResponse.json({ ok: false }, { status: 401 });

  const b = await req.json().catch(() => ({}));
  const phone = normalizePhone(b.caller_phone);
  if (!phone || !b.symptom) return NextResponse.json({ ok: false, message: "caller_phone and symptom required" });

  const mother = await db.mother.upsert({ where: { phone }, update: {}, create: { phone } });
  const notes: unknown[] = mother.notes ? JSON.parse(mother.notes) : [];
  notes.push({ at: new Date().toISOString(), symptom: String(b.symptom).slice(0, 200), severity: String(b.severity ?? "").slice(0, 30) });
  await db.mother.update({ where: { id: mother.id }, data: { notes: JSON.stringify(notes.slice(-50)) } });
  return NextResponse.json({ ok: true });
}
