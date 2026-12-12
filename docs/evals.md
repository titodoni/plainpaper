# Evals

A small, dependency-free check of how well PlainPaper reads documents. It runs the real API routes against three fictional sample documents and compares the output with hand-written expectations.

## Run it

```bash
npm run build && npx next start -p 3203    # in one terminal
node evals/run.mjs                          # in another (optional arg: base URL)
```

The run takes about 3 minutes because requests are paced (4 s apart, one retry after HTTP 502 or a "busy" reply) to respect the free Gemini tier. It writes `evals/last-run.json` and exits with code 1 if the total is below 80%. Output from the model varies from run to run, so expect a few points of change between runs.

## Files

- `evals/cases.json`: expectations for `rent-agreement`, `school-fee-circular` and `health-insurance-excerpt`. Written by hand from the documents only. Matching rules: `a|b` means either, `a+b` means both; numbers ignore commas and must match as whole numbers.
- `evals/run.mjs`: the runner.
- `samples/*.html` and `public/samples/*.pdf`: the documents. The school circular deliberately has no refund rule for withdrawal after Term 1 and no grievance contact. The insurance excerpt deliberately says nothing about late premium after the grace period and nothing about an ombudsman.

## What is scored

| Category | A check passes when |
| --- | --- |
| facts | the value (amount, date, period) appears in the reader-facing output (summary, action card, deadlines, actions, warnings, gaps; verbatim quotes are not counted) |
| quotes | each quoted item returned by `/api/analyze` and `/api/risks` has `checked: true` (the quote is really in the document) |
| watchOuts | a warning from `/api/risks` mentions the expected keyword (title, explanation or quote) |
| gaps | a "not stated" gap from `/api/risks` matches the expected keyword |
| refused | `/api/chat` returns `found: false` for a question the document cannot answer |
| answered | `/api/chat` returns `found: true` and the answer contains the expected keyword |

The total is passed checks divided by all checks, so categories with more checks (quotes) weigh more.

## Dense documents and critical-term recall

Plain-language output is easy to get right. The hard part is not losing the clauses that cost people money. The suite therefore also runs five dense fixtures (`evals/fixtures/`, rebuilt with `python3 evals/fixtures/build.py`): a 9-page insurance booklet, the same policy as a 32-page booklet with its limits and exclusions about 25 pages in, an employment contract, a personal loan agreement and a court summons.

Each fixture lists `critical` terms in `cases.json`: what a smart advocate must surface for that kind of document (room rent cap with proportionate deduction, 48-month waiting period, sub-limits, exclusions, bond and non-compete, penal interest, guarantor liability, the hard deadline for a written statement). A check passes when the term appears anywhere the reader can see it (summary, cards, watch-outs, gaps, details).

| Category | A check passes when |
| --- | --- |
| critical | the high-stakes term is surfaced in what the reader sees (summary, cards, watch-outs, gaps, details) |
| kind | `/api/analyze` returns the expected document kind |
| offTopic | a question that has nothing to do with the document gets `found: false` |
| followUp | a follow-up that needs the earlier answer ("And for the ICU?") is answered correctly |

`EVAL_ONLY=name1,name2` runs some cases. `EVAL_OUT=path` writes the report elsewhere. `node evals/latency.mjs <pdf> <url> <server-log>` times the upload flow and counts model requests (start the server with `LOG_MODEL_CALLS=1`).

## Before and after the document-aware engine

The baseline is `evals/baseline-before.json` (the engine before the change, same five fixtures). The latest run is `evals/last-run.json`.

| Measure | Before | After |
| --- | --- | --- |
| Critical-term recall, five dense fixtures | 46/66 (70%) | 58/66 (88%) |
| Critical-term recall, the two insurance booklets | 22/36 (61%) | 29/36 (81%) |
| Gaps ("the document doesn't say"), five fixtures | 3/12 | 10/12 |
| Watch-outs, five fixtures | 25/34 | 33/34 |
| 32-page PDF, upload flow (extract, analyze, risks) | 3.8 to 4.1 s, 2 model requests | 7.3 to 8.6 s, 3 model requests |
| Off-topic questions refused | n/a | 8/8 |
| Valid questions answered (5 fixtures before; all 8 cases after, including 3 follow-ups) | 11/11 | 21/21 |

All eight cases, latest run: 384/404 = 95%.

## What changed in the engine

- The document kind (insurance, rent, school, loan, employment, court, other) is found by text search. Each kind has a checklist (`src/lib/rubrics/`) that the risk prompt works through topic by topic. The same checklist decides which "not stated" gaps are confirmed by text search.
- Long documents are read in windows of about 8 pages (one page of overlap), up to three at a time, so clauses deep in a booklet are not skimmed (`windows.ts`, `hunt.ts`). Quotes are still checked against the whole document.
- Watch-outs are merged by round, the best item of every topic first, so late topics such as renewal or cancellation are not crowded out (`merge.ts`). The cap rose from 7 to 16.
- Details (amounts, obligations) are read per window with higher caps. Chat sends only the pages that match the question when the document is long (`excerpt.ts`). PDF pages with no text are reported.

## Per-language runs

`EVAL_LANG=hi node evals/run.mjs` (also `gu`, `id`) runs the same documents in another language and writes `evals/last-run-<lang>.json`. Words cannot be matched across languages, so a language run checks what does not depend on wording:

| Category | What it checks |
| --- | --- |
| `facts` | Numbers and dates from the case (Devanagari and Gujarati digits count as 0-9). Facts with no number are skipped. |
| `quotes` | Every quote is found verbatim in the document. |
| `sameWarnings` | At least 80% as many warnings, and no more than one fewer high-risk warning, than the English run in `evals/last-run.json`. Run English first. |
| `language` | The summary and the warnings are really in the chosen language (script share for Hindi and Gujarati, few English words for Indonesian). |
| `kind`, `refused`, `answered`, `offTopic`, `followUp` | As in English. Questions are asked in English unless a question has a `"t": { "hi": "..." }` translation in `cases.json`. |

The English-only checks (`watchOuts`, `gaps`, `critical`) are skipped. A native speaker should still read a sample of each language: these checks catch missing numbers, English left in the text and lost warnings, not poor wording.

## Known weaknesses

- Specific-disease waiting periods, the maternity and infertility exclusions and the non-network co-payment were still missed in the insurance booklets in the last run. Output varies between runs.
- A quote that joins two separate clauses, such as `(b) ... (d) ...`, can fail verification. A cancellation clause was shown as unchecked in one run.
- A long document costs about 2x the time of a short one: three model requests instead of two, and one more for each extra window in Details.
- For documents longer than one window, "not stated" gaps come only from the text-search checklist, not from the model.
- Quotes spanning a hyphen at a line end and `...` joins were fixed earlier; the facts for `1500`, `18000` and `500` in the first three samples are still sometimes left out of the cards.

