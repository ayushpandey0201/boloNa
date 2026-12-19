import { db } from "./db";
import { normalizePhone } from "./phone";

const API = process.env.BOLNA_API_BASE || "https://api.bolna.ai";

function key() {
  const k = process.env.BOLNA_API_KEY;
  if (!k) throw new Error("BOLNA_API_KEY is not set");
  return k;
}

function agentId() {
  const a = process.env.BOLNA_AGENT_ID;
  if (!a) throw new Error("BOLNA_AGENT_ID is not set");
  return a;
}

/**
 * Mint a single-use web-call session (TTL ~120 s).
 * The docs use /web-call/session; the SDK's type comments mention /web-call/freeswitch-session.
 * We try the configured/default path first and fall back to the other on 404.
 */
export async function mintWebCallSession(userData: Record<string, unknown>, language?: string) {
  const body: Record<string, unknown> = { agent_id: agentId(), user_data: userData };
  if (language && process.env.BOLNA_MULTILINGUAL === "true") body.agent_data = { language };

  const primary = process.env.BOLNA_SESSION_PATH || "/web-call/session";
  const paths = [primary, primary === "/web-call/session" ? "/web-call/freeswitch-session" : "/web-call/session"];

  let last: { status: number; json: unknown } | null = null;
  for (const p of paths) {
    const r = await fetch(`${API}${p}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const json = await r.json().catch(() => ({ error: `Non-JSON response (${r.status})` }));
    last = { status: r.status, json };
    if (r.status !== 404) break;
  }
  return last!;
}

/**
 * Ask the agent to phone the caller (now, or at `scheduledAt` ISO time with offset).
 * Trial Bolna accounts can only call numbers verified with an SMS code in the dashboard.
 */
export async function placeOutboundCall(phone: string, userData: Record<string, unknown>, scheduledAt?: string) {
  const body: Record<string, unknown> = { agent_id: agentId(), recipient_phone_number: phone, user_data: userData };
  if (scheduledAt) body.scheduled_at = scheduledAt;
  const r = await fetch(`${API}/call`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await r.json().catch(() => ({}))) as { execution_id?: string; status?: string; message?: string };
  return { status: r.status, json };
}

export async function getExecution(id: string) {
  const r = await fetch(`${API}/executions/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${key()}` },
    cache: "no-store",
  });
  if (!r.ok) return null;
  return (await r.json()) as BolnaExecution;
}

/** List recent executions for the agent (max 7-day window, page_size ≤ 50). */
export async function listRecentExecutions(days = 2) {
  const to = new Date();
  const from = new Date(to.getTime() - Math.min(days, 7) * 24 * 3600 * 1000);
  const qs = new URLSearchParams({ page_number: "1", page_size: "50", from: from.toISOString(), to: to.toISOString() });
  const r = await fetch(`${API}/v2/agent/${agentId()}/executions?${qs}`, {
    headers: { Authorization: `Bearer ${key()}` },
    cache: "no-store",
  });
  if (!r.ok) return [];
  const j = await r.json();
  return (Array.isArray(j?.data) ? j.data : Array.isArray(j) ? j : []) as BolnaExecution[];
}

export type BolnaExecution = {
  id: string;
  status?: string;
  transcript?: string | null;
  summary?: string | null;
  extracted_data?: unknown;
  conversation_duration?: number | null;
  created_at?: string;
  context_details?: { recipient_data?: Record<string, unknown> | null; recipient_phone_number?: string | null } | null;
  [k: string]: unknown;
};

/**
 * Find a value for `name` anywhere in Bolna's nested extracted_data
 * (Category → Extraction → { subjective, objective, ... }) or a flat object.
 */
export function pick(extracted: unknown, name: string): string | null {
  if (!extracted || typeof extracted !== "object") return null;
  const target = name.toLowerCase().replace(/[\s_-]/g, "");
  const norm = (k: string) => k.toLowerCase().replace(/[\s_-]/g, "");
  const valueOf = (v: unknown): string | null => {
    if (v === null || v === undefined) return null;
    if (typeof v === "string") return v.trim() || null;
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (typeof v === "object") {
      const o = v as Record<string, unknown>;
      for (const f of ["subjective", "objective", "value", "answer"]) {
        const s = valueOf(o[f]);
        if (s) return s;
      }
    }
    return null;
  };
  const stack: unknown[] = [extracted];
  while (stack.length) {
    const cur = stack.pop();
    if (!cur || typeof cur !== "object") continue;
    for (const [k, v] of Object.entries(cur as Record<string, unknown>)) {
      if (norm(k) === target) {
        const s = valueOf(v);
        if (s) return s;
      }
      if (v && typeof v === "object") stack.push(v);
    }
  }
  return null;
}

function normRisk(v: string | null): string | null {
  if (!v) return null;
  const s = v.toLowerCase();
  if (s.includes("emerg")) return "emergency";
  if (s.includes("urgent")) return "urgent";
  if (s.includes("routine") || s.includes("normal") || s.includes("low")) return "routine";
  return null;
}

function lenientDate(v: string | null): Date | null {
  if (!v) return null;
  const t = Date.parse(v);
  if (Number.isNaN(t)) return null;
  const d = new Date(t);
  return d.getFullYear() > 2000 && d.getFullYear() < 2100 ? d : null;
}

const TERMINAL = new Set(["completed", "no-answer", "busy", "failed", "canceled", "stopped", "error", "balance-low"]);

/**
 * Shared post-call handler (webhook + polling). Idempotent on execution id.
 * Returns what happened, for logging.
 */
export async function applyExecution(ex: BolnaExecution): Promise<string> {
  if (!ex?.id) return "no id";
  const status = String(ex.status || "");
  if (!TERMINAL.has(status)) return `ignored status ${status}`;

  // Match the call: by execution id (= session run_id, stored at mint time) → by caller_phone → latest pending.
  let call = await db.callLog.findUnique({ where: { executionId: ex.id } });
  if (!call) {
    const phone = normalizePhone(String(ex.context_details?.recipient_data?.caller_phone ?? ""));
    if (phone) {
      const mother = await db.mother.findUnique({ where: { phone } });
      if (mother)
        call = await db.callLog.findFirst({ where: { motherId: mother.id, status: "pending", executionId: null }, orderBy: { startedAt: "desc" } });
    }
  }
  if (!call) call = await db.callLog.findFirst({ where: { status: "pending", executionId: null }, orderBy: { startedAt: "desc" } });
  if (!call) return "no matching call";
  if (call.status === "completed" && call.summary) return "already processed";

  const ed = ex.extracted_data;
  const risk = normRisk(pick(ed, "risk_level"));
  const symptoms = pick(ed, "symptoms");
  const stage = pick(ed, "stage");
  const advice = pick(ed, "advice_given");
  const name = pick(ed, "caller_name");
  const dueOrLmp = pick(ed, "due_date_or_lmp");
  const summary = (typeof ex.summary === "string" && ex.summary.trim()) || pick(ed, "Call Summary");

  await db.callLog.update({
    where: { id: call.id },
    data: {
      executionId: ex.id,
      status: status === "completed" ? "completed" : "failed",
      durationSec: typeof ex.conversation_duration === "number" ? Math.round(ex.conversation_duration) : call.durationSec,
      summary: summary || call.summary,
      transcript: (typeof ex.transcript === "string" && ex.transcript) || call.transcript,
      riskLevel: risk ?? call.riskLevel,
      symptoms: symptoms ?? call.symptoms,
      stage: stage ?? call.stage,
      adviceGiven: advice ?? call.adviceGiven,
      rawPayload: JSON.stringify(ex).slice(0, 200_000),
    },
  });

  const mother = await db.mother.findUnique({ where: { id: call.motherId } });
  if (mother) {
    const upd: Record<string, unknown> = {};
    if (risk) upd.latestRisk = risk;
    if (name && !mother.name && name.length < 40) upd.name = name;
    const d = lenientDate(dueOrLmp);
    if (d && !mother.dueDate && !mother.lmpDate) {
      // A date in the future is a due date; in the past, an LMP.
      if (d.getTime() > Date.now()) upd.dueDate = d;
      else upd.lmpDate = d;
    }
    if ((stage === "postpartum" || stage === "newborn") && !mother.deliveryDate) {
      // We don't know the exact date; leave deliveryDate unset but keep the stage on the call.
    }
    if (Object.keys(upd).length) await db.mother.update({ where: { id: mother.id }, data: upd });
  }
  return `updated call ${call.id}`;
}
