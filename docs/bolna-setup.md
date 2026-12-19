# Bolna agent setup for Bolona-Sunona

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

- **Agent name:** `Bolona-Sunona`. The agent has **no persona name** and never introduces itself.
- **Welcome message** (plays on every call, phone and web; personalised for returning callers):
  `नमस्ते{greet_name}! उम्मीद है आप ठीक हैं। {followup}मैं आपकी मदद के लिए हूँ — बताइए, मैं आपकी क्या मदद कर सकती हूँ?`
  The app fills `greet_name` (" Sunita जी") and `followup` ("पिछली बार आपने जो तकलीफ़ बताई थी, उम्मीद है अब आप बेहतर हैं। ", "I hope the problem you told me about last time is better now.") for returning callers. Unset single-brace variables render empty, so new callers and dashboard calls hear the plain greeting.
  ("Namaste! I hope you're doing well. I'm here to help you. Tell me, how can I help?") If asked its name, the agent says "Main aapki madad ke liye hoon" ("I'm here to help you") and never calls itself a government helpline or a bot.
- **Prompt:** paste [`docs/agent-prompt.txt`](agent-prompt.txt). It uses the `{{caller_phone}}`, `{{name}}`, `{{is_returning}}`, `{{stage_info}}` and `{{history}}` variables the app sends.

> Already applied to agent `ae14602e-3acd-4d15-8866-fe8241b67a41` via the API on 19 Dec 2026: name, warm welcome line, prompt, `gpt-4o-mini`, Sarvam `bulbul:v3` voice **Priya**, call summary on, 600 s call limit, 30 s silence hang-up, and the "Maternal Health" extraction category with 6 fields.

## 3. Intelligence tab

- Model: **don't keep the default `gpt-4.1-mini`**, which stops working on 31 Dec 2026. Use `gpt-4o-mini` (Value, $0.04/min) or `gpt-5.4-mini` (Standard, $0.06/min).
- Temperature 0.2. Knowledge bases: all 5 Q&A PDFs **plus** the official source documents.

### No web search: answers only from the knowledge base
- **Tools tab: do NOT add the "Web Search" tool.** Without it, the agent has no internet access during calls.
- The prompt's **SOURCE OF TRUTH** block tells the agent to answer medical facts only from the knowledge base, to say "I'm not sure, ask your ASHA worker" otherwise, and to name the source ("Sarkari MCP card ke anusaar…").
- Test it: ask something not in the knowledge base (for example "Kya main garbhavastha mein koi ayurvedic dawa le sakti hoon?", "Can I take an Ayurvedic medicine in pregnancy?"). The agent should decline and refer her to the ASHA worker or doctor.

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
| `advice_given` | Free text | One line in English: the key advice the agent gave |

- **Webhook:** optional. The app works by **polling** (the diary's Refresh button and automatically after each call). If you expose the app publicly (ngrok or a deploy), set the URL to `https://<public-host>/api/webhook/bolna` with the header `x-webhook-secret: <BOLNA_WEBHOOK_SECRET>`.

## 7. Developers → API key

Create an API key (`bn-…`) and put it in `.env` as `BOLNA_API_KEY`. Copy the agent ID into `BOLNA_AGENT_ID`.
If a call fails with `at_capacity / not_enabled`, web calling isn't enabled on the account yet, so ask the Bolna team at the venue.

## System prompt

The current prompt is in [`docs/agent-prompt.txt`](agent-prompt.txt). Paste it into the Agent tab if you ever reset the agent.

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
