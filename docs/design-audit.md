# Design audit: result page on desktop

Before: `docs/design-before-rent.png`. After: `docs/design-after-<rent|court|insurance|school>.png` (1440 wide).

1. Footer wider than content, header inset from the cards (three different containers). FIXED: one `.wrap` container (1200px, 1320px from 1536px) used by header, cards, grid, disclaimer and footer.
2. Watch-outs were one very tall stack, left column about 600px longer than the right. FIXED: compact tiles in a 2-up auto-fill grid, gaps list the same, main column plus a 21.5/24rem side rail (checklist, dates, chat). Details accordion moved to a full-width row below.
3. Chat buried at the bottom. FIXED on desktop (in the rail, beside the content). On phones a floating "Ask a question" jump link, hidden once the chat is on screen.
4. Key cards ragged: uppercase tracked labels wrapped, values up to 4 lines, links at uneven heights. FIXED: sentence-case labels (matches brand.md), capped value size, link pinned to the card bottom, equal heights. 1 card gets a wide layout, 2 and 3 fill the row, 4 is 2x2 then 4 across from 1280px.
5. Spacing and type: mixed card paddings and heading styles. FIXED: shared `.card` and `.sec-h` (serif, brand scale), one gap scale (1.25rem), summary line length 68ch.
6. Heavy tall warning cards. FIXED: icon + short level label, title, one sentence, quote collapsed; high risk first. Checklist and dates use dividers instead of boxes.
7. Home: hero not vertically balanced, footer could float. FIXED: flex column body, content centred, footer pinned to the bottom, hero heading width balanced.
8. Skeleton did not match the result. FIXED: same grid and rail, progress steps full width above it.
9. Header: Start over text crowded the title at 360px. FIXED: icon-only below 640px (aria-label kept), header spans container width.
10. Print: grid collapses to blocks, container padding removed, floating button hidden. Checked only by CSS, not printed.
- Hindi: checked a Devanagari fixture at 1440 and 360, no overflow. Gujarati not rendered separately (same font stack).
- Court (no risks, no gaps): short page, 4 cards, two compact "all clear" cards. Intentional but modest.
