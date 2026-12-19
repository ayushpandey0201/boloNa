"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RiskBadge } from "./RiskBadge";

type Call = {
  id: string;
  status: string;
  startedAt: string;
  durationSec: number | null;
  summary: string | null;
  transcript: string | null;
  riskLevel: string | null;
  symptoms: string | null;
  stage: string | null;
  adviceGiven: string | null;
};
type Mother = { phone: string; name: string | null; latestRisk: string | null; stage: { label: string }; calls: Call[] };

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
}

export default function Diary({ phone }: { phone: string }) {
  const [mother, setMother] = useState<Mother | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch(`/api/mothers/${encodeURIComponent(phone)}`, { cache: "no-store" });
    if (r.status === 404) return setNotFound(true);
    if (r.ok) setMother(await r.json());
  }, [phone]);

  const sync = useCallback(async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const r = await fetch("/api/sync", { method: "POST" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setSyncMsg(`Sync failed: ${j.error ?? r.status}`);
    } finally {
      await load();
      setSyncing(false);
    }
  }, [load]);

  useEffect(() => {
    load().then(sync);
  }, [load, sync]);

  if (notFound)
    return (
      <div className="pt-10 text-center">
        <p>No diary yet for {phone}.</p>
        <Link href="/" className="text-rose-700 underline">
          Call Sakhi to start one
        </Link>
      </div>
    );
  if (!mother) return <p className="pt-10 text-center text-stone-500">Loading diary…</p>;

  return (
    <div className="pt-6">
      <div className="rounded-2xl bg-white/80 p-5 shadow">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-rose-800">📖 {mother.name || "Behen"}&apos;s pregnancy diary</h1>
            <p className="text-sm text-stone-600">
              {mother.phone} · {mother.stage.label}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <RiskBadge risk={mother.latestRisk} />
            <button onClick={sync} disabled={syncing} className="rounded-full bg-rose-600 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-60">
              {syncing ? "Refreshing…" : "↻ Refresh"}
            </button>
          </div>
        </div>
        {syncMsg && <p className="mt-2 text-xs text-red-700">{syncMsg}</p>}
      </div>

      <ol className="relative mt-6 space-y-5 border-l-2 border-rose-200 pl-6">
        {mother.calls.length === 0 && <p className="text-stone-500">No calls yet.</p>}
        {mother.calls.map((c) => (
          <li key={c.id} className="relative">
            <span className="absolute -left-[33px] top-1.5 h-4 w-4 rounded-full border-2 border-white bg-rose-400" />
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-stone-700">
                  {fmt(c.startedAt)}
                  {c.durationSec ? ` · ${Math.floor(c.durationSec / 60)}m ${c.durationSec % 60}s` : ""}
                </span>
                {c.status === "pending" ? (
                  <span className="text-xs text-stone-500">⏳ waiting for Sakhi&apos;s summary…</span>
                ) : (
                  <RiskBadge risk={c.riskLevel} />
                )}
              </div>
              {c.summary && <p className="mt-2 text-stone-800">{c.summary}</p>}
              <dl className="mt-2 space-y-1 text-sm">
                {c.symptoms && (
                  <div>
                    <dt className="inline font-semibold text-stone-600">Symptoms: </dt>
                    <dd className="inline">{c.symptoms}</dd>
                  </div>
                )}
                {c.adviceGiven && (
                  <div>
                    <dt className="inline font-semibold text-stone-600">Advice: </dt>
                    <dd className="inline">{c.adviceGiven}</dd>
                  </div>
                )}
                {c.stage && (
                  <div>
                    <dt className="inline font-semibold text-stone-600">Stage: </dt>
                    <dd className="inline">{c.stage.replace("_", " ")}</dd>
                  </div>
                )}
              </dl>
              {c.transcript && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-rose-700">Transcript</summary>
                  <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-stone-50 p-3 font-sans text-stone-700">{c.transcript}</pre>
                </details>
              )}
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-center">
        <Link href="/" className="text-rose-700 underline">
          ← Call Sakhi again
        </Link>
      </p>
    </div>
  );
}
