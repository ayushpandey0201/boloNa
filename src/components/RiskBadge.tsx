const STYLES: Record<string, { cls: string; label: string }> = {
  emergency: { cls: "bg-red-100 text-red-800 ring-red-300", label: "🔴 Emergency" },
  urgent: { cls: "bg-orange-100 text-orange-800 ring-orange-300", label: "🟠 Urgent" },
  routine: { cls: "bg-green-100 text-green-800 ring-green-300", label: "🟢 Routine" },
};

export function RiskBadge({ risk }: { risk?: string | null }) {
  const s = (risk && STYLES[risk]) || { cls: "bg-stone-100 text-stone-600 ring-stone-300", label: "⚪ Not assessed" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${s.cls}`}>{s.label}</span>;
}
