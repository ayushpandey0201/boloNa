import { NextRequest, NextResponse } from "next/server";
import { applyExecution, type BolnaExecution } from "@/lib/bolna";

export const dynamic = "force-dynamic";

/** POST /api/webhook/bolna — Bolna execution updates (sent several times per call, same id). */
export async function POST(req: NextRequest) {
  const secret = process.env.BOLNA_WEBHOOK_SECRET;
  if (secret && req.headers.get("x-webhook-secret") !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const payload = (await req.json().catch(() => null)) as BolnaExecution | { data?: BolnaExecution } | null;
  const ex = (payload && "data" in payload && payload.data ? payload.data : payload) as BolnaExecution | null;
  try {
    const result = ex ? await applyExecution(ex) : "empty payload";
    console.log("[bolna webhook]", ex?.id, ex?.status, "→", result);
  } catch (e) {
    console.error("[bolna webhook] error", e);
  }
  return NextResponse.json({ ok: true });
}
