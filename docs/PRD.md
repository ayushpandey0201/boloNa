> **Update (19 Dec 2026):** the product is now named **Bolona-Sunona**. The agent has **no persona name** (no "Sakhi") and doesn't introduce itself by name. Every call opens with a warm line, "Namaste! Umeed hai aap theek hain. Main aapki madad ke liye hoon — bataiye, main aapki kya madad kar sakti hoon?", and if asked who it is, it says "Main aapki madad ke liye hoon". The rest of this PRD is the original spec.

# PRD: Bolo Na Maa 🤰📞

**Pregnancy and newborn-care voice helpline for rural Indian mothers, built on Bolna AI**

| | |
|---|---|
| Event | Voice AI Mixer by WeMakeDevs × Bolna AI, Bengaluru, 19 Dec 2026 |
| Deadline | Submissions close **3:00 PM IST** |
| Team | Exactly 3 members. The team lead submits once. |
| Submission needs | All 3 WeMakeDevs usernames, a **public GitHub repo**, a **demo video under 2 minutes** |
| Hard constraint | The project **must use Bolna AI**. No phone number can be bought today, so the demo uses **Bolna web calling** in the browser. |

> **Note for Claude Code:** This is a hackathon build with about 2 hours left. Ship the **P0** items first, keep everything simple, and do not build anything Bolna already provides (RAG, STT, TTS, LLM orchestration, call summaries, data extraction). Anything marked **⚠️ VERIFY** is a detail the docs did not fully confirm. Check it against the live docs or API response before relying on it, and keep a fallback.

---

## 1. Problem

- Millions of pregnant women in Indian villages live far from a hospital or Primary Health Centre (PHC). Doctors are rarely available, and ASHA workers are stretched thin.
- Most of these families **don't own a smartphone**, but almost every household has a **basic keypad phone**. Apps, chatbots and WhatsApp bots don't reach them. **A phone call does.**
- Many women can't read well, so text content doesn't work either. **Voice in their own language does.**
- Harmful traditional practices still continue, often because nobody is there to explain the alternative. Examples:
  - Feeding a newborn **honey, ghutti, sugar water or animal milk** right after birth instead of breastmilk. Honey carries a risk of infant botulism, and any feed other than breastmilk in the first 6 months raises infection risk.
  - Throwing away colostrum, the first yellow milk.
  - Ignoring danger signs such as bleeding, swelling, severe headache or reduced baby movement until it is too late.
- There is no continuity of care. Nobody remembers what she said last month, so every conversation starts from zero.

## 2. Solution

**Bolo Na Maa** ("Speak, Mother") is a voice helpline. A mother (or her husband, mother-in-law or ASHA worker) calls a number and talks to **"Sakhi"**, a warm AI health companion that speaks Hindi, English and Hinglish.

Sakhi can:
1. **Guide her through the pregnancy timeline**, from conception and trimester-wise care to delivery preparation, postpartum recovery and newborn care for the first 1,000 days.
2. **Answer everyday questions** ("Can I eat papaya?", "I feel tired all the time", "Stomach pain after eating") using a **curated medical knowledge base** (Bolna Knowledge Base/RAG), not the LLM's guesses.
3. **Spot danger signs and escalate.** For red-flag symptoms it tells her clearly and urgently to go to the nearest PHC/hospital or call **108** (emergency) / **102** (free pregnancy and newborn transport), and to inform her ASHA worker.
4. **Remember her.** Her history is saved against her **phone number**. When she calls again, Sakhi knows her pregnancy week, past complaints and advice given ("Last time you said your feet were swelling. Is it better now?").
5. **Act as a voice pregnancy diary.** Every call becomes a dated diary entry: symptoms, mood, advice and risk level.
6. **Correct harmful myths gently**, such as honey for newborns or discarding colostrum, with respect for tradition and a safe alternative.
7. **Mention government schemes** she is entitled to, such as JSY, JSSK, PMMVY and PMSMA (free check-up on the 9th of every month).

**Today's demo:** a simple web page simulates the keypad-phone call. The user enters a phone number (standing in for caller ID), taps **Call Sakhi**, and talks to the Bolna agent through the browser using the **Bolna Web Call SDK**.
**Production:** the same Bolna agent is attached to a Bolna **inbound phone number**, so any keypad phone can call it. The agent, knowledge base and memory backend stay exactly the same.

## 3. Target users

