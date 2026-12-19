import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/calls/:id — the browser saves the live transcript when the call ends,
 * so the diary shows something even before Bolna's summary arrives.
 * Body: { transcript: string, durationSec?: number }
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const call = await db.callLog.findUnique({ where: { id } });
  if (!call) return NextResponse.json({ error: "not found" }, { status: 404 });
  await db.callLog.update({
    where: { id },
    data: {
      transcript: call.transcript || (typeof body.transcript === "string" ? body.transcript.slice(0, 100_000) : null),
      durationSec: call.durationSec ?? (Number.isFinite(body.durationSec) ? Math.round(body.durationSec) : null),
    },
  });
  return NextResponse.json({ ok: true });
}
