"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiskBadge } from "./RiskBadge";

type Row = {
  phone: string;
  name: string | null;
  latestRisk: string | null;
  stage: string;
  lastCallAt: string | null;
  lastSummary: string | null;
  callCount: number;
};

export default function AshaDashboard() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function load(withSync = false) {
    setBusy(true);
    if (withSync) await fetch("/api/sync", { method: "POST" }).catch(() => {});
    const r = await fetch("/api/mothers", { cache: "no-store" });
    setRows(r.ok ? await r.json() : []);
    setBusy(false);
  }

  useEffect(() => {
    load(true);
  }, []);

  const counts = (rows ?? []).reduce<Record<string, number>>((a, r) => ((a[r.latestRisk ?? "none"] = (a[r.latestRisk ?? "none"] ?? 0) + 1), a), {});

  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-rose-800">ASHA dashboard</h1>
          <p className="text-sm text-stone-600">Mothers who called the helpline, most at-risk first.</p>
        </div>
        <button onClick={() => load(true)} disabled={busy} className="rounded-full bg-rose-600 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? "Refreshing…" : "↻ Refresh"}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-red-50 p-3 ring-1 ring-red-200">
          <div className="text-2xl font-bold text-red-700">{counts.emergency ?? 0}</div>
          <div className="text-xs text-red-800">🔴 Emergency</div>
        </div>
        <div className="rounded-xl bg-orange-50 p-3 ring-1 ring-orange-200">
          <div className="text-2xl font-bold text-orange-700">{counts.urgent ?? 0}</div>
          <div className="text-xs text-orange-800">🟠 Urgent</div>
        </div>
        <div className="rounded-xl bg-green-50 p-3 ring-1 ring-green-200">
          <div className="text-2xl font-bold text-green-700">{counts.routine ?? 0}</div>
          <div className="text-xs text-green-800">🟢 Routine</div>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="bg-rose-50 text-rose-900">
            <tr>
              <th className="p-3">Mother</th>
              <th className="p-3">Stage</th>
              <th className="p-3">Risk</th>
              <th className="p-3">Last call</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows === null && (
              <tr>
                <td colSpan={5} className="p-4 text-center text-stone-500">
                  Loading…
                </td>
              </tr>
            )}
            {rows?.length === 0 && (
              <tr>
                <td colSpan={5} className="p-4 text-center text-stone-500">
                  No calls yet.
                </td>
              </tr>
            )}
            {rows?.map((r) => (
              <tr key={r.phone} className={`border-t ${r.latestRisk === "emergency" ? "bg-red-50" : ""}`}>
                <td className="p-3">
                  <div className="font-semibold">{r.name || "Unknown"}</div>
                  <div className="text-xs text-stone-500">{r.phone}</div>
                </td>
                <td className="p-3 text-stone-600">{r.stage}</td>
                <td className="p-3">
                  <RiskBadge risk={r.latestRisk} />
                </td>
                <td className="max-w-xs p-3 text-stone-600">
                  {r.lastCallAt ? new Date(r.lastCallAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "—"}
                  {r.lastSummary && <div className="mt-1 line-clamp-2 text-xs">{r.lastSummary}</div>}
                </td>
                <td className="p-3">
                  <Link href={`/diary/${r.phone.replace("+", "")}`} className="text-rose-700 underline">
                    Diary ({r.callCount})
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
