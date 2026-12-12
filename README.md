# PlainPaper

**Any official document, in plain words.** Upload a PDF, take a photo, or paste the text. PlainPaper explains it in plain words, pulls out what matters (what to do, dates, amounts, risks), flags risky terms, and answers questions from the document, in English, Hindi, Gujarati, or Indonesian. Every point shows the exact line it came from, and the app says "The document doesn't say" when the document is silent.

Built solo for the **Edvinci AI Hackathon 2026**, problem **PS-03: Explain any official document in plain words, in the reader's own language**, track *AI for local communities*.

- **Live app:** https://plainpaper.asmorodonitito.my.id
- **Demo video (≤ 3 min):** `[ADD YOUTUBE / LOOM / DRIVE LINK HERE]`
- **Try it in one click:** open the app and press *Try a rent agreement*, *Try a school fee circular*, or *Try a health insurance policy*.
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
| **Copy summary** | WhatsApp-ready text for family. |

Photos work too: take a picture of a printed page and PlainPaper reads the text first, then analyses it.

## How it uses AI

The model does the reading. Plain code checks the model.
