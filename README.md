# PlainPaper

**Any official document, in plain words.** Upload a PDF, take a photo, or paste the text. PlainPaper explains it in plain words, pulls out what matters (what to do, dates, amounts, risks), flags risky terms, and answers questions from the document, in English, Hindi, Gujarati, or Indonesian. Every point shows the exact line it came from, and the app says "The document doesn't say" when the document is silent.

Built solo for the **Edvinci AI Hackathon 2026**, problem **PS-03: Explain any official document in plain words, in the reader's own language**, track *AI for local communities*.

- **Live app:** https://plainpaper.asmorodonitito.my.id
- **Demo video (≤ 3 min):** [`https://youtu.be/eSv3Rg40IGk`](https://youtu.be/M0y48944loI)
- **Try it in one click:** open the app and press a sample under *No paper with you? Try a sample*: *Rent*, *School fee* or *Health insurance*.
- **Sample files for testing:** [`public/samples/rent-agreement.pdf`](public/samples/rent-agreement.pdf) (2 pages), [`school-fee-circular.pdf`](public/samples/school-fee-circular.pdf), [`health-insurance-excerpt.pdf`](public/samples/health-insurance-excerpt.pdf). All three are made-up documents written for this project.

![PlainPaper analysis of a sample rental agreement](docs/design-after-rent.png)

## Who it is for

Anyone who receives a rental agreement, a school fee circular, an insurance policy, or a notice in formal language they cannot fully read, or in a language that is not their first. Parents, tenants, first-time employees, migrants, international students, and older people who cannot easily ask a lawyer. They need to know fast what the paper means for them, what to do next, and what could go wrong.

## What it does

| You get | How |
| --- | --- |
| **Key cards** | 1 to 4 cards chosen for the document (pay now, last date, outcome, lock-in, risk...). A card appears only if the document states it. |
| **One-paragraph summary** | Plain words, in the language you pick. Read aloud with one tap. |
| **Watch out** | Unusual or one-sided terms (auto-renewal, forfeited deposit, entry without notice, hidden exclusions...) with the reason, red or amber, each with its quote. |
| **What this document doesn't say** | Things a document of this kind normally states but this one does not, with a polite question to ask the sender. |
| **Checklist** | Steps you can tick off, with their dates. Add a clear date to your calendar (`.ics`). |
| **Ask this document** | Scope-locked chat. Every answer shows the line it comes from. Off-topic questions are declined, and if the document does not answer, the app says so. |
| **Show all details** | Key facts, amounts and consequences, duties on each side, and what a clause says versus what it means. |
| **Send on WhatsApp** | One tap opens WhatsApp with the summary ready to send to family. |
| **Your language, everywhere** | Pick English, Hindi, Gujarati or Indonesian and the whole interface changes, not only the explanation. |

Photos work too: take a picture of a printed page and PlainPaper reads the text first, then analyses it.

## How it uses AI

The model does the reading. Plain code checks the model.

## Run locally

```bash
npm install
cp .env.local.example .env.local   # or create .env.local with GEMINI_API_KEY
npm run dev
```

Required in `.env.local`:

- `GEMINI_API_KEY` — Google Gemini API key (used for PDF/text analysis, photo transcription, risk hunt, details, and chat).
- `GROQ_API_KEY` *(optional)* — text-only fallback when Gemini is rate-limited or busy.

Then open [http://localhost:3000](http://localhost:3000).

## Tests and evaluation

- **Overall eval:** 95% (384/404 checks across 8 documents), plus 58/58 unit tests (`npm test`).
- **Critical-term recall** (5 dense documents: two insurance booklets, an employment contract, a loan agreement, a court summons): 70% to 88% (46/66 to 58/66). On the insurance booklets: 61% to 81% (22/36 to 29/36).
- **Missing-clause gaps** ("the document doesn't say"): 3/12 to 10/12.
- **Chat scope guardrails:** 8/8 off-topic questions refused, 21/21 valid document questions answered (3 of them follow-ups that need the earlier answer).
- **32-page PDF upload:** 7.3 to 8.6 seconds and 3 model calls (extract, analyze, risks in two windows).

Run it yourself: `npm test`, then start the app and run `node evals/run.mjs`. How the checks work, the before-and-after table and the known weaknesses are in [`docs/evals.md`](docs/evals.md).
