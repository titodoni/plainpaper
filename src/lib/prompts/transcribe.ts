// Copy the text off photographed pages.
export function promptTranscribe(): string {
  return `You are reading photos of a printed or handwritten official document, in the order given (one photo per page).
Copy ALL the text exactly as printed, in reading order, in its original language. Do not summarise, translate, correct or add anything.
Mark unreadable words as [unclear]. Start each photo with a line like [Page 1].
Return JSON: {"is_document": true or false, "text": "the full text"}.
If the photos are not an official or business document (for example a face, a landscape, or a blank page), return {"is_document": false, "text": ""}.`;
}
