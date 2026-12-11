# PlainPaper brand

![Brand sheet](brand-sheet.png)

## Name and tagline
**PlainPaper**: plain words about paper. The name says what the product does and who it is for: someone holding an official document who wants it said simply.

Tagline: **Any official document, in plain words.**
Promise: what the paper means, what to do, what to watch out for, and the exact line it comes from.

## Voice and tone
Calm, clear, warm. A patient clerk explaining a form. Short sentences, everyday words, the reader is "you". Say what the document says; say plainly when it does not say. No hype, no jargon, no alarm.

| Do | Don't |
|---|---|
| You must pay Rs 18,500 by 5 January. | Payment obligation of INR 18,500 is due on 05/01. |
| The document doesn't say when you get your deposit back. | Deposit refund timeline: N/A. |
| Checked against your document | AI-verified, 98% confidence |
| Add to calendar | Click here to set a reminder |
| We could not read this. Try a clearer photo, with the page flat and well lit. | Error 422: OCR failure |
| This explains your document. For big decisions, ask a lawyer, bank or doctor. | WARNING: NOT LEGAL ADVICE. USE AT YOUR OWN RISK. |

## Logo
The mark is a sheet of paper with one line picked out by a highlighter. The yellow band overhangs the page on both sides, as a real marker swipe does. It is the product idea in one shape: the exact line.

Files in `public/brand/`: `logo-mark.svg`, `logo-wordmark.svg` (dark text), `logo-wordmark-light.svg` (for dark teal or ink backgrounds), `logo-mono.svg` (one colour, for print and stamps). The favicon is `src/app/icon.svg`. In React use `<Logo />`. The wordmark is Noto Serif SemiBold, converted to outlines, so it needs no font.

- Clear space: the height of the highlighter band (about one fifth of the mark) on every side.
- Minimum size: mark 16 px, lockup 96 px wide. Below 24 px use the mark alone.
- Do not recolour the band, rotate, outline, add shadows or gradients, or place the colour mark on photos. Use the mono file there.

## Palette
Contrast is WCAG 2.x, computed from the hex values.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--paper` | #FAF8F4 | page | ink on it 15.6:1 |
| `--card` | #FFFFFF | cards | ink 16.6:1 |
| `--ink` | #1B1F23 | text | |
| `--muted` | #5B6470 | secondary text | 5.7:1 on paper, 6.0:1 on card |
| `--brand` | #0F766E | actions, links, logo | 5.2:1 on paper, 5.5:1 white on it |
| `--brand-dark` | #115E59 | hover, small teal text | 7.6:1 white on it, 6.7:1 on soft |
| `--brand-soft` | #E6F4F1 | tints | brand on it 4.8:1 |
| `--red` / soft #FEF3F2 | #B42318 | could cost you | 6.1:1 |
| `--amber` / soft #FFFAEB | #B54708 | check this | 5.2:1 |
| `--green` / soft #ECFDF3 | #067647 | normal, done | 5.4:1 |
| `--mark` | #FFF1A8 | highlighter | ink on it 14.5:1 |

The palette was kept as planned: every value already passes AA, so nothing was changed. Red, amber, green and yellow carry meaning only, never decoration. The logo band uses a stronger yellow (#FFE27A) so it holds up at 16 px; the in-app highlighter stays the softer `--mark`.

## Typography
**Noto Serif** for headlines and big numbers, **Noto Sans** for everything else. Both cover Latin, Devanagari and Gujarati in one design family, so Hindi and Gujarati headings are drawn to match the English, not borrowed from a different font. Alternatives checked: Mukta and Hind lack Gujarati; Baloo and Anek are loud for documents about money. The serif adds warmth and the feel of a printed form; the sans keeps small text easy on cheap screens.

Scale (mobile / 768px and up): `.display` 30 / 40 px, `.h2` 22 / 26, `.body` 17 / 18, `.small` 14, `.eyebrow` 14 semibold teal, `.num` 30 / 32 bold with tabular lining figures. Hindi and Gujarati get a bigger size and line height (Devanagari sits low and reads small), and weight 500 for headings because their serif strokes look heavier than Latin at 600. Eyebrows are sentence case, never tracked capitals, because capitals do not exist in these scripts.

## Signature: the highlighter line
One yellow band, used only for the exact words that matter: the quote under "See the exact line", the key number on the three cards (`<span class="hl">`), and the share image. If everything is highlighted, nothing is. Classes: `.hl` (inline), `.quote-line` (block quote).

## For the README
> **PlainPaper** explains any official document in plain words: what it means, what to do, what to watch out for, and the exact line it comes from.
> Built for anyone reading rent agreements, policies and letters they cannot fully read, in English, हिन्दी, ગુજરાતી and Bahasa Indonesia.
> Every quote is checked against the original text before you see it.
> Calm teal and warm paper, a serif headline, and one yellow highlighter line for the exact words that matter.
> Built for the Edvinci AI Hackathon 2026.
