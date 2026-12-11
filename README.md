# PlainPaper

**Any official document, in plain words.** Upload a PDF, take a photo, or paste the text. PlainPaper explains it in plain words, pulls out what matters (what to do, dates, amounts, risks), flags risky terms, and answers questions from the document, in English, Hindi, Gujarati or Indonesian. Every point shows the exact line it came from, and the app says "The document doesn't say" when the document is silent.

Built solo for the **Edvinci AI Hackathon 2026**, problem **PS-03: Explain any official document in plain words, in the reader's own language**, track *AI for local communities*.

- **Live app:** https://plainpaper.asmorodonitito.my.id
- **Try it in one click:** open the app and press *Try a rent agreement*, *Try a school fee circular* or *Try a health insurance policy*.
- **Sample files for testing:** [`public/samples/rent-agreement.pdf`](public/samples/rent-agreement.pdf) (2 pages), [`school-fee-circular.pdf`](public/samples/school-fee-circular.pdf), [`health-insurance-excerpt.pdf`](public/samples/health-insurance-excerpt.pdf). All three are made-up documents written for this project.

## Who it is for

Anyone who receives a rental agreement, a school fee circular, an insurance policy or a notice in formal language they cannot fully read, or in a language that is not their first. Parents, tenants, first-time employees, migrants, international students and older people who cannot easily ask a lawyer. They need to know fast what the paper means for them, what to do next, and what could go wrong.

## What it does

| You get | How |
| --- | --- |
| **Key cards** | 1 to 4 cards chosen for the document (pay now, last date, outcome, lock-in, risk...). A card appears only if the document states it. |
| **One-paragraph summary** | Plain words, in the language you pick. Read aloud with one tap. |
| **Watch out** | Unusual or one-sided terms (auto-renewal, forfeited deposit, entry without notice...) with the reason, red or amber, each with its quote. |
| **What this document doesn't say** | Things a document of this kind normally states but this one does not, with a polite question to ask the sender. |
| **Checklist** | Steps you can tick off, with their dates. Add a clear date to your calendar (.ics). |
| **Ask this document** | Chat. Every answer shows the line it comes from. If the document does not answer, the app says so. |
| **Show all details** | Key facts, amounts and consequences, duties on each side, and what a clause says versus what it means. |
| **Copy summary** | WhatsApp-ready text for family. |

Photos work too: take a picture of a printed page and PlainPaper reads the text first, then analyses it.

## How it uses AI

The model does the reading. Plain code checks the model.

```
PDF / photo / pasted text
        |
   /api/extract     PDF: text layer (unpdf). Photo: resized in the browser, Gemini copies the text.
        |
        +-- /api/analyze   Gemini: summary, key cards, deadlines, checklist
        +-- /api/risks     Gemini: risky terms and gaps, plus a text search for expected-but-missing items
        +-- /api/details   Gemini (on demand): key facts, amounts, duties, says-vs-means
        +-- /api/chat      Gemini: answers only from the document, with a quote
        |
   verifier (code)    every quote must exist in the document, every number must be in its quote
```

- **Grounding.** Prompts allow only what the document says. Every item carries a verbatim quote.
- **Plan for when the AI is wrong.** `src/lib/verify.ts` checks each quote against the extracted text (ignoring case, spacing, hyphenation, `...` joins). A failed check shows "Please check this line yourself". A chat answer whose quote cannot be found becomes "The document doesn't say." Numbers in a value must appear in their quote.
- **"Not stated" is not left to the model.** `src/lib/gaps.ts` searches the text for what a rental agreement, school circular or insurance policy normally contains. Missing items are told to the model and always shown.
- **Languages.** English, Hindi, Gujarati and Indonesian. Quotes stay in the document's language so you can match them to the paper. Prompts for Hindi and Gujarati use everyday spoken words. `scripts/lang-check.mjs` checks that every number in the English result survives translation.
- **Failure handling.** When the free tier is busy the app retries, then switches to a second Gemini model (and an optional second key), then to Groq as a last resort. Groq's free tier allows about 8,000 tokens a minute per model, so the backup serves short documents and spreads the load over three Groq models; photos always use Gemini. Errors are friendly and the sample buttons stay visible.
- **Model.** Google Gemini (`gemini-3.5-flash-lite`, fallback `gemini-3.1-flash-lite`) through the Gemini API free tier.

