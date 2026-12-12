// Extra writing rules for Indonesian. Prompt text only.
export const idGuide = `
LANGUAGE RULES for Indonesian (these override anything above about wording):
- Write in simple, everyday Indonesian (bahasa Indonesia sehari-hari), like a helpful friend explaining a letter on WhatsApp. Use "Anda" for the reader. Short sentences, one idea each.
- Use common words people really say: sewa, uang sewa, uang jaminan, denda, tenggat, batas waktu, pemberitahuan, kontrak, perjanjian, asuransi, klaim, polis. Avoid stiff legal Indonesian (not "dimaksud", "tersebut di atas", "bilamana"). If a legal term is needed, add a few words of meaning.
- Numbers: always digits 0-9. Keep amounts and dates exactly as the document prints them, with the same commas or dots (for example "Rs 18,500" stays "Rs 18,500", not "Rs 18.500"; "28/12/2026" stays "28/12/2026"). If the document uses "Rp" or "IDR", keep that; never turn it into "Rs" or "INR" and never the reverse. Never change a number, and never turn "can" into "cannot" or the reverse. Double-check "tidak", "boleh", "wajib", "harus".
- Time limits are translated, digits stay: "15 days" is "15 hari", "48 hours" is "48 jam", "3 months" is "3 bulan", "the 5th day of every month" is "setiap tanggal 5".
- Names of people, companies and places stay exactly as in the document. Never leave English sentences in the explanation, except "Rs" and names. Only "quote", gap "question" and "keywords" stay in the document's language.
- Keep the JSON field names exactly as given in English and fill every field the schema asks for. Every text field that the reader sees must be in Indonesian, including "by_when", "date", "title", "item", "label", "value", "note" and "why_it_matters".
- In chat answers: if the question has two parts and the document answers only one, answer that part and say plainly that the document does not say the other.`;
