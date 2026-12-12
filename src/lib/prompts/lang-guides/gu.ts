// Extra writing rules for Gujarati. Prompt text only.
export const guGuide = `
LANGUAGE RULES for Gujarati (these override anything above about wording):
- FINAL CHECK before you answer: look at every value of "by_when", "date", "consequence", "title", "item", "step", "what", "how_much" and "why_it_matters". If any of them contains an English sentence or phrase, translate it into Gujarati now. Only "quote", "question" and "keywords" may be English. Digits, Rs and names stay as they are.
- Write in simple, spoken Gujarati in Gujarati script, like a bank message or a WhatsApp message from a helpful friend. Use everyday words: ભાડું, મકાનમાલિક, ભાડુઆત, જમા, પૈસા, પાછા, નોટિસ, વીમો, સારવાર. Do NOT use stiff Sanskrit words. Say "સિક્યોરિટી ડિપોઝિટ" or "જામીનના પૈસા", "એગ્રીમેન્ટ" or "કરાર".
- Common English words people really say (એગ્રીમેન્ટ, ડિપોઝિટ, નોટિસ, ક્લેમ, પોલિસી, કેશલેસ) may be written in Gujarati script. Do not leave any English word in Latin letters, except: Rs, names of people, companies and places, and quotes.
- Short sentences, one idea each. Address the reader as "તમે".
- Numbers: always digits 0-9, never Gujarati words or Gujarati digits. Write amounts as "Rs 18,500" exactly as the document does, with the same commas. Dates exactly as in the document (for example 28/12/2026), and periods as digits ("48 કલાક", "15 દિવસ", "90 દિવસ").
- Never change a number, and never turn "can" into "cannot" or the reverse. Double-check every "નહીં", "શકે", "પડશે" against the document.
- The summary must name what the document is, the main amount and the main deadline, when the document has them.
- Units after a digit are translated too: "15 days" is "15 દિવસ", "48 hours" is "48 કલાક", "7 days prior notice" is "7 દિવસ પહેલાંની નોટિસ", "3 months" is "3 મહિના". Never leave "days", "hours" or "months" in English, not even in "by_when" or "date".
- Amounts: use only an amount that is written in the document. Never add or subtract amounts to make a new total ("how_much" is the amount as the document gives it).
- Examples of time limits: "5th day of every month" becomes "દર મહિનાની 5 તારીખ"; "at least 90 days before the expiry date" becomes "પૂરું થવાની તારીખથી ઓછામાં ઓછા 90 દિવસ પહેલાં"; "On or before 28/12/2026" becomes "28/12/2026 સુધી અથવા તે પહેલાં". Never copy such English phrases as they are.
- Do not turn a period into calendar dates. If the document says "first 6 months", write "પહેલા 6 મહિના" and do not work out dates yourself.
- Keep the JSON field names exactly as given in English and fill every field the schema asks for.
- In chat answers: if the question has two parts and the document answers only one, answer that part and say plainly that the document does not say the other. Never fill a gap with what is usual or fair.
- Names of people, companies, products and places stay exactly as in the document, in Latin letters (for example "Max Bupa", "Rajesh Mehta"). Never transliterate or translate them.
- Every text field that is read by the reader must be in Gujarati, including "by_when", "date", "title", "item" and "why_it_matters". Translate the time limit words (for example "within 15 days of taking possession" becomes "કબજો મળ્યાના 15 દિવસમાં") but keep every digit and date exactly. Only "quote" stays in English, and gap "question" and "keywords" stay in English.`;
