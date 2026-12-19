# Demo script: under 2 minutes

For the WeMakeDevs × Bolna Voice AI Mixer submission video.

## Before recording

1. Do one practice run end to end.
2. Run `npm run seed:demo`. It adds demo patient **Sunita** (number `9876543210`, about 5 months pregnant, one earlier call 3 days ago about stomach pain after meals). Typing her number shows "Welcome back Sunita…", and the agent already knows her history.
   For a first-time caller instead, use any fresh number.
3. Use **Chrome** at `http://localhost:3000` and allow the microphone.
4. After each call, wait about 10 seconds, then press **↻ Refresh** on the diary so Bolna's summary and risk level appear.

## Script

**0:00–0:15, the problem**
> "In Indian villages, most mothers have a keypad phone, not a smartphone, and the hospital is far away. Bolona-Sunona is a helpline any mother can simply call and talk to, in Hindi."

**0:15–0:45, call 1 (Sunita, a returning caller)**
Type `9876543210` → the screen shows "Welcome back Sunita · 21 weeks · last call 3 days ago" → 📞 **Call**. The agent greets you: *"Namaste! Umeed hai aap theek hain. Main aapki madad ke liye hoon…"* ("Namaste! I hope you're doing well. I'm here to help you…"). Then say:
> "Haan, abhi bhi khaane ke baad thoda pet mein dard hota hai." ("Yes, I still get a little stomach pain after eating.")

Shows: **memory**. The agent knows it's Sunita, about 5 months pregnant, and follows up on last time's stomach pain, then gives advice from the official guidelines plus the warning signs that need a doctor.

**0:45–1:10, myth correction (same call, or call again)**
Ask:
> "Bachcha hone ke baad shahad chatana chahiye na?" ("We should give the baby honey after birth, right?")

Shows: a gentle correction of the myth (only mother's milk for 6 months), naming where the guidance comes from.

**1:10–1:30, a danger sign**
> "Bahut tez sar dard hai aur aankhon ke aage dhundhla dikh raha hai." ("I have a very bad headache and my vision is blurry.")

Shows: an urgent, calm escalation: go to hospital now, call 108 or 102, tell the ASHA worker.

**1:30–1:50, diary and ASHA dashboard**
Open **View diary**: the timeline of calls with summaries, symptoms, advice and the 🔴 emergency badge. Then open **ASHA dashboard**: Sunita is at the top as the highest-risk mother.

**1:50–2:00, close**
> "Today it's a web call. Tomorrow it's one phone number that every keypad phone in India can call."

## Bolna features to mention (on screen or in voice-over)

Web Call SDK · Knowledge Base (RAG) built from official MoHFW/NHM and WHO documents · `user_data` variables for caller memory · Call Summary · Extractions (risk level, symptoms, stage) · Executions API.
