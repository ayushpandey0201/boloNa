# Bolona-Sunona 🤰📞

### A voice helpline that pregnant women and new mothers in rural India can simply call and talk to, in Hindi.

Built on **[Bolna AI](https://bolna.ai)** at the *Voice AI Mixer by WeMakeDevs × Bolna AI*, Bengaluru, 19 Dec 2026.

> **"Bolo na, suno na"** means "talk to me, listen to me." A mother calls, a warm voice greets her (*"Namaste! Umeed hai aap theek hain…"*, "Namaste! I hope you're doing well…"), and she just asks her doubt the way she would ask an elder sister. The helpline answers from official government health guidance, spots danger signs, and remembers her next time.

---

## 1. Problem statement

A pregnant woman in a village has many questions every day: *Can I eat papaya? Is this stomach pain normal? Should we give the baby honey?* Getting a trustworthy answer is hard.

- **Doctors are far away.** The nearest hospital or Primary Health Centre (PHC) may be hours away, and ASHA health workers look after many families each.
- **Most homes have a keypad phone, not a smartphone.** Apps, chatbots and WhatsApp bots don't reach these women. **A phone call does.**
- **Many mothers can't read easily.** Leaflets and text messages don't work. **Voice in their own language does.**
- **Harmful practices continue**, usually because no one is there to explain: honey or *ghutti* for newborns, throwing away the first milk (colostrum), eating less "so the baby stays small".
- **Danger signs get missed.** Bleeding, severe headache with blurred vision, or the baby moving less can mean an emergency, but families often wait.
- **No one remembers her.** Every conversation starts from zero, with no record of what she said last month.

## 2. Our solution

**Bolona-Sunona is an AI voice helpline built on Bolna.** It works like a caring elder sister on the phone:

1. **She calls and just talks**, in Hindi, Hinglish or English. No app, no reading, no typing.
2. **It answers from official sources only.** The agent's knowledge base is built from Government of India (MoHFW / NHM) and WHO documents. It doesn't guess and doesn't search the internet.
3. **It catches danger signs.** If she describes one, it calmly but firmly tells her to go to the hospital now and call **108** (ambulance) or **102** (free pregnancy and newborn transport).
4. **It remembers her.** Her phone number is her identity. Next time, it greets her by name and asks about the problem she mentioned before.
5. **Every call becomes a diary entry**, with a summary, symptoms, advice and a risk level, so an ASHA worker can see who needs help first.

**Demo today:** a web page that looks like a keypad phone. Type a number, tap **Call**, and talk to the agent in the browser (Bolna Web Call). The agent can also **call a real phone**; we tested this on a verified number.
**In production:** the same agent is attached to a Bolna phone number, so **any keypad phone** can call it. The agent, knowledge base and memory stay the same.

## 3. Features

| | Feature | What it does |
|---|---|---|
| 🗣️ | **Natural voice conversation** | Hindi / Hinglish / English, with a warm female Indian voice (Sarvam *Priya*). No bot name and no robotic introduction. |
| 👋 | **Warm, personal greeting** | New callers: *"Namaste! Umeed hai aap theek hain. Main aapki madad ke liye hoon…"* ("Namaste! I hope you're doing well. I'm here to help you…"). Returning callers: *"Namaste Sunita ji! … pichhli baar aapne jo takleef batayi thi…"* ("Namaste Sunita ji! … the problem you told me about last time…") |
| 📚 | **Answers only from official sources** | Bolna Knowledge Base (RAG) with 9 documents: 5 short Q&A guides we wrote, plus the official MCP Card, PMSMA, Skilled Birth Attendance and NHSRC Maternal and Newborn Health guidelines. **No web search.** It names the source: *"Sarkari MCP card ke anusaar…"* ("According to the government MCP card…") |
| 🚨 | **Danger-sign escalation** | Bleeding, severe headache or blurred vision, fits, high fever, baby moving less, water breaking early, newborn not feeding and more → *go to hospital now, call 108 / 102, tell your ASHA worker.* |
| 🍯 | **Gentle myth correction** | Honey or *ghutti* for newborns, discarding colostrum, avoiding food in pregnancy → explains why in one line and gives the safe alternative. |
| 🏛️ | **Government schemes** | Tells her about free help she's entitled to: PMSMA (free check-up on the 9th of every month), JSSK (free delivery and transport), JSY / PMMVY (cash support). |
| 🧠 | **Memory across calls** | Looks her up by phone number and gives the agent her name, pregnancy week and last 5 calls. |
| 📖 | **Voice pregnancy diary** | After each call: Bolna's call summary plus extracted risk level, symptoms, stage and advice, shown as a timeline. |
| 🩺 | **ASHA worker dashboard** | All mothers sorted by risk: 🔴 emergency, 🟠 urgent, 🟢 routine. |
| 📞 | **Works for keypad phones** | The demo uses web calling; the same agent can take or make real phone calls. |

## 4. Architecture

```mermaid
flowchart LR
    M["👩 Mother<br/>(browser today,<br/>keypad phone in production)"]

    subgraph APP["Our app (Next.js)"]
        UI["Keypad-phone call screen<br/>Diary · ASHA dashboard"]
        API["Backend API<br/>/api/session · /api/sync · /api/webhook"]
        DB[("SQLite<br/>mothers + call history")]
    end

    subgraph BOLNA["Bolna AI"]
        AG["Voice agent<br/>Speech-to-text → LLM → Text-to-speech"]
        KB["Knowledge Base (RAG)<br/>MoHFW / NHM / WHO docs"]
        EX["Call Summary + Extractions<br/>risk · symptoms · stage · advice"]
    end

    M -- "1. types number, taps Call" --> UI
    UI --> API
    API -- "2. looks up her history" --> DB
    API -- "3. starts web call with her memory (user_data)" --> AG
    M <== "4. live voice call (WebRTC)" ==> AG
    AG <--> KB
    AG --> EX
    API -- "5. pulls summary + risk after the call" --> EX
    API -- "6. saves diary entry" --> DB
    DB --> UI
```

**How one call works**
1. She enters her number and taps **Call**.
2. Our backend finds her by phone number and builds her memory: name, pregnancy week, and her last 5 calls with dates, problems, advice and risk.
3. It starts a Bolna web-call session and passes that memory in as `user_data`. Our Bolna API key stays on the server.
4. She talks to the Bolna agent. It listens (speech-to-text), thinks with the LLM plus the knowledge base, and replies in a Hindi voice.
5. When the call ends, Bolna creates a **summary** and **extracts** risk level, symptoms, stage and advice.
6. Our backend saves that to her **diary**, and the **ASHA dashboard** re-sorts by risk.

## 5. Tech stack

| Layer | Technology |
|---|---|
| Voice AI platform | **Bolna AI**: cascaded voice agent, Knowledge Base (RAG), Web Call SDK (`@bolna/web-call`), `user_data` prompt variables, Call Summary, Extractions, Executions API, Webhooks, outbound Call API |
| LLM | OpenAI **gpt-4o-mini** (through Bolna; "Value" tier, about $0.04/min all-in) |
| Speech-to-text | **Bolna Syl** (Hindi) |
| Text-to-speech | **Sarvam Bulbul v3**, voice *Priya* (Hindi) |
| Knowledge sources | Government of India MoHFW / NHM / NHSRC guidelines, WHO recommendations; full list in [`docs/kb/SOURCES.md`](docs/kb/SOURCES.md) |
| Web app | **Next.js 15** (App Router) + **TypeScript** + **Tailwind CSS** |
| Database | **SQLite** with **Prisma** |

## 6. Impact

- **Reaches women apps can't.** It works by voice, needs no literacy, and in production runs on any phone with no internet on her side.
- **Safer pregnancies.** Danger signs are caught early and families are pushed toward hospital care and the free 108 / 102 transport.
- **Changes harmful habits.** It directly addresses honey or *ghutti* feeding and discarding colostrum, and promotes exclusive breastfeeding for 6 months.
- **Trustworthy answers.** Every answer comes from official MoHFW / NHM and WHO guidance, never from the open internet.
- **Continuity of care.** Memory across calls turns one-off questions into ongoing support, and the diary gives ASHA workers and doctors a history they never had.
- **Scales cheaply.** One agent can take many calls at once, 24×7, for a few rupees a minute, far less than a human helpline.

**What we'd measure in a pilot:** calls handled, % of danger-sign calls correctly escalated, % of returning callers greeted with the right context, and mothers referred to check-ups and hospital delivery.

---

## Run it locally

```bash
npm install
cp .env.example .env        # add your BOLNA_API_KEY and BOLNA_AGENT_ID
npx prisma db push          # creates the local SQLite database
npm run seed:demo           # optional: demo patient Sunita (9876543210) with an earlier call
npm run dev                 # open http://localhost:3000 in Chrome
```

Set up the Bolna agent (prompt, voice, knowledge base, extractions) with **[`docs/bolna-setup.md`](docs/bolna-setup.md)**. Use **Chrome** and allow the microphone.

| Page | What it is |
|---|---|
| `/` | Call screen: type a number → 📞 Call → talk |
| `/diary/<phone>` | That mother's pregnancy diary |
| `/asha` | ASHA worker dashboard |

## Repo guide

| Path | Contents |
|---|---|
| `src/app/`, `src/components/` | Pages, API routes and UI |
| `src/lib/` | Bolna API client, post-call handler, memory builder |
| `prisma/` | Database schema |
| `docs/agent-prompt.txt` | The agent's full system prompt |
| `docs/bolna-setup.md` | Step-by-step Bolna dashboard setup |
| `docs/kb/` | Knowledge-base Q&A docs, official PDFs and [`SOURCES.md`](docs/kb/SOURCES.md) (citations) |
| `docs/call-script.md` | What to say on a test call, and where to click (web call, request, schedule) |
| `docs/demo-script.md` | Under-2-minute demo video script |
| `docs/PRD.md` | Original product requirements |

## Safety

Bolona-Sunona gives **general health information only**. It never diagnoses or prescribes medicine, and it always sends danger signs to a hospital or to 108 / 102. The knowledge-base content is based on public government and WHO guidance and should be reviewed by a clinician before real-world use.

*Not a substitute for a doctor. In an emergency, call **108** or **102**.*
