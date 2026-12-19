import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

const DAY = 24 * 3600 * 1000;

/** P1 custom function: the agent calls this mid-call when it learns the caller's name / months / due date / birth. */
export async function POST(req: NextRequest) {
  const secret = process.env.BOLNA_WEBHOOK_SECRET;
  if (secret && req.headers.get("x-webhook-secret") !== secret) return NextResponse.json({ ok: false }, { status: 401 });

  const b = await req.json().catch(() => ({}));
  const phone = normalizePhone(b.caller_phone);
  if (!phone) return NextResponse.json({ ok: false, message: "caller_phone missing" });

  const data: Record<string, unknown> = {};
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (name && !name.includes("%(")) data.name = name.slice(0, 40);
  const months = Number(b.months_pregnant);
  if (Number.isFinite(months) && months > 0 && months <= 10) data.lmpDate = new Date(Date.now() - months * 30.4 * DAY);
  const due = Date.parse(String(b.due_date ?? ""));
  if (!Number.isNaN(due)) data.dueDate = new Date(due);
  const born = b.baby_born === true || String(b.baby_born).toLowerCase() === "true";
  if (born) {
    const ageDays = Number(b.baby_age_days);
    data.deliveryDate = new Date(Date.now() - (Number.isFinite(ageDays) && ageDays >= 0 ? ageDays : 0) * DAY);
  }

  await db.mother.upsert({ where: { phone }, update: data, create: { phone, ...data } });
  return NextResponse.json({ ok: true, message: "Saved" });
}
