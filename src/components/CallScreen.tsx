"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { BolnaWebCall as BolnaWebCallT, CallState, TranscriptLine } from "@bolna/web-call";

type Profile = { name: string | null; stage: { label: string }; calls: { startedAt: string; status: string }[]; latestRisk: string | null };

const ERRORS: Record<string, string> = {
  at_capacity: "Lines are busy, please try again in a minute.",
  microphone_denied: "Microphone permission was denied. Allow the mic in your browser and try again.",
  autoplay_blocked: "Your browser blocked audio. Tap Call again.",
  already_active: "A call is already in progress.",
  mint_failed: "Could not start the call (session error). Check the server's Bolna API key / agent id.",
  connect_failed: "Could not connect the call. Check your network and try again.",
  call_rejected: "The call was rejected. Please try again.",
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

function daysAgo(iso: string) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
}

export default function CallScreen() {
  const [phone, setPhone] = useState("");
  const [lang, setLang] = useState<"hi" | "en">("hi");
  const [state, setState] = useState<CallState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [lastPhone, setLastPhone] = useState<string | null>(null);
  const [scheduleAt, setScheduleAt] = useState("");
  const [reqBusy, setReqBusy] = useState(false);
  const [reqMsg, setReqMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function requestCall(schedule: boolean) {
    setReqMsg(null);
    if (schedule && !scheduleAt) return setReqMsg({ ok: false, text: "Pick a date and time first." });
    setReqBusy(true);
    try {
      const r = await fetch("/api/request-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits, scheduledAt: schedule ? new Date(scheduleAt).toISOString() : undefined }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return setReqMsg({ ok: false, text: j.error || `Error ${r.status}` });
      const when = new Date(j.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
      setReqMsg({ ok: true, text: schedule ? `📅 Call scheduled for ${when}. Your phone will ring then.` : "📲 Calling your phone now. Pick up!" });
      lookup();
    } finally {
      setReqBusy(false);
    }
  }

  const callRef = useRef<BolnaWebCallT | null>(null);
  const callLogId = useRef<string | null>(null);
  const startedAt = useRef<number | null>(null);

  const digits = phone.replace(/\D/g, "");
  const validPhone = digits.length >= 10;
  const inCall = state === "connecting" || state === "ringing" || state === "active";

  const lookup = useCallback(async () => {
    if (!validPhone) return setProfile(null);
    const r = await fetch(`/api/mothers/${encodeURIComponent(digits)}`);
    setProfile(r.ok ? await r.json() : null);
  }, [digits, validPhone]);

  useEffect(() => {
    const t = setTimeout(lookup, 400);
    return () => clearTimeout(t);
  }, [lookup]);

  useEffect(() => {
    if (state !== "active") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  useEffect(() => () => void callRef.current?.stop(), []);

  async function saveTranscript(call: BolnaWebCallT) {
    if (!callLogId.current) return;
    const text = call
      .getTranscript()
      .map((l) => `${l.role}: ${l.text}`)
      .join("\n");
    const durationSec = startedAt.current ? (Date.now() - startedAt.current) / 1000 : undefined;
    await fetch(`/api/calls/${callLogId.current}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript: text, durationSec }),
    }).catch(() => {});
  }

  async function startCall() {
    setError(null);
    setLines([]);
    setSeconds(0);
    callLogId.current = null;
    startedAt.current = null;
    const { BolnaWebCall } = await import("@bolna/web-call");
    const call = new BolnaWebCall({
      transcript: "final",
      getSession: async () => {
        const r = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: digits, language: lang }),
        });
        const j = await r.json();
        if (!r.ok) throw new Error(j?.error || j?.message || `Session error ${r.status}`);
        callLogId.current = r.headers.get("x-call-log-id");
        return j;
      },
    });
    callRef.current = call;
    call.on("state-change", (s) => setState(s));
    call.on("call-start", () => {
      startedAt.current = Date.now();
    });
    call.on("transcript", () => setLines([...call.getTranscript()]));
    call.on("volume-level", (v) => setLevel(v));
    call.on("error", (e) => setError(ERRORS[e.code] ? `${ERRORS[e.code]}${e.scope === "not_enabled" ? " (Web calling is not enabled on this Bolna account.)" : ""}` : e.message));
    call.on("call-end", async ({ reason }) => {
      setLevel(0);
      if (reason === "failed") setError((p) => p ?? "The call ended unexpectedly.");
      setLastPhone(digits);
      await saveTranscript(call);
      // Ask the server to pull Bolna's summary/extractions (polling fallback; webhook may also arrive).
      setTimeout(() => fetch("/api/sync", { method: "POST" }).catch(() => {}), 8000);
    });
    try {
      await call.start();
    } catch (e) {
      setError((p) => p ?? (e as Error).message);
      setState("idle");
    }
  }

  async function endCall() {
    await callRef.current?.stop();
  }

  const returning = profile && profile.calls.some((c) => c.status === "completed");
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-sm">
      {/* "Keypad phone" card */}
      <div className="rounded-[2.5rem] border-4 border-stone-700 bg-stone-800 p-4 shadow-2xl">
        <div className="rounded-2xl bg-lime-100 p-4 font-mono text-stone-800 shadow-inner">
          <div className="flex items-center justify-between text-xs">
            <span>📶 Bolona-Sunona</span>
            <span>{inCall ? (state === "active" ? `${mm}:${ss}` : "Connecting…") : "🔋"}</span>
          </div>
          <input
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s]/g, "").slice(0, 16))}
            placeholder="Enter your number"
            disabled={inCall}
            aria-label="Your phone number"
            className="mt-3 w-full bg-transparent text-center text-2xl tracking-widest outline-none placeholder:text-base placeholder:tracking-normal placeholder:text-stone-500"
          />
          <div className="mt-2 min-h-10 text-center text-xs">
            {inCall && state !== "active" && <span>Connecting…</span>}
            {state === "active" && <span>📞 Connected · just talk</span>}
            {!inCall && returning && profile && (
              <span className="rounded bg-rose-200 px-2 py-1 text-rose-900">
                Welcome back {profile.name || "behen"} · {profile.stage.label !== "unknown" ? profile.stage.label.replace("Pregnant, about ", "") : "stage unknown"} · last call{" "}
                {daysAgo(profile.calls[0].startedAt)}
              </span>
            )}
            {!inCall && validPhone && !returning && <span>New caller 🌸</span>}
          </div>
        </div>

        {/* Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {KEYS.map((k) => (
            <button
              key={k}
              type="button"
              disabled={inCall}
              onClick={() => setPhone((p) => (p + k).slice(0, 16))}
              className="rounded-xl bg-stone-600 py-2 text-lg font-semibold text-white active:bg-stone-500 disabled:opacity-50"
            >
              {k}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={inCall}
            onClick={() => setPhone((p) => p.slice(0, -1))}
            className="rounded-xl bg-stone-600 px-3 py-2 text-sm text-white disabled:opacity-50"
          >
            ⌫
          </button>
          <div className="flex overflow-hidden rounded-xl text-sm" role="group" aria-label="Language">
            {(["hi", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                disabled={inCall}
                onClick={() => setLang(l)}
                className={`px-3 py-2 ${lang === l ? "bg-rose-500 text-white" : "bg-stone-600 text-stone-200"}`}
              >
                {l === "hi" ? "हिंदी" : "English"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-center">
          {!inCall ? (
            <button
              type="button"
              onClick={startCall}
              disabled={!validPhone}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-green-600 text-3xl text-white shadow-lg transition hover:bg-green-500 disabled:bg-stone-500"
              aria-label="Call"
            >
              📞
            </button>
          ) : (
            <button
              type="button"
              onClick={endCall}
              className={`flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-3xl text-white shadow-lg ${state === "active" ? "pulse-ring" : ""}`}
              style={{ transform: `scale(${1 + Math.min(level, 1) * 0.12})` }}
              aria-label="End call"
            >
              ✖
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-sm font-semibold text-white">{inCall ? "End call" : "Call"}</p>
        <p className="mt-1 text-center text-xs text-stone-300">Once connected, the helpline greets you warmly. Then just talk.</p>
      </div>

      {/* Phone call options: the agent calls the mother's phone, now or later */}
      <div className="mt-5 rounded-2xl bg-white/80 p-4 shadow">
        <h3 className="text-sm font-semibold text-rose-800">Prefer a phone call?</h3>
        <p className="mt-1 text-xs text-stone-600">The helpline will call the number above on your phone (9 AM – 9 PM).</p>
        <button
          type="button"
          onClick={() => requestCall(false)}
          disabled={!validPhone || reqBusy || inCall}
          className="mt-3 w-full rounded-xl bg-rose-600 py-2.5 font-semibold text-white shadow hover:bg-rose-500 disabled:bg-stone-400"
        >
          📲 Request a call now
        </button>
        <div className="mt-3 flex gap-2">
          <input
            type="datetime-local"
            value={scheduleAt}
            onChange={(e) => setScheduleAt(e.target.value)}
            aria-label="Schedule date and time"
            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => requestCall(true)}
            disabled={!validPhone || reqBusy || inCall}
            className="rounded-xl bg-stone-700 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-600 disabled:bg-stone-400"
          >
            📅 Schedule
          </button>
        </div>
        {reqMsg && (
          <p className={`mt-3 rounded-lg p-2 text-sm ${reqMsg.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>{reqMsg.text}</p>
        )}
      </div>

      {error && <div className="mt-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

      {(lines.length > 0 || state === "active") && (
        <div className="mt-5 rounded-2xl bg-white/80 p-4 shadow">
          <h3 className="mb-2 text-sm font-semibold text-rose-800">Live conversation</h3>
          <div className="max-h-64 space-y-2 overflow-y-auto text-sm">
            {lines.length === 0 && <p className="text-stone-500">Listening…</p>}
            {lines.map((l) => (
              <p key={l.id} className={l.role === "assistant" ? "text-rose-900" : "text-stone-700"}>
                <b>{l.role === "assistant" ? "Helpline" : "You"}:</b> {l.text}
              </p>
            ))}
          </div>
        </div>
      )}

      {state === "ended" && lastPhone && (
        <div className="mt-5 text-center">
          <Link href={`/diary/${lastPhone}`} className="inline-block rounded-full bg-rose-600 px-5 py-2 font-semibold text-white shadow hover:bg-rose-500">
            📖 View diary
          </Link>
          <p className="mt-2 text-xs text-stone-500">The call summary and risk level appear in the diary a few seconds after the call.</p>
        </div>
      )}

      {!inCall && validPhone && profile && state !== "ended" && (
        <p className="mt-4 text-center text-sm">
          <Link href={`/diary/${digits}`} className="text-rose-700 underline">
            Open pregnancy diary
          </Link>
        </p>
      )}
    </div>
  );
}
