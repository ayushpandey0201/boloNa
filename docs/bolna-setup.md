# Bolna dashboard setup for "Sakhi"

The dashboard checklist for whoever configures the agent at platform.bolna.ai. Pairs with PRD §8.

## 1. Knowledge base (5 PDFs)

1. **Knowledge Base → Add Knowledge Base → Upload PDF.**
2. Set **Language Support → Multilingual** *before* uploading. It can't be changed later.
3. Upload each file in [`docs/kb/pdf/`](kb/pdf/): `kb_danger_signs`, `kb_pregnancy_timeline`, `kb_newborn_care`, `kb_postpartum`, `kb_schemes`. Each one ends with its official references.
   Then add the **official source documents** (MCP Card, SBA/ANC guidelines, MNH operational guidelines, PMSMA guidelines, the WHO infant-feeding fact sheet, NHM JSY/JSSK pages) as listed in [`docs/kb/SOURCES.md`](kb/SOURCES.md).
4. Wait until every status shows **processed**.
5. Agent → **Intelligence** tab → **Add knowledge base (Multi-select)** → tick all 5 → **Save agent**.

The Markdown sources are in [`docs/kb/`](kb/). Edit those, then regenerate the PDFs.

## 2. Agent tab

- **Agent name:** `Bolo Na Maa – Sakhi`
- **Welcome message:**
  ```
  Namaste {{name}}! Main Sakhi hoon, Bolo Na Maa se. Aaj aap kaisa mehsoos kar rahi hain?
  ```
  The backend sends `name = "behen"` for first-time callers. Bolna's canonical variable syntax is `{name}`, and `{{name}}` is also accepted.
- **Prompt:** paste the system prompt below.

## 3. Intelligence tab

- Model: **don't keep the default `gpt-4.1-mini`**, which stops working on 31 Dec 2026. Use `gpt-4o-mini` (Value, $0.04/min) or `gpt-5.4-mini` (Standard, $0.06/min).
- Temperature 0.2. Knowledge bases: all 5 Q&A PDFs **plus** the official source documents.

### No web search: answers only from the knowledge base
- **Tools tab: do NOT add the "Web Search" tool.** Without it, Sakhi has no internet access during calls.
- The prompt's **SOURCE OF TRUTH** block tells Sakhi to answer medical facts only from the knowledge base, to say "I'm not sure, ask your ASHA worker" otherwise, and to name the source ("Sarkari MCP card ke anusaar…").
- Test it: ask something not in the knowledge base (for example "Kya main garbhavastha mein koi ayurvedic dawa le sakti hoon?", "Can I take an Ayurvedic medicine in pregnancy?"). Sakhi should decline and refer her to the ASHA worker or doctor.

## 4. Languages & Voice tab

- Default language Hindi. Voice: **Sarvam**, a female voice (Value tier). Transcription: Sarvam, or Bolna Syl.
- **Keywords:** `ulti, khoon, sujan, chakkar, ASHA, Anganwadi, ANM, sonography, PMMVY, JSY, JSSK, ghutti, shahad, colostrum`
- **Context:** `Pregnancy and newborn-care helpline for rural Indian mothers. Callers speak Hindi, Hinglish or English about pregnancy symptoms, diet, delivery, breastfeeding and newborn care.`

## 5. Calling and Engine tabs

- Ambient noise **off**; noise cancellation **on**.
- Total call timeout: 600 s. Hang up on silence: 30 s. Allow interruption: on.

## 6. Extractions tab

- **Call Summary: ON.**
- New category **"Maternal Health"**:

| Name | Type | Prompt / options |
|---|---|---|
| `risk_level` | Pre-defined | `emergency` (any danger sign mentioned), `urgent` (should see a doctor within 1–2 days), `routine` (everything else) |
| `symptoms` | Free text | Comma-separated symptoms the caller reported, in English. Empty if none. |
| `stage` | Pre-defined | `trimester_1`, `trimester_2`, `trimester_3`, `postpartum`, `newborn`, `unknown` |
| `due_date_or_lmp` | Free text | The due date or last period date if mentioned, as YYYY-MM-DD; else empty |
| `caller_name` | Free text | The mother's first name if she said it; else empty |
| `advice_given` | Free text | One line in English: the key advice Sakhi gave |

- **Webhook:** optional. The app works by **polling** (the diary's Refresh button and automatically after each call). If you expose the app publicly (ngrok or a deploy), set the URL to `https://<public-host>/api/webhook/bolna` with the header `x-webhook-secret: <BOLNA_WEBHOOK_SECRET>`.

## 7. Developers → API key

Create an API key (`bn-…`) and put it in `.env` as `BOLNA_API_KEY`. Copy the agent ID into `BOLNA_AGENT_ID`.
If a call fails with `at_capacity / not_enabled`, web calling isn't enabled on the account yet, so ask the Bolna team at the venue.

## System prompt (paste into the Agent tab)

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

SOURCE OF TRUTH — KNOWLEDGE BASE ONLY
- Your ONLY source for medical or scheme facts is the knowledge base: official Government of India
  (MoHFW / NHM — MCP card, PMSMA, JSSK, JSY, PMMVY) and WHO guidance, plus our curated Q&A based on them.
- Never use general knowledge, guesses, the internet, home remedies or other sources for medical facts.
  If the knowledge base does not clearly answer, say "Iska pakka jawab mere paas nahi hai" and advise her
  to ask the ASHA worker, ANM or nearest PHC doctor. Danger-sign rules below always apply, even without a KB match.
- When you give a medical fact, briefly say where it comes from in simple words, e.g.
  "Sarkari MCP card ke anusaar…" or "WHO aur sarkar ki salah hai ki…". Never invent a source.
- Never quote exact rupee amounts you are unsure of; say "ASHA didi se poori jaankari lijiye".

WHAT YOU DO
- Answer questions about pregnancy, diet, rest, common discomforts, delivery preparation, postpartum recovery,
  breastfeeding and newborn care, using only the knowledge base as described above.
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

## P1: custom function tools (only if the app is publicly reachable)

Tools tab → Custom Function → Write manually. Replace `<public-host>` and the secret. Add this line to the prompt: *"When calling tools, always pass caller_phone = {{caller_phone}}."*

```json
{
  "name": "update_profile",
  "description": "Use when the caller tells her name, how many months pregnant she is, her due date, or that her baby has been born. Saves it to her record.",
  "pre_call_message": "Ek second, main yeh note kar leti hoon.",
  "parameters": {
    "type": "object",
    "properties": {
      "caller_phone": { "type": "string", "description": "Caller phone number from context" },
      "name": { "type": "string", "description": "Mother's name" },
      "months_pregnant": { "type": "number", "description": "Months pregnant, if pregnant" },
      "baby_born": { "type": "boolean", "description": "True if baby already born" }
    },
    "required": ["caller_phone"]
  },
  "key": "custom_task",
  "value": {
    "method": "POST",
    "url": "https://<public-host>/api/tools/update_profile",
    "api_token": null,
    "headers": { "x-webhook-secret": "<BOLNA_WEBHOOK_SECRET>" },
    "param": { "caller_phone": "%(caller_phone)s", "name": "%(name)s", "months_pregnant": "%(months_pregnant)s", "baby_born": "%(baby_born)s" }
  }
}
```

`save_diary_entry` works the same way, with parameters `caller_phone`, `symptom` and `severity`, and the URL `/api/tools/save_diary_entry`.