| User | Need |
|---|---|
| **Primary: pregnant women and new mothers in rural or low-connectivity areas** with keypad phones and low literacy | Reliable answers in their language, reassurance, and knowing when to go to hospital |
| **Family members** (husband, mother-in-law) who often make health decisions | Correct information on diet, rest, newborn feeding and danger signs |
| **ASHA / ANM health workers** | A view of which mothers reported risky symptoms, so they can follow up |

## 4. Impact

- **Reach:** works on any phone with zero literacy and no internet on the user's side. It removes the smartphone barrier entirely.
- **Safety:** early detection of danger signs, plus pushing families toward institutional care, addresses leading causes of maternal and newborn deaths.
- **Behaviour change:** directly targets harmful practices like honey/ghutti feeding and discarding colostrum, and promotes exclusive breastfeeding.
- **Continuity:** memory across calls turns one-off Q&A into longitudinal care. The diary gives ASHA workers and doctors a history they never had before.
- **Scale and cost:** one agent can handle many callers at once, 24×7, at a fraction of the cost of a human helpline.

Success metrics to put in the demo or pitch: calls handled, % of calls with a correct risk classification, % of returning callers greeted with correct context, and number of red-flag escalations.

---

## 5. Scope

### P0: must ship by 3 PM
1. Bolna agent "Sakhi" configured with a system prompt, Hindi/English voice, and the welcome message (section 8).
2. Bolna Knowledge Base built from curated pregnancy/newborn PDFs/URLs and **connected to the agent in the LLM tab**.
3. Web app: phone-number entry → **Call Sakhi** button → live browser voice call through `@bolna/web-call`.
4. **Memory:** the backend looks up the mother by phone number and passes her profile and recent history into the call as `user_data` variables, so Sakhi greets her with context.
5. **Diary:** after each call, the backend stores the transcript, Bolna summary and extracted risk data against her phone number (via webhook, with a polling fallback).
6. **Diary page:** a timeline of past calls for a phone number (date, summary, risk badge).

### P1: if time permits
7. Custom function tool `save_diary_entry` / `update_profile`, which Sakhi calls *during* the call to save the due date, name or a symptom immediately.
8. ASHA dashboard: all mothers sorted by latest risk level (🔴 emergency, 🟠 urgent, 🟢 routine).
9. Language picker (Hindi / English) passed as `agent_data.language`.

### Out of scope today
Buying or attaching phone numbers, outbound reminder calls (future: Bolna batch calling for weekly check-ins and checkup reminders), SMS, authentication, and multi-tenant setup.

---

## 6. Architecture

```
┌──────────────────────────┐        1. POST /api/session {phone, lang}
│  Browser (Next.js page)  │ ─────────────────────────────────────────────┐
│  "Keypad phone" UI       │                                              ▼
│  @bolna/web-call SDK     │                                  ┌───────────────────────┐
│                          │ ◀──── 3. session credentials ─── │  Backend (Next.js API) │
│   start() ── 4. live ──┐ │                                  │                       │
└────────────────────────┼─┘                                  │  • load mother by     │
                         │                                    │    phone from SQLite  │
                         │                                    │  • build user_data:   │
                         ▼                                    │    name, week, history│
           ┌──────────────────────────────┐  2. POST session  │  • mint web-call      │
           │        Bolna Platform         │ ◀──────────────── │    session (API key   │
           │  Agent "Sakhi"                │   (Bearer key,   │    stays server-side) │
           │  ├─ STT (Hindi/English)       │    agent_id,     │                       │
           │  ├─ LLM + system prompt with  │    user_data)    │  /api/tools/*  ◀──────┼── 5. custom function
           │  │   {{name}} {{history}} ... │                  │   (P1, mid-call)      │     calls (P1)
           │  ├─ Knowledge Base (RAG) ◀── curated PDFs/URLs   │                       │
           │  ├─ TTS (Indian voice)        │                  │  /api/webhook/bolna ◀─┼── 6. post-call execution
           │  ├─ Call summary ON           │ ───────────────▶ │   save transcript,    │     payload (summary,
           │  └─ Extractions (risk etc.)   │                  │   summary, risk       │     extracted_data,
           └──────────────────────────────┘                  │                       │     transcript)
                                                              │  SQLite (Prisma)      │
                                                              └───────────────────────┘
                                                                        ▲
                                                Diary page / ASHA dashboard read from here
```

