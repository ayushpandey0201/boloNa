# Knowledge-base sources and citations

The Bolona-Sunona agent answers **only** from the knowledge base. The knowledge base has two layers:

1. **Curated Q&A docs** (`kb_*.md` → `pdf/kb_*.pdf`): short, voice-friendly answers written by the team from the official sources below. Each file ends with its own reference list.
2. **Official source documents** (government and WHO), added to the same Bolna knowledge base as the source of truth.

> **Status (19 Dec 2026):** every link below was opened by an automated check on that date; the last column gives the result. References are mapped **by topic**: each Q&A file cites the documents its guidance comes from, not every sentence. **A clinician must review the Q&A content before any real-world use.**

## Reference list

| ID | Source | Publisher | Link | Link check |
|---|---|---|---|---|
| R1 | Mother and Child Protection (MCP) Card, English | MoHFW / MWCD, via NHM | [PDF (14.5 MB)](https://nhm.gov.in/New_Updates_2018/NHM_Components/Immunization/Guildelines_for_immunization/MCP_Card_English_version.pdf) | ✅ 200, PDF |
| R2 | Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA) guidelines | MoHFW Maternal Health Division, via NHM | [PDF (9.9 MB)](https://nhm.gov.in/images/pdf/programmes/maternal-health/guidelines/Pradhan_Mantri_Surakshit_Matritva_Abhiyan.pdf) · [PMSMA portal](https://pmsma.mohfw.gov.in/about-scheme/) | ✅ 200 |
| R3 | Guidelines for Skilled Birth Attendance (SBA) / antenatal care by ANMs, LHVs, SNs | MoHFW / NRHM (with NIHFW, UNFPA) | [PDF (2.0 MB)](https://nhm.gov.in/images/pdf/guidelines/nrhm-guidelines/sba_guildelines_final_unfpa.pdf) | ✅ 200, PDF |
| R4 | Operational Guidelines for Maternal and Newborn Health | NHSRC (MoHFW technical body) | [PDF (1.7 MB)](https://nhsrcindia.org/sites/default/files/2021-04/Operational%20Guidelines%20for%20Maternal%20Newborn%20Health.pdf) | ✅ 200, PDF |
| R5 | Janani Shishu Suraksha Karyakram (JSSK) | NHM / MoHFW | [NHM JSSK page](https://www.nhm.gov.in/showlink.php?id=178) · [myScheme](https://www.myscheme.gov.in/schemes/jssk) | ✅ 200 |
| R6 | Janani Suraksha Yojana (JSY) | NHM / MoHFW | [NHM JSY page](https://nhm.gov.in/index1.php?lang=1&level=3&lid=309&sublinkid=841) | ✅ 200 |
| R7 | Pradhan Mantri Matru Vandana Yojana (PMMVY) | Ministry of Women and Child Development | [PMMVY portal](https://pmmvy.wcd.gov.in/) · [PIB release](https://pib.gov.in/PressReleasePage.aspx?PRID=1811392) · [myScheme](https://www.myscheme.gov.in/schemes/pmmvy) | ✅ 200 |
| R8 | Tele-MANAS national mental health helpline (14416) | MoHFW | [Tele-MANAS](https://telemanas.mohfw.gov.in/) · [PIB release](https://pib.gov.in/PressReleasePage.aspx?PRID=1866498) | ✅ 200 |
| R9 | WHO recommendations on antenatal care for a positive pregnancy experience (2016) | World Health Organization | [WHO page](https://www.who.int/publications/i/item/9789241549912) · [NCBI Bookshelf](https://ncbi.nlm.nih.gov/books/NBK409108/) | ✅ 200 |
| R10 | WHO recommendations on maternal and newborn care for a positive postnatal experience (2022) | World Health Organization | [WHO page](https://www.who.int/publications/i/item/9789240045989) | ✅ 200 |
| R11 | Pregnancy, childbirth, postpartum and newborn care: a guide for essential practice, 3rd ed. | World Health Organization | [WHO page](https://www.who.int/publications/i/item/9789241549356) · [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK326678/) | ✅ 200 |
| R12 | Infant and young child feeding: fact sheet | World Health Organization | [WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding) | ✅ 200 |
| R13 | Infant botulism and honey (no honey under 12 months) | US CDC; Michigan State University Extension | [CDC](https://www.cdc.gov/botulism/infant-botulism.html) · [MSU Extension](https://www.canr.msu.edu/news/babies_and_honey_dont_go_together) | ⚠️ CDC blocks automated checks (403), so open it in a browser · MSU ✅ 200 |
| R14 | Adebiyi A. et al., "Papaya (*Carica papaya*) consumption is unsafe in pregnancy: fact or fable?" *British Journal of Nutrition* 88(2):199–203, 2002 (rat model) | Cambridge University Press | [Article](https://www.cambridge.org/core/journals/british-journal-of-nutrition/article/papaya-carica-papaya-consumption-is-unsafe-in-pregnancy-fact-or-fable-scientific-evaluation-of-a-common-belief-in-some-parts-of-asia-using-a-rat-model/D07C5CC7993552C35D68A5AB770C19EF) | ✅ 200 |

## Which Q&A doc uses which source

| Q&A doc | Sources |
|---|---|
| `kb_danger_signs` | R1, R3, R4, R10, R11 |
| `kb_pregnancy_timeline` | R1, R2, R3, R9, R14 |
| `kb_newborn_care` | R1, R4, R10, R12, R13 |
| `kb_postpartum` | R1, R8, R10, R11 |
| `kb_schemes` | R1, R2, R5, R6, R7, R8 |

## Official documents to add to the Bolna knowledge base (source of truth)

Knowledge Base → Add Knowledge Base → **Multilingual** → then:

| Add as | Document | Why |
|---|---|---|
| Upload PDF from [`official/`](official/) | **R1** MCP Card | The official card every pregnant woman gets: ANC, danger signs, newborn care, immunisation |
| Upload PDF from [`official/`](official/) | **R3** SBA / ANC guidelines | Official ANC schedule, danger signs, referral |
| Upload PDF from [`official/`](official/) | **R4** Operational Guidelines for MNH | Official maternal and newborn care package |
| Upload PDF from [`official/`](official/) | **R2** PMSMA guidelines | The 9th-of-the-month free check-up |
| Add URL | **R12** WHO infant feeding fact sheet | Breastfeeding, complementary feeding |
| Add URL | **R6** NHM JSY page, **R5** NHM JSSK page | Scheme entitlements |

Tips:
- Keep the **curated Q&A PDFs** connected as well. Short Q&A text retrieves much better over voice than 100-page manuals, and the official documents back them up.
- WHO guidelines **R9–R11** are 150–250 pages each. Cite them, but don't upload them for the hackathon, because they would add noise to retrieval.
- Amounts in schemes (JSY, PMMVY) change. The agent should say "ASHA didi se poori jaankari lijiye" ("Ask your ASHA didi for the full details") rather than promise exact rupees.

## Corrections made while citing

- **PMMVY:** ₹5,000 for the first child; for a **second child only if it is a girl, ₹6,000** (per the R7 PIB release). The earlier draft didn't give the second-child amount.
- **Papaya:** the evidence is from **animal and lab studies** (R14), not human trials. The answer now says so and advises avoiding unripe papaya as a precaution.