## Privacy

PlainPaper has no accounts and keeps no documents. Your document is held in your browser while you use the page and sent to an AI service for analysis: Google Gemini, or Groq when Gemini is busy. **It is not stored by us.** The only thing the server keeps is a file of anonymous counters (how many papers were read, in which language, what kind, how many warnings), shown on the home page. No text, names or addresses. "Start over" clears everything on screen. Google's free tier may use API inputs to improve its products, so use made-up or non-sensitive documents when testing. The server logs no document text.

## Not advice

PlainPaper explains a document in plain words. It is not legal, financial or medical advice. For anything important or unclear, ask a lawyer, your bank, your doctor or the sender.

## Run it locally

Requirements: Node.js 22 or newer and a Gemini API key from https://aistudio.google.com/apikey.

```bash
git clone https://github.com/titodoni/plainpaper.git
cd plainpaper
npm install
echo "GEMINI_API_KEY=your-key" > .env.local   # never commit this file
npm run dev                                    # http://localhost:3000
```

Environment variables (names only):

| Name | Required | Use |
| --- | --- | --- |
| `GEMINI_API_KEY` | yes | Gemini API key |
| `GEMINI_API_KEY_2` | no | second key, used when the first is rate limited |
| `GROQ_API_KEY` | no | Groq key, last-resort backup when Gemini is busy (text only) |
| `GROQ_MODELS` | no | comma-separated Groq models, default `openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b` |
| `GEMINI_MODEL` | no | main model, default `gemini-3.5-flash-lite` |
| `GEMINI_FALLBACK_MODEL` | no | fallback model, default `gemini-3.1-flash-lite` |

Production build: `npm run build && npm start`.

## Tests and evaluation

```bash
npm test                      # unit tests: verifier, gap search, calendar dates, details helper
node evals/run.mjs            # scores the three samples against hand-written expectations (see docs/evals.md)
node scripts/lang-check.mjs hi   # Hindi (or gu) side-by-side check of numbers and wording
```

First full eval run: **83%** (86 of 103 checks), with quote checks at 44 of 47 and 3 of 3 unanswerable questions refused. Wording of the model output varies between runs. Known weak spots are listed in [`docs/evals.md`](docs/evals.md). The eval ran before the dynamic key cards and the text-search gaps; a re-run is planned before the deadline.

## Project layout

```
src/app/api/        extract, analyze, risks, details, chat
src/lib/            gemini client, prompts, verifier, gap search, ics, image resize
src/components/     result cards, checklist, chat, upload, footer, logo
samples/            HTML sources of the three made-up documents
public/samples/     the same documents as PDFs
evals/ scripts/     evaluation and language checks
docs/               brand guide, eval notes
```

## Deployment

Hostinger Business Node.js hosting, auto-deployed from `main` on every push. `GEMINI_API_KEY` is a server environment variable and is never sent to the browser.

## Built with

- **Google Gemini API** (free tier): reading photos (vision), analysis, risk check, chat. Long documents fit in one request.
- **Web Speech API** (browser): read the summary aloud, when the device has a voice for the chosen language.
- **unpdf**: text from PDFs on the server. No OCR library is needed because Gemini reads photos.
- **Next.js 16** (App Router), React 19, Tailwind CSS 4, TypeScript. No UI library.
- **Noto Sans and Noto Serif** fonts (Latin, Devanagari, Gujarati).
- **Plain-language principles** (plainlanguage.gov) are the reference for the wording rules in the prompts: short sentences, everyday words, the main point first.

## AI coding assistant disclosure

This project was written with **Kiro**, an AI coding assistant, working from my specification, including sub-agents for parallel tasks (UI polish, brand identity, evaluation samples, Hindi and Gujarati prompts, the details call). I reviewed and merged the work and can explain every file. All code was written between the start of the hackathon (Fri 11 Dec 2026, 22:30 WIB) and the deadline; the commit history shows it. The three sample documents are fictional. Third-party public documents used only for local testing are not in this repository.

## Author

© 2026 Tito. [asmorodonitito.my.id](https://asmorodonitito.my.id)