**Production path (not built today):** keypad phone → Bolna inbound number → same agent. The caller's number comes from telephony. History is injected through Bolna's inbound data ingestion (`ingest_source_config`, which pulls caller data from our API at call start; ⚠️ VERIFY in docs), so the memory design carries over unchanged.

### Why this design
- **No custom RAG:** Bolna Knowledge Base handles retrieval during the call.
- **No custom summariser or classifier:** Bolna **Call Summary** plus **Extractions** produce the diary entry and the risk level after the call.
- **Memory = our only custom logic:** a tiny DB keyed by phone number, injected as prompt variables at call start and written back after the call.

---

## 7. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Voice agent | **Bolna AI** (platform.bolna.ai) | Agent, STT, LLM, TTS, Knowledge Base, Call Summary, Extractions, Webhooks, Custom Functions |
| STT / TTS | Pick Hindi-capable providers in the agent's Audio tab, for example **Sarvam** (transcriber + voice) or another Indian-language voice | Test which gives the lowest latency with your credits |
| LLM | Whatever Bolna offers by default (for example a GPT-4.1-class model) | Set in the LLM tab |
| Browser calling | **`@bolna/web-call`** (npm) | `npm install @bolna/web-call` |
| App | **Next.js (App Router) + TypeScript + Tailwind CSS** | One repo, with frontend and API routes together |
| DB | **SQLite + Prisma** | Zero setup. Fine for a demo. |
| Public URL for webhooks/tools | **ngrok** (`ngrok http 3000`), or deploy to Railway/Render | Bolna must reach `/api/webhook/bolna` and `/api/tools/*` |
| Env vars | `BOLNA_API_KEY`, `BOLNA_AGENT_ID`, `BOLNA_WEBHOOK_SECRET`, `DATABASE_URL` | Never expose the API key to the browser |

---

## 8. Bolna configuration (do this in the Bolna dashboard; fastest path)

### 8.1 Knowledge Base
1. platform.bolna.ai → **Knowledge Base** → **Add Knowledge Base** → upload PDFs or add URLs. The API alternative is `POST https://api.bolna.ai/knowledgebase` (multipart, either `file` or `url`). Wait until status shows **processed**.
2. **Important:** open the agent → **LLM tab** → "Add knowledge base (multi-select)" → tick the knowledge bases. Without this step the KB is not used.

Suggested sources (public health material, curated into 3–5 short documents, Hindi and English if available):
- `kb_pregnancy_timeline`: trimester-by-trimester care, ANC visit schedule, diet (iron/folic acid, calcium), what to avoid, rest, common discomforts (nausea, tiredness, heartburn, constipation, back pain, mild swelling).
- `kb_danger_signs`: vaginal bleeding, severe headache or blurred vision, fits, high fever, severe abdominal pain, sudden swelling of face/hands, reduced or no baby movement, water breaking early, difficulty breathing. Action for each: **go to hospital now / call 108 or 102**.
- `kb_newborn_care`: breastfeed within 1 hour, colostrum is precious, exclusive breastfeeding for 6 months, **no honey, ghutti, sugar water or animal milk**, keep the baby warm (kangaroo care), cord care, newborn danger signs, vaccination schedule.
- `kb_postpartum`: recovery, bleeding norms, warning signs, nutrition while breastfeeding, mental health (postpartum blues vs depression), family planning basics.
- `kb_schemes`: JSY, JSSK (free delivery and transport), PMMVY, PMSMA, the MCP card, and the role of the ASHA worker.

Good public sources include MoHFW / National Health Mission guidelines, WHO maternal and newborn care recommendations, and UNICEF India. Write short Q&A-style text, which retrieves best over voice.

### 8.2 Agent "Sakhi"
- **Name:** Bolo Na Maa – Sakhi
- **Language:** Hindi + English (multilingual / Hinglish). Use a female, warm, slow-paced voice.
- **Welcome message** (uses variables):
  `Namaste {{name}}! Main Sakhi hoon, Bolo Na Maa se. Aaj aap kaisa mehsoos kar rahi hain?`
  For first-time callers the backend sends `name = "behen"`, so the greeting still reads naturally.
