# Bolona-Sunona 🤰📞

**A pregnancy and newborn-care voice helpline for rural Indian mothers, built on [Bolna AI](https://bolna.ai).**

Built at the *Voice AI Mixer by WeMakeDevs × Bolna AI*, Bengaluru, 19 Dec 2026.

> A mother calls the helpline and is greeted warmly: *"Namaste! Umeed hai aap theek hain. Main aapki madad ke liye hoon…"* ("Namaste! I hope you're doing well. I'm here to help you…"). There's no bot name and no robotic introduction, only a warm voice that listens and replies in Hindi, Hinglish or English. It answers everyday doubts from a curated medical knowledge base, gently corrects harmful myths (honey or ghutti for newborns, throwing away colostrum), spots danger signs and urges her to go to hospital or call 108/102, and **remembers her** across calls, keeping a voice pregnancy diary.

## The problem

- Pregnant women in villages live far from doctors. ASHA workers are stretched thin.
- Most families have a **keypad phone, not a smartphone**, and many mothers can't read well. Apps and chatbots don't reach them. **A phone call in their own language does.**
- Harmful practices persist (honey or ghutti for newborns, discarding colostrum), and danger signs get ignored until it's too late.
- There's no continuity: nobody remembers what she said last month.

## What it does

| Feature | How |
|---|---|
| 🗣️ Voice conversation in Hindi / Hinglish / English | Bolna agent: STT → LLM → TTS (Sarvam voice) |
| 📚 Grounded answers, not LLM guesses | Bolna **Knowledge Base** (RAG) built from 5 curated PDFs ([`docs/kb`](docs/kb)) |
| 🚨 Danger-sign escalation | Safety rules in the system prompt; urges 108/102 and the ASHA worker |
| 🧠 Memory across calls | The backend looks up the mother by phone number and injects name, stage and history as `user_data` variables |
| 📖 Voice pregnancy diary | Bolna **Call Summary** and **Extractions** (risk level, symptoms, stage, advice) saved per call |
| 🩺 ASHA dashboard | Mothers sorted by latest risk: 🔴 emergency, 🟠 urgent, 🟢 routine |

**Today's demo** uses **Bolna web calling** in the browser (a keypad-phone styled UI; the number typed in stands in for caller ID). **In production**, the same agent is attached to a Bolna inbound phone number so any keypad phone can call it. The agent, knowledge base and memory backend stay the same.

## Architecture

```
Browser (Next.js)                Backend (Next.js API routes)               Bolna
──────────────────               ──────────────────────────────             ─────────────────────────
Keypad UI ── POST /api/session ─▶ upsert Mother by phone (SQLite)
                                  build user_data {name, stage, history}
                                  POST /web-call/session ───────────────────▶ mint session (run_id)
@bolna/web-call ◀── session ───── store CallLog(executionId = run_id)
     │
     └──────────────── live WebRTC voice call ───────────────────────────────▶ Agent "Bolona-Sunona"
                                                                              STT → LLM + KB (RAG) → TTS
                                                                              Call Summary + Extractions
Diary / ASHA ── POST /api/sync ─▶ GET /executions/{run_id} ◀──────────────────┘
                                  (or POST /api/webhook/bolna if public)
                                  save summary, risk, symptoms, transcript
```

Bolna features used: **Agent (cascaded engine)**, **Knowledge Base (RAG)**, **Web Call SDK**, **user_data prompt variables**, **Call Summary**, **Extractions**, **Executions API**, **Webhooks**, and **Custom Function tools** (P1).

## Run it locally

```bash
npm install
cp .env.example .env        # fill BOLNA_API_KEY and BOLNA_AGENT_ID
npx prisma db push          # creates prisma/dev.db (SQLite)
npm run dev                 # http://localhost:3000
npm run seed:demo           # optional: demo patient Sunita (9876543210) with call history
```

Then configure the agent in the Bolna dashboard by following **[`docs/bolna-setup.md`](docs/bolna-setup.md)**. It covers the knowledge-base upload, prompt, voice, extractions and API key.

Use **Chrome** for the call; the browser must be allowed to use the microphone.

### Pages

- `/`: the call screen (enter a phone number → 📞 Call → talk)
- `/diary/<phone>`: the pregnancy diary timeline for a caller
- `/asha`: the ASHA worker dashboard

### API routes

| Route | Purpose |
|---|---|
| `POST /api/session` | Mint a Bolna web-call session with the caller's memory injected as `user_data` |
| `POST /api/sync` | Pull finished calls from the Bolna Executions API (polling fallback) |
| `POST /api/webhook/bolna` | Bolna post-call webhook (needs a public URL) |
| `GET /api/mothers`, `GET /api/mothers/:phone` | Dashboard list, and one profile plus its timeline |
| `PATCH /api/calls/:id` | Save the live transcript when the call ends |
| `POST /api/tools/update_profile`, `/api/tools/save_diary_entry` | P1 custom function tools the agent calls mid-call |

## Repo layout

```
src/app/            pages + API routes (Next.js App Router)
src/components/     CallScreen, Diary, AshaDashboard, RiskBadge
src/lib/            bolna.ts (API client + post-call handler), context.ts (stage + history), db.ts, phone.ts
prisma/             SQLite schema
docs/PRD.md         product requirements
docs/bolna-setup.md dashboard checklist + system prompt + extractions
docs/demo-script.md under-2-minute demo video script
docs/kb/            knowledge-base sources (Markdown) and PDFs for upload
```

## Medical sources (source of truth)

The agent answers **only from the Bolna knowledge base**. No web-search tool is attached, and the prompt forbids outside medical facts. The knowledge base holds curated Q&A docs plus the official documents they're based on: Government of India MoHFW/NHM (MCP Card, PMSMA, SBA/ANC guidelines, the NHSRC Maternal and Newborn Health guidelines, JSSK, JSY), MoWCD (PMMVY), Tele-MANAS, and WHO (antenatal 2016, postnatal 2022, essential-practice guide, infant-feeding fact sheet). The full citation list, with links checked on 19 Dec 2026, is in **[`docs/kb/SOURCES.md`](docs/kb/SOURCES.md)**.

## Safety

The agent gives general health information only. It never diagnoses or prescribes, and it always sends danger signs to a hospital or to 108/102. Knowledge-base content is based on public MoHFW/NHM, WHO and UNICEF guidance and should be reviewed by a clinician before any real-world use.

*Bolona-Sunona is not a substitute for a doctor. In an emergency call 108 / 102.*
