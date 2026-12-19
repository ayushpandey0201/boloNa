import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { applyExecution, getExecution, listRecentExecutions } from "@/lib/bolna";

export const dynamic = "force-dynamic";

/**
 * POST /api/sync — polling fallback for when Bolna can't reach our webhook.
 * For each pending call we know the execution id (the web-call run_id), so fetch it directly.
 * Calls without an id are matched against the agent's recent executions.
 */
export async function POST() {
  const pending = await db.callLog.findMany({
    where: { status: "pending", startedAt: { gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) } },
    orderBy: { startedAt: "desc" },
    take: 25,
  });
  const results: string[] = [];
  try {
    for (const c of pending.filter((p) => p.executionId)) {
      const ex = await getExecution(c.executionId!);
      results.push(ex ? `${c.executionId}: ${await applyExecution(ex)}` : `${c.executionId}: not found yet`);
    }
    if (pending.some((p) => !p.executionId)) {
      for (const ex of await listRecentExecutions()) {
        const known = await db.callLog.findUnique({ where: { executionId: ex.id } });
        if (known && known.status !== "pending") continue;
        const full = (await getExecution(ex.id)) ?? ex;
        results.push(`${ex.id}: ${await applyExecution(full)}`);
      }
    }
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message, results }, { status: 500 });
  }
  return NextResponse.json({ ok: true, pending: pending.length, results });
}
