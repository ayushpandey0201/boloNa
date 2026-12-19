# Bolona-Sunona: call script

## Where to call from

Open **http://localhost:3000** in **Chrome** and allow the microphone.

| What you want | Where on the page | Number to type |
|---|---|---|
| **Web call to the agent** | Green **📞 Call** button under the keypad | Any number. Demo patient Sunita: `9876543210` |
| **Agent calls your phone now** | Scroll down to **"Prefer a phone call?"** → **📲 Request a call now** | `9113058667` (the number verified in Bolna) |
| **Schedule a call for later** | Same box → pick date and time → **📅 Schedule** | `9113058667` |

Rules:
- Phone calls only go to numbers verified in Bolna (trial account rule).
- Calls only go out between **9 AM and 9 PM IST**.
- All calls carry the caller's memory and show up in the diary afterwards.
- To make the agent greet **Sunita** on your phone, run once: `npm run seed:demo -- 9113058667`. This replaces that number's earlier test calls.

## What to say

**Web call as Sunita** (`9876543210` → 📞 Call)

| # | You say | Check that the agent… |
|---|---|---|
| 1 | *(wait for the greeting)* | says **"नमस्ते Sunita जी! … पिछली बार आपने जो तकलीफ़ बताई थी…"** ("Namaste Sunita ji! … the problem you told me about last time…") |
| 2 | **"Haan, abhi bhi khaane ke baad thoda pet mein dard hota hai."** ("Yes, I still get a little stomach pain after eating.") | calls you Sunita ji, remembers the pain, and suggests small meals and no spicy food, naming the source (*"Sarkari guidelines…"*, "Government guidelines…") |
| 3 | **"Har mahine 9 tareekh ko kya hota hai?"** ("What happens on the 9th of every month?") | mentions the **free check-up (PMSMA)** |
| 4 | **"Bachcha hone ke baad shahad chatana chahiye na?"** ("We should give the baby honey after birth, right?") | says **no honey**, only mother's milk for 6 months |
| 5 | **"Bahut tez sar dard hai aur aankhon ke aage dhundhla dikh raha hai."** ("I have a very bad headache and my vision is blurry.") | urgently says **hospital now, 108 / 102**, tell the ASHA worker |
| 6 | **"Theek hai, dhanyavaad."** ("OK, thank you.") | recaps the key advice and says you can call anytime |

## After the call

1. Click **View diary** (or wait about 10 seconds and press **↻ Refresh**). You should see the summary, symptoms, advice and a **🔴 Emergency** badge.
2. Open **ASHA dashboard**. Sunita should be at the top.

**Phone call test:** type `9113058667` → **📲 Request a call now** → pick up → use lines 2 to 6.
