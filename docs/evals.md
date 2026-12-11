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

## Latest results (one run, local server, gemini-3.5-flash-lite)

| Sample | facts | quotes | watch-outs | gaps | refused | answered |
| --- | --- | --- | --- | --- | --- | --- |
| rent-agreement | 3/6 | 14/16 | 5/5 | 1/2 | 1/1 | 2/2 |
| school-fee-circular | 5/9 | 16/16 | 5/6 | 1/2 | 1/1 | 2/2 |
| health-insurance-excerpt | 8/9 | 14/15 | 5/6 | 1/2 | 1/1 | 1/2 |
| **All** | 16/24 (67%) | 44/47 (94%) | 15/17 (88%) | 3/6 (50%) | 3/3 (100%) | 5/6 (83%) |

**Total: 86/103 = 83%.** An earlier run of the same code scored 73% with the facts counted from `/api/analyze` only, and one `/api/analyze` call failed as "busy".

## Known weaknesses found

- Quotes spanning a hyphen at a line end fail verification. `normalizeText` joins `pre-\nexisting` into `preexisting` in the document, but the model's quote `pre-existing` becomes `pre existing`. This made the chat answer to "waiting period for pre-existing diseases" come back `found: false` in every try, and it unchecks the matching quote in `/api/analyze`.
- Quotes joined with `...` (for example `Rs 55,500... together with`) are marked `checked: false` even though both halves are in the document.
- Facts such as the deposit amount, maintenance charge, and the instalment charge are sometimes left out of the summary cards.
- Gaps: the late-fee gap (rent), the grievance contact (school) and the late-premium-after-grace gap (insurance) were not reported.