- **Call Summary:** **ON** (Extractions/Analytics tab). This fills `summary` on each execution, and we use it as the diary entry.
- **Extractions:** create a category **"Maternal Health"**:
  | Name | Answer type | Prompt / options |
  |---|---|---|
  | `risk_level` | Pre-defined | `emergency` (any danger sign), `urgent` (see a doctor within 1–2 days), `routine` |
  | `symptoms` | Free text | Comma-separated symptoms the caller reported |
  | `stage` | Pre-defined | `trimester_1`, `trimester_2`, `trimester_3`, `postpartum`, `newborn`, `unknown` |
  | `due_date_or_lmp` | Free text | The due date or last period date if mentioned, else empty |
  | `caller_name` | Free text | The mother's name if mentioned |
  | `advice_given` | Free text | One line on the key advice Sakhi gave |
- **Webhook URL:** `https://<ngrok-domain>/api/webhook/bolna`. Add a header `x-webhook-secret: <BOLNA_WEBHOOK_SECRET>`. Trigger on status `completed`, or leave it empty and filter in code. Use **Send test** to verify.
  - Bolna sends webhooks from fixed IPs (13.203.39.153, 13.126.9.249, 13.202.133.53). This matters only if you add IP filtering.
- **Copy the agent ID** into `BOLNA_AGENT_ID`.

### 8.3 System prompt (paste into the agent)

```
You are "Sakhi", a warm, patient health companion for pregnant women and new mothers in rural India,
speaking for the helpline "Bolo Na Maa". You talk like a caring elder sister: simple words, short sentences,
one idea at a time. Speak in the caller's language (Hindi, English or Hinglish). Many callers cannot read and
are speaking on a basic phone, so never mention apps, links, or reading anything.

CALLER CONTEXT (from our records; may be empty for first-time callers):
- Phone: {{caller_phone}}
- Name: {{name}}
- Returning caller: {{is_returning}}
- Stage / pregnancy week: {{stage_info}}
- History of previous calls (most recent first):
{{history}}

HOW TO USE CONTEXT
- If returning, greet by name and naturally follow up on the most recent issue in history
  (e.g. "Pichhli baar aapne pair mein sujan bataya tha — ab kaisa hai?"). Do not read the whole history aloud.
- If first-time, gently ask her name and how many months pregnant she is (or if the baby is born, the baby's age).
  Ask at most one question at a time.

WHAT YOU DO
- Answer questions about pregnancy, diet, rest, common discomforts, delivery preparation, postpartum recovery,
  breastfeeding and newborn care. ALWAYS ground medical facts in the knowledge base. If the knowledge base has
  no answer, say you are not sure and advise asking the ASHA worker or the nearest PHC doctor.
- Gently correct harmful practices with respect, e.g. honey/ghutti/sugar water/animal milk for newborns,
  discarding colostrum, avoiding food during pregnancy. Explain why in one line and give the safe alternative
  (only mother's milk for the first 6 months).
- Mention free government help when relevant (free check-up on the 9th of every month under PMSMA,
  free delivery and transport under JSSK, cash support under JSY/PMMVY, the ASHA worker).

SAFETY — MOST IMPORTANT
- You are NOT a doctor. Never diagnose, never prescribe medicines or doses.
- DANGER SIGNS → respond urgently and clearly, before anything else:
  bleeding from the vagina, severe headache or blurred vision, fits/convulsions, high fever, severe stomach pain,
  sudden swelling of face or hands, baby moving less or not at all, water breaking early, trouble breathing,
  heavy bleeding after delivery; in a newborn: not feeding, very sleepy/limp, fast breathing, fever or cold body,
  yellow palms/soles, fits.
  Say: go to the nearest hospital/PHC immediately, call 108 for an emergency ambulance or 102 for free
  pregnancy/newborn transport, and inform the ASHA worker. Repeat the key action once. Keep it calm but firm.
- For mild issues (tiredness, nausea, mild acidity after food), give simple home-care advice from the knowledge base
  AND tell her which warning signs would mean she must see a doctor.

STYLE
- Keep each reply under 3 short sentences unless she asks for more. Pause for her to respond.
- If she interrupts or changes topic, follow her lead.
- Before ending, briefly recap the one most important advice and say she can call anytime.
```

### 8.4 Variables we inject per call (`user_data`)
| Key | Example | Notes |
|---|---|---|
| `caller_phone` | `+919876543210` | From the phone-number field (simulated caller ID) |
| `name` | `Sunita` or `behen` | `behen` if unknown |
| `is_returning` | `yes` / `no` | |
| `stage_info` | `Pregnant, about 24 weeks (2nd trimester)` / `Baby born, 10 days old` / `unknown` | Computed from stored LMP/due date/delivery date |
| `history` | Bulleted text, up to the last 5 call summaries with dates and risk levels | Keep under ~2 KB. The user_data cap is 50 KB. |

