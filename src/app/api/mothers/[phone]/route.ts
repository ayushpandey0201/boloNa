import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { computeStage } from "@/lib/context";

export const dynamic = "force-dynamic";

/** GET /api/mothers/:phone — profile + call timeline. 404 for unknown callers. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ phone: string }> }) {
  const phone = normalizePhone(decodeURIComponent((await params).phone));
  if (!phone) return NextResponse.json({ error: "invalid phone" }, { status: 400 });
  const mother = await db.mother.findUnique({
    where: { phone },
    include: { calls: { orderBy: { startedAt: "desc" }, omit: { rawPayload: true } } },
  });
  if (!mother) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ...mother, stage: computeStage(mother) });
}
