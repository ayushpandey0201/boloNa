import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { buildUserData } from "@/lib/context";
import { mintWebCallSession } from "@/lib/bolna";

export const dynamic = "force-dynamic";

/**
 * POST /api/session — mint a Bolna web-call session for a caller.
 * Body: { phone, language? } (also accepts { user_data: { phone, language } } as sent by the SDK's sessionUrl mode).
 * Returns Bolna's session JSON unchanged, plus header x-call-log-id.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const src = { ...(body?.user_data ?? {}), ...body };
  const phone = normalizePhone(src.phone ?? src.caller_phone);
  const language = src.language === "en" ? "en" : "hi";
  if (!phone) return NextResponse.json({ error: "A valid phone number is required" }, { status: 400 });

  const mother = await db.mother.upsert({
    where: { phone },
    update: { language },
    create: { phone, language },
  });
  const calls = await db.callLog.findMany({ where: { motherId: mother.id }, orderBy: { startedAt: "desc" }, take: 10 });
  const userData = buildUserData(mother, calls);

  let minted;
  try {
    minted = await mintWebCallSession(userData, language);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  if (minted.status >= 400) return NextResponse.json(minted.json, { status: minted.status });

  const runId = (minted.json as { run_id?: string })?.run_id ?? null;
  const call = await db.callLog.create({
    data: { motherId: mother.id, executionId: runId, status: "pending" },
  });

  return NextResponse.json(minted.json, { status: 200, headers: { "x-call-log-id": call.id } });
}