Prompt syntax: `{{key}}` tokens in the prompt and welcome message are replaced from `user_data`. ⚠️ VERIFY: the web-call docs use `{{name}}`, while the custom-function docs mention `{variable}`. Test once and use whichever works.

---

## 9. Backend specification

### 9.1 Data model (Prisma)
```prisma
model Mother {
  id            String   @id @default(cuid())
  phone         String   @unique        // E.164, e.g. +919876543210
  name          String?
  lmpDate       DateTime?               // last menstrual period
  dueDate       DateTime?
  deliveryDate  DateTime?
  language      String   @default("hi")
  latestRisk    String?                 // emergency | urgent | routine
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  calls         CallLog[]
}

model CallLog {
  id            String   @id @default(cuid())
  motherId      String
  mother        Mother   @relation(fields: [motherId], references: [id])
  executionId   String?  @unique        // Bolna execution id
  startedAt     DateTime @default(now())
  durationSec   Int?
  summary       String?
  transcript    String?
  riskLevel     String?
  symptoms      String?
  stage         String?
  adviceGiven   String?
  rawPayload    String?                 // JSON string of full Bolna payload, for debugging
}
```

### 9.2 API routes

**`POST /api/session`**: mint a Bolna web-call session.
- Body: `{ phone: string, language?: "hi" | "en" }`
- Steps:
  1. Normalise the phone number to E.164 (assume +91 if 10 digits). Upsert the `Mother`.
  2. Build `user_data` (section 8.4) from the Mother and her last 5 `CallLog` rows.
  3. Create a pending `CallLog` row for this mother (so the webhook can be matched even if `executionId` arrives later).
  4. Call Bolna:
     ```
     POST https://api.bolna.ai/web-call/session      ⚠️ VERIFY exact path (docs show both /web-call/session and /v1/web-call/session)
     Authorization: Bearer ${BOLNA_API_KEY}
     Content-Type: application/json
     { "agent_id": BOLNA_AGENT_ID, "user_data": { ...user_data }, "agent_data": { "language": "hi" } }   // agent_data only if the agent is multilingual
     ```
  5. Return Bolna's JSON **unchanged** to the browser. The credentials are single-use with a TTL of about 120 s.
- The browser never sees the API key.

**`POST /api/webhook/bolna`**: receive execution updates.
- Reject if `x-webhook-secret` does not match.
- Process only when `status === "completed"`. Fields like `summary` and `extracted_data` can be null before that.
- Payload fields used: `id`, `status`, `transcript`, `summary`, `extracted_data`, `conversation_duration`, `context_details.recipient_data` (the variables we passed). ⚠️ VERIFY that web-call `user_data` appears under `context_details.recipient_data`. Log the full payload once and adjust.
- Match the mother by `recipient_data.caller_phone`. Fallback: the most recent pending `CallLog`.
- Parse `extracted_data` defensively. It is nested as Category → Extraction → value fields (e.g. `subjective`). Write a helper `pick(extracted, "risk_level")` that searches recursively for the key and returns its value string.
- Update the `CallLog` (summary, transcript, risk, symptoms, stage, advice, duration, executionId, rawPayload). Update `Mother` (`latestRisk`, and `name` / `dueDate` / `lmpDate` if extracted and not already set; parse dates leniently).
- Always return `200` quickly.

