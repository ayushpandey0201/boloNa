import type { CallLog, Mother } from "@prisma/client";

const DAY = 24 * 60 * 60 * 1000;

export type StageInfo = { label: string; weeks: number | null; trimester: number | null; babyDays: number | null };

/** PRD 9.3 — derive pregnancy week / baby age from stored dates. */
export function computeStage(m: Pick<Mother, "lmpDate" | "dueDate" | "deliveryDate">, now = new Date()): StageInfo {
  if (m.deliveryDate) {
    const days = Math.max(0, Math.floor((now.getTime() - m.deliveryDate.getTime()) / DAY));
    return { label: `Baby born, ${days} days old`, weeks: null, trimester: null, babyDays: days };
  }
  let weeks: number | null = null;
  if (m.lmpDate) weeks = Math.floor((now.getTime() - m.lmpDate.getTime()) / DAY / 7);
  else if (m.dueDate) weeks = Math.round(40 - (m.dueDate.getTime() - now.getTime()) / DAY / 7);
  if (weeks === null || weeks < 0 || weeks > 45) return { label: "unknown", weeks: null, trimester: null, babyDays: null };
  const trimester = weeks <= 13 ? 1 : weeks <= 27 ? 2 : 3;
  const ord = ["", "1st", "2nd", "3rd"][trimester];
  return { label: `Pregnant, about ${weeks} weeks (${ord} trimester)`, weeks, trimester, babyDays: null };
}

function fmtDate(d: Date) {
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

/** Up to the last 5 completed calls, most recent first, kept under ~2 KB. */
export function buildHistory(calls: CallLog[]): string {
  const done = calls.filter((c) => c.status === "completed" && (c.summary || c.symptoms || c.adviceGiven)).slice(0, 5);
  if (done.length === 0) return "No previous calls.";
  const lines = done.map((c) => {
    const parts = [
      c.summary ? c.summary.replace(/\s+/g, " ").trim().slice(0, 280) : null,
      c.symptoms ? `Symptoms: ${c.symptoms}` : null,
      c.adviceGiven ? `Advice: ${c.adviceGiven}` : null,
      c.riskLevel ? `Risk: ${c.riskLevel}` : null,
    ].filter(Boolean);
    return `- ${fmtDate(c.startedAt)}: ${parts.join(" | ")}`;
  });
  let out = lines.join("\n");
  while (out.length > 2000 && lines.length > 1) {
    lines.pop();
    out = lines.join("\n");
  }
  return out;
}

/** PRD 8.4 — variables injected into the Bolna prompt/welcome message. */
export function buildUserData(mother: Mother, calls: CallLog[]) {
  const returning = calls.some((c) => c.status === "completed");
  const name = mother.name?.trim();
  return {
    caller_phone: mother.phone,
    name: name || "behen",
    is_returning: returning ? "yes" : "no",
    stage_info: computeStage(mother).label,
    history: buildHistory(calls),
    // Used inside the agent's welcome message: "नमस्ते{greet_name}! उम्मीद है आप ठीक हैं। {followup}मैं आपकी मदद के लिए हूँ…"
    // Unresolved single-brace variables render empty, so calls without user_data get the plain greeting.
    greet_name: returning && name ? ` ${name} जी` : "",
    followup: returning ? "पिछली बार आपने जो तकलीफ़ बताई थी, उम्मीद है अब आप बेहतर हैं। " : "",
  };
}
