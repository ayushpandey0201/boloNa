// Seeds a demo patient so caller memory shows on the very first demo call.
// Usage: npm run seed:demo                 (Sunita on 9876543210)
//        npm run seed:demo -- 9113058667   (Sunita on another number, e.g. a phone verified in Bolna)
// Safe to rerun: it replaces that number's data.
const { PrismaClient } = require("@prisma/client");

const db = new PrismaClient();
const DAY = 24 * 60 * 60 * 1000;
const { normalizePhone } = { normalizePhone: (x) => { const d = String(x || "").replace(/\D/g, ""); return d.length === 10 ? `+91${d}` : d.length === 12 && d.startsWith("91") ? `+${d}` : null; } };
const PHONE = normalizePhone(process.argv[2]) || "+919876543210"; // type the 10-digit number on the call screen

async function main() {
  const now = Date.now();
  const mother = await db.mother.upsert({
    where: { phone: PHONE },
    update: {},
    create: { phone: PHONE },
  });
  await db.callLog.deleteMany({ where: { motherId: mother.id } });
  await db.mother.update({
    where: { id: mother.id },
    data: {
      name: "Sunita",
      language: "hi",
      lmpDate: new Date(now - 5 * 30.4 * DAY), // about 5 months pregnant
      dueDate: null,
      deliveryDate: null,
      latestRisk: "routine",
      notes: null,
    },
  });
  await db.callLog.create({
    data: {
      motherId: mother.id,
      status: "completed",
      startedAt: new Date(now - 3 * DAY),
      durationSec: 142,
      summary:
        "Sunita, about 5 months pregnant, said she gets mild stomach pain and burning after meals. She was advised to eat small, frequent meals, avoid very spicy or oily food and not lie down right after eating, and to go to the hospital if the pain becomes severe or comes with bleeding, fever or vomiting.",
      transcript:
        "assistant: Namaste! Umeed hai aap theek hain. Main aapki madad ke liye hoon — bataiye, main aapki kya madad kar sakti hoon?\nuser: Main Sunita hoon, paanch mahine ho gaye. Khaana khaane ke baad pet mein halka dard aur jalan hoti hai.\nassistant: Sunita ji, yeh aksar acidity hoti hai. Thoda-thoda khaana kai baar khaiye, bahut teekha ya tela hua kam kijiye, aur khaane ke turant baad mat letiye.\nassistant: Agar dard bahut tez ho, ya saath mein khoon, bukhaar ya ulti ho, toh turant aspatal jaiye.",
      riskLevel: "routine",
      symptoms: "stomach pain after eating, acidity",
      stage: "trimester_2",
      adviceGiven: "Eat small frequent meals, avoid spicy/oily food, don't lie down after eating; hospital if pain is severe.",
      rawPayload: JSON.stringify({ seed: "demo" }),
    },
  });
  console.log(`Seeded demo patient Sunita at ${PHONE} with 1 earlier call.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