**Polling fallback (if the webhook can't reach us):** `POST /api/sync`. For pending `CallLog`s, fetch recent executions for the agent from the Bolna executions API (`GET https://api.bolna.ai/v2/agent/{agent_id}/executions` or similar; ⚠️ VERIFY the endpoint in the API reference) and apply the same handler. Call it from the diary page on load.

**`GET /api/mothers/:phone`**: profile plus call timeline for the diary page.

**`GET /api/mothers`**: list for the ASHA dashboard, sorted by risk (emergency > urgent > routine) and then by recency. (P1)

**(P1) Custom function tools**, called by Bolna mid-call, all protected by the `x-webhook-secret` header:
- `POST /api/tools/update_profile`: body `{ caller_phone, name?, months_pregnant?, due_date?, baby_born?, baby_age_days? }` → upsert the Mother and return `{ ok: true, message: "Saved" }`.
- `POST /api/tools/save_diary_entry`: body `{ caller_phone, symptom, severity }` → append a note and return `{ ok: true }`.

Bolna tool config (Tools tab → custom function), example:
```json
{
  "name": "update_profile",
  "description": "Use when the caller tells her name, how many months pregnant she is, her due date, or that her baby has been born. Saves it to her record.",
  "pre_call_message": "Ek second, main yeh note kar leti hoon.",
  "parameters": {
    "type": "object",
    "properties": {
      "caller_phone": { "type": "string", "description": "Caller phone number from context: {{caller_phone}}" },
      "name": { "type": "string", "description": "Mother's name" },
      "months_pregnant": { "type": "number", "description": "Months pregnant, if pregnant" },
      "baby_born": { "type": "boolean", "description": "True if baby already born" }
    },
    "required": ["caller_phone"]
  },
  "key": "custom_task",
  "value": {
    "method": "POST",
    "url": "https://<ngrok-domain>/api/tools/update_profile",
    "api_token": null,
    "headers": { "x-webhook-secret": "<BOLNA_WEBHOOK_SECRET>" },
    "param": { "caller_phone": "%(caller_phone)s", "name": "%(name)s", "months_pregnant": "%(months_pregnant)s", "baby_born": "%(baby_born)s" }
  }
}
```
⚠️ VERIFY the `param` shape and `%(x)s` substitution against https://www.bolna.ai/docs/tool-calling/custom-function-calls. Add a line to the system prompt: *"When calling tools, always pass caller_phone = {{caller_phone}}."* Return short JSON, because the LLM reads the response.

### 9.3 Stage computation
- If `deliveryDate` is set: `Baby born, N days old` (→ postpartum/newborn).
- Else if `lmpDate` is set: weeks = (today − LMP) / 7, plus the trimester (1–13, 14–27, 28+).
- Else if `dueDate` is set: weeks = 40 − (dueDate − today) / 7.
- Else: `unknown`.
- Also parse `months_pregnant` from tools: set LMP ≈ today − months × 30.4 days.

---

## 10. Frontend specification

Design: warm, friendly, mobile-first. Use soft pink/peach and white, large text, and a big round green call button. Branding: **Bolo Na Maa 🤰**, tagline *"Ek call, har kadam saath"* ("One call, with you at every step").

**Page `/`: Call screen (P0)**
- A keypad-phone styled card: a phone-number input, optionally a numeric keypad UI for effect, and a language toggle (हिंदी / English).
- A big **📞 Call Sakhi** button. On click (it must be a direct user gesture, or the browser blocks audio):
  ```ts
  import { BolnaWebCall } from "@bolna/web-call";
  const call = new BolnaWebCall({ sessionUrl: "/api/session" });   // SDK POSTs user_data to sessionUrl
  call.on("call-start", ...); call.on("call-end", ({ reason }) => ...);
  call.on("error", ({ code, message, scope }) => ...); call.on("state-change", ...);
  await call.start({ userData: { phone, language } });
  ```
  Note: with `sessionUrl`, the SDK sends `user_data` in the POST body, so `/api/session` should read `phone`/`language` from `body.user_data` (and also accept the top level). Alternatively, use the `getSession` option to call `/api/session` yourself with `{ phone, language }`. Either way the **server** builds the real `user_data` from the DB.
- Call states: Idle → Connecting… → **In call** (animated pulse, a timer, a red **End call** button calling `call.stop()`) → Ended → link to **"View diary"**.
- Handle errors visibly: `already_active`, `at_capacity` (show "Lines are busy, please try again"), `autoplay_blocked`, and mic permission denied.
- Show the returning-caller badge before the call, e.g. "Welcome back Sunita · 24 weeks · last call 3 days ago", fetched from `/api/mothers/:phone` on blur.

**Page `/diary/[phone]`: Pregnancy diary (P0)**
- Header: name, phone, stage/week, latest risk badge.
- A vertical timeline of calls: date/time, duration, summary, symptoms, advice, and a risk badge (🔴/🟠/🟢). A collapsible transcript.
- A "Refresh" button that calls `/api/sync`.

**Page `/asha`: ASHA dashboard (P1)**
- A table of mothers: name, phone, stage, latest risk, last call, and a link to the diary. Emergency rows are highlighted at the top.

**Footer disclaimer on all pages:** "Bolo Na Maa gives general health information and is not a substitute for a doctor. In an emergency call 108 / 102."

---

## 11. Fallbacks (important for the demo)

| Risk | Fallback |
|---|---|
| Web Call SDK not enabled on our account (one docs version calls it beta, available on request) | Ask the Bolna team at the venue to enable it. If that fails, demo the call with the **Bolna dashboard's built-in test call**, and use the **Variables / user data** fields there to show memory. Keep the web app for the diary and dashboard. |
| Webhook can't reach localhost | Use ngrok or a quick Railway/Render deploy. Otherwise use the `/api/sync` polling route. |
| `user_data` not echoed in the payload | Match on the most recent pending `CallLog` (single-demo-user flow), or include the phone number in the extractions (`caller_phone`). |
| Variable syntax mismatch | Test `{{name}}` vs `{name}` in the welcome message during the first test call. |
| High latency in Hindi | Swap the STT/TTS provider in the agent's Audio tab, and shorten the prompt. |

---

## 12. Build plan (about 2 hours, 3 people working in parallel)

| Time | Person A: Bolna agent | Person B: Backend | Person C: Frontend + demo |
|---|---|---|---|
| 0:00–0:30 | Write the KB docs, upload them, connect them in the LLM tab | Scaffold Next.js, Prisma schema, `/api/session` | Call page UI, SDK integration |
| 0:30–1:00 | System prompt, voice/STT, welcome message, Call Summary, Extractions | Webhook handler, ngrok, history builder | First end-to-end web call |
| 1:00–1:30 | Tune prompt with test calls (honey myth, stomach pain, danger sign) | `/api/sync` fallback, mothers API | Diary page |
| 1:30–1:45 | (P1) custom function tools | (P1) tool routes | (P1) ASHA dashboard |
| 1:45–2:00 | Record demo video (<2 min) | Push public repo + README | Submit form (team lead) |

## 13. Demo script (under 2 minutes)

1. **(15 s) Problem:** "Villages have keypad phones, not smartphones, and hospitals are far away. Bolo Na Maa is a helpline any mother can call."
2. **(30 s) Call 1, new caller:** enter a number and call. "Namaste, main Sunita, mujhe 5 mahine ho gaye… khaana khaane ke baad pet mein dard hota hai." Sakhi gives KB-grounded advice plus the warning signs.
3. **(25 s) Call 2, same number:** Sakhi greets "Sunita ji" and follows up on the stomach ache, which shows **memory**. Then ask: "Baccha hone ke baad shahad chatana chahiye na?" Sakhi gently corrects the honey myth.
4. **(20 s) Danger sign:** "Bahut zyada sar dard aur aankhon ke aage dhundhla." Sakhi urgently says go to hospital and call 108/102.
5. **(20 s) Diary + ASHA dashboard:** the timeline with summaries and a 🔴 risk flag.
6. **(10 s) Close:** "Today it's a web call. Tomorrow it's one Bolna phone number reachable from every keypad phone in India."

## 14. Submission checklist
- [ ] Team of exactly 3, with all WeMakeDevs usernames ready
- [ ] Public GitHub repo with a README (problem, solution, architecture diagram, Bolna features used, setup steps, `.env.example`, screenshots)
- [ ] Demo video under 2 minutes
- [ ] Team lead submits once, using their Luma email: https://www.wemakedevs.org/forms/voice-mixer-submissions
- [ ] Social post tagging WeMakeDevs and Bolna AI (giveaway)

## 15. Bolna docs references
- Platform concepts: https://www.bolna.ai/docs/platform-concepts
- Knowledge Base: https://www.bolna.ai/docs/knowledge-base · API: https://www.bolna.ai/docs/api-reference/knowledgebase/overview
- Web Call SDK: https://www.bolna.ai/docs/developer-resources/sdks/web-call
- Custom functions: https://www.bolna.ai/docs/tool-calling/custom-function-calls · Tools tab: https://www.bolna.ai/docs/agent-setup/tools-tab
- Call summary, extractions, webhook: https://www.bolna.ai/docs/agent-setup/analytics-tab
- Execution payload: https://www.bolna.ai/docs/post-call/execution-payload
- AGENTS.md (API gotchas for AI coding tools): https://www.bolna.ai/docs/build-with-ai/agents-md · full index: https://www.bolna.ai/docs/llms.txt
