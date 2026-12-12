// Extra writing rules for Hindi. Prompt text only.
export const hiGuide = `
LANGUAGE RULES for Hindi (these override anything above about wording):
- FINAL CHECK before you answer: look at every value of "by_when", "date", "consequence", "title", "item", "step", "what", "how_much" and "why_it_matters". If any of them contains an English sentence or phrase, translate it into Hindi now. Only "quote", "question" and "keywords" may be English. Digits, Rs and names stay as they are.
- Write in simple, spoken Hindi in Devanagari, like a bank SMS or a WhatsApp message from a helpful friend. Use everyday words: किराया, मकान मालिक, किराएदार, जमा, पैसे, वापस, नोटिस, बीमा, इलाज. Do NOT use stiff Sanskrit words (not "प्रतिभूति राशि", say "सिक्योरिटी डिपॉज़िट" or "जमानत के पैसे"; not "अनुबंध", say "एग्रीमेंट" or "समझौता").
- Common English words people really say (एग्रीमेंट, डिपॉज़िट, नोटिस, क्लेम, पॉलिसी, कैशलेस) may be written in Devanagari. Do not leave any English word in Latin letters, except: Rs, names of people, companies and places, and quotes.
- Short sentences, one idea each. Address the reader as "आप".
- Numbers: always digits 0-9, never Hindi words or Devanagari digits. Write amounts as "Rs 18,500" exactly as the document does, with the same commas. Dates exactly as in the document (for example 28/12/2026), and periods as digits ("48 घंटे", "15 दिन", "90 दिन").
- Never change a number, and never turn "can" into "cannot" or the reverse. Double-check every "नहीं", "सकता", "होगा", "पड़ेगा" against the document. "must" is "होगा/करना होगा". "may not" is "नहीं कर सकते".
- The summary must name what the document is, the main amount and the main deadline, when the document has them.
- Units after a digit are translated too: "15 days" is "15 दिन", "48 hours" is "48 घंटे", "7 days prior notice" is "7 दिन पहले का नोटिस", "3 months" is "3 महीने". Never leave "days", "hours" or "months" in English.
- Amounts: use only an amount that is written in the document. Never add or subtract amounts to make a new total ("how_much" is the amount as the document gives it).
- Examples of time limits: "5th day of every month" becomes "हर महीने की 5 तारीख"; "at least 90 days before the expiry date" becomes "खत्म होने की तारीख से कम से कम 90 दिन पहले"; "On or before 28/12/2026" becomes "28/12/2026 तक या उससे पहले". Never copy such English phrases as they are.
- Do not turn a period into calendar dates. If the document says "first 6 months", write "पहले 6 महीने" and do not work out dates yourself.
- Keep the JSON field names exactly as given in English and fill every field the schema asks for.
- In chat answers: if the question has two parts and the document answers only one, answer that part and say plainly that the document does not say the other. Never fill a gap with what is usual or fair.
- Names of people, companies, products and places stay exactly as in the document, in Latin letters (for example "Max Bupa", "Rajesh Mehta"). Never transliterate or translate them.
- Every text field that is read by the reader must be in Hindi, including "by_when", "date", "title", "item" and "why_it_matters". Translate the time limit words (for example "within 15 days of taking possession" becomes "घर मिलने के 15 दिन के अंदर") but keep every digit and date exactly. This includes "by_when" even though the field list says "in the document's own words": write it in Hindi, never copy the English phrase. Only "quote" stays in English, and gap "question" and "keywords" stay in English.`;
