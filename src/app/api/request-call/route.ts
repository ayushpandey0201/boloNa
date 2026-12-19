import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { buildUserData } from "@/lib/context";
import { placeOutboundCall } from "@/lib/bolna";

export const dynamic = "force-dynamic";

/** Hour (0-23) of a Date in India Standard Time. */
function istHour(d: Date) {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(d));
}

/**
 * POST /api/request-call — the agent phones the caller, now or at a scheduled time.
 * Body: { phone, scheduledAt?: ISO string }
 * The caller's memory is sent as user_data, exactly like a web call.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const phone = normalizePhone(body.phone);
  if (!phone) return NextResponse.json({ error: "A valid phone number is required." }, { status: 400 });

  let scheduled: Date | null = null;
  if (body.scheduledAt) {
    scheduled = new Date(body.scheduledAt);
    if (Number.isNaN(scheduled.getTime())) return NextResponse.json({ error: "Invalid date/time." }, { status: 400 });
    if (scheduled.getTime() < Date.now() + 60_000) return NextResponse.json({ error: "Pick a time at least 1 minute from now." }, { status: 400 });
    if (scheduled.getTime() > Date.now() + 30 * 24 * 3600_000) return NextResponse.json({ error: "Pick a time within the next 30 days." }, { status: 400 });
  }
  const when = scheduled ?? new Date();
  const h = istHour(when);
  if (h < 9 || h >= 21) return NextResponse.json({ error: "Calls can only be placed between 9 AM and 9 PM IST." }, { status: 400 });

  const mother = await db.mother.upsert({ where: { phone }, update: {}, create: { phone } });
  const calls = await db.callLog.findMany({ where: { motherId: mother.id }, orderBy: { startedAt: "desc" }, take: 10 });
  const userData = buildUserData(mother, calls);

  // Bolna wants ISO 8601 with a timezone offset; send IST (+05:30).
  const scheduledAt = scheduled
    ? new Date(scheduled.getTime() + 5.5 * 3600_000).toISOString().replace("Z", "+05:30").replace(/\.\d{3}/, ".000")
    : undefined;

  let res;
  try {
    res = await placeOutboundCall(phone, userData, scheduledAt);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  if (res.status >= 400) {
    const msg = res.json?.message || `Bolna error ${res.status}`;
    const hint = /verified/i.test(msg)
      ? " Verify this number once in the Bolna dashboard (agent → Get a call from agent → Send code)."
      : "";
    return NextResponse.json({ error: msg + hint }, { status: res.status });
  }

  const executionId = res.json.execution_id ?? null;
  await db.callLog.create({
    data: { motherId: mother.id, executionId, status: "pending", startedAt: when },
  });
  return NextResponse.json({ ok: true, executionId, scheduled: !!scheduled, at: when.toISOString() });
}
