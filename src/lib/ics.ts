// Calendar helpers. We only make a calendar file when the date text is unambiguous.

export type SimpleDate = { y: number; m: number; d: number };

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

function valid(y: number, m: number, d: number): SimpleDate | null {
  if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1) return null;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return d <= last ? { y, m, d } : null;
}

/** Accepts exactly "DD/MM/YYYY", optionally after "on", "by" or "on or before" (also "-" or "."), or "5 January 2026". Anything else returns null. */
export function parseDate(text: string): SimpleDate | null {
  const t = text.trim().replace(/^(on or before|on or by|on|before|by)\s+/i, "");
  const numeric = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  if (numeric) return valid(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));
  const words = /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(t);
  if (words) {
    const name = words[2].toLowerCase();
    const idx = MONTHS.findIndex((mo) => mo === name || (name.length === 3 && mo.startsWith(name)));
    if (idx >= 0) return valid(Number(words[3]), idx + 1, Number(words[1]));
  }
  return null;
}

/** Whole days from `now` (local date) to the date. Negative when it has passed. */
export function daysUntil(date: SimpleDate, now: Date): number {
  const target = Date.UTC(date.y, date.m - 1, date.d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const compact = (d: SimpleDate) => `${pad(d.y, 4)}${pad(d.m)}${pad(d.d)}`;

function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

/** Builds an all-day .ics event, or returns null when the date text is not unambiguous. */
export function buildIcs(title: string, dateText: string, now: Date = new Date()): string | null {
  const start = parseDate(dateText);
  if (!start) return null;
  const next = new Date(Date.UTC(start.y, start.m - 1, start.d + 1));
  const end = { y: next.getUTCFullYear(), m: next.getUTCMonth() + 1, d: next.getUTCDate() };
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PlainPaper//EN",
    "BEGIN:VEVENT",
    `UID:${compact(start)}-${Math.abs(hash(title))}@plainpaper`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(start)}`,
    `DTEND;VALUE=DATE:${compact(end)}`,
    `SUMMARY:${escapeText(title)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h;
}
