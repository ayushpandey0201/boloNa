import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeStage } from "@/lib/context";

export const dynamic = "force-dynamic";

const RANK: Record<string, number> = { emergency: 0, urgent: 1, routine: 2 };

/** GET /api/mothers — ASHA dashboard list, sorted by risk then recency. */
export async function GET() {
  const mothers = await db.mother.findMany({
    include: { calls: { orderBy: { startedAt: "desc" }, take: 1, select: { startedAt: true, summary: true, riskLevel: true } }, _count: { select: { calls: true } } },
  });
  const rows = mothers
    .map((m) => ({
      phone: m.phone,
      name: m.name,
      latestRisk: m.latestRisk,
      stage: computeStage(m).label,
      lastCallAt: m.calls[0]?.startedAt ?? null,
      lastSummary: m.calls[0]?.summary ?? null,
      callCount: m._count.calls,
    }))
    .sort((a, b) => {
      const r = (RANK[a.latestRisk ?? ""] ?? 3) - (RANK[b.latestRisk ?? ""] ?? 3);
      if (r !== 0) return r;
      return (b.lastCallAt?.getTime() ?? 0) - (a.lastCallAt?.getTime() ?? 0);
    });
  return NextResponse.json(rows);
}
