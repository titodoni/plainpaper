# Demo video script (max 3:00)

Record on the live site, https://plainpaper.asmorodonitito.my.id. Desktop for the upload, phone for the photo. Rehearse once, aim for 2:45.

The three test documents are in [`docs/demo-docs/`](demo-docs/). They are made up for testing and are not the built-in samples, so the video shows a real upload and a real photo:

| File | Pages | Language | Used for |
| --- | --- | --- | --- |
| `job-offer-letter.pdf` | 2 | English, India (Rs) | Desktop upload, explained in Gujarati |
| `kos-sewa-jakarta.pdf` | 2 | Indonesian (Rp) | Phone photo of page 1, explained in Indonesian |
| `electricity-disconnection-notice.pdf` | 1 | English, India (Rs) | Spare: a second photo, or a retake in Hindi |

Rebuild them with `python3 docs/demo-docs/build.py` (needs Google Chrome).

| Time | Screen | Say |
| --- | --- | --- |
| 0:00 | The printed job offer letter on a desk, close-up on Clauses 5 and 7. | "Rohan just got his first job offer. Two pages of formal English. Should he sign it? Millions of people sign papers like this every day without fully understanding them." |
| 0:15 | PlainPaper home. Click **ગુજરાતી**: the whole interface switches. Drag `job-offer-letter.pdf` onto the upload box. | "This is PlainPaper. Rohan picks Gujarati, and the whole app speaks Gujarati, not only the answer. Hindi, Indonesian and English work too. He drops in the PDF." |
| 0:30 | Progress steps, then the result: **In short** summary on top, key cards below. | "In a few seconds: a short summary in plain Gujarati, accept by 18 December, join by 4 January. Then the cards that matter for a job offer: salary Rs 3,70,000 a year, a Rs 1,50,000 training bond, 90 days' notice, a 2-year non-compete." |
| 0:50 | Open **See the exact line** on one card, point at **Checked against your document**. | "Every fact shows the exact line it came from. The server checks that line is really in the document, so the AI cannot make it up." |
| 1:05 | **Watch out** tab. Show the red items. Scroll to **What this document doesn't say**. | "Here is what Rohan would have missed: pay Rs 1,50,000 if he leaves within 18 months, the company keeps his original degree, the bonus is not guaranteed, and he cannot work for any logistics company in Gujarat for 2 years. And what the letter never mentions: provident fund, gratuity and health cover, with a polite question to ask HR." |
| 1:40 | **Dates and steps** tab. Tick one step. Press **Add to calendar** on 18 December. | "A checklist, and the deadline goes straight to his calendar." |
| 1:50 | **Ask** tab. Type "What is the notice period?", then "Will I get health insurance?" | "He can ask questions. Notice period: 90 days, with the clause. Health insurance: the letter doesn't say, so the app says exactly that. It never guesses." |
| 2:10 | Phone. Switch to **Indonesia**. Press **Ambil foto**, photograph page 1 of `kos-sewa-jakarta.pdf`. Result appears in Indonesian, amounts in Rp. | "The same works on a phone, from a photo. Here, a boarding-room lease in Jakarta, explained in Indonesian. It flags the Rp 50,000 per day late fine and the deposit that is never returned." |
| 2:30 | Press **Kirim lewat WhatsApp**: WhatsApp opens with the summary. Go back to the browser, press the phone's Back button: **Tinggalkan hasil ini?** appears, tap **Tetap di sini**. | "One tap sends the summary to family on WhatsApp. And if I press Back by mistake, the result is safe." |
| 2:45 | Home screen, then the repo URL. | "PlainPaper: any official paper, in plain words, in your language. Live link and code are in the submission." |

## Before recording

- **Paper copies:** print `job-offer-letter.pdf` (for the opening shot) and page 1 of `kos-sewa-jakarta.pdf` (for the photo). No printer: any copy shop, or open the PDF full-screen on a laptop and photograph the screen (tilt it a little to avoid glare).
- Open the live link in a fresh private window so the saved language is cleared.
- Do one full practice run with each document so the model is warm and you know what the result says. Adjust the lines above to match what appears. If you see a busy error, wait a minute and retry. Do not record through it.
- The phone needs WhatsApp installed.
- Browser zoom 100 percent. Hide bookmarks and other tabs.
- Upload to YouTube (unlisted). Open the link logged out to check it plays, then update the link in `README.md`.
