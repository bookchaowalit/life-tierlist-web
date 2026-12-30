# Requirements and acceptance criteria: life-tierlist-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md` and from the behaviour that the
code and tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

## Acceptance criteria

### AC-01 First visit

- **Given / when:** A visitor opens `/` with nothing saved.
- **Then:** The page shows two sample categories, with a few items already ranked in rows S to D and the rest under "ยังไม่จัด".
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "a first visit shows a sample board; tap to rank, and the ranking is kept after reload"
  - `tests/tierlist.test.ts`: "ranks a few samples for first-time visitors and leaves the rest unranked"

### AC-02 Rank an item

- **Given / when:** The visitor taps an item then "ย้ายมาที่นี่", or drags it with a mouse.
- **Then:** The item moves to that row or back to the unranked pool, and the ranking is still there after a reload.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "a first visit shows a sample board; tap to rank, and the ranking is kept after reload"
  - `e2e/tierlist.e2e.ts`: "drag and drop with the mouse moves an item between rows"
  - `tests/tier-board.test.tsx`: "moves an item by tap: select, then "move here""
  - `tests/tierlist.test.ts`: "moves items between tiers and the pool, at an index"

### AC-03 Edit categories and items

- **Given / when:** The visitor adds, renames, removes or resets.
- **Then:** Categories and items can be added and removed, categories and rows renamed, and a category's ranks reset. Blank names are ignored; names are cut at 60 characters and row names at 12. Deleting a category asks first.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "categories and items: add, rename, rename a row, remove an item, reset, delete"
  - `tests/tierlist.test.ts`: "caps labels at 60 characters"
  - `tests/tierlist.test.ts`: "renames tiers up to 12 characters, ignoring blanks"

### AC-04 Overview

- **Given / when:** The visitor opens "ภาพรวม".
- **Then:** Each category shows how many items are placed and a bar of the split between rows (the exact counts are in its label for screen readers), and can be opened from there.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "the overview shows every category and opens one"
  - `tests/tier-board.test.tsx`: "shows the overview with counts and opens a category from it"

### AC-05 Backup and import

- **Given / when:** The visitor downloads the JSON file, or imports one.
- **Then:** The download holds the board. Importing asks before it replaces the current board. A file that is not JSON, or has no categories and tiers of the right shape, gives a message and changes nothing.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "a backup moves the board to another browser; a wrong file or damaged data breaks nothing"
  - `tests/tier-board.test.tsx`: "exports and imports JSON backups"
  - `tests/tierlist.test.ts`: "rejects wrong shapes"

### AC-06 Damaged data

- **Given / when:** The saved data or an imported file is broken.
- **Then:** Saved data that cannot be read gives the sample board. In a readable board, item ids that point nowhere or repeat are dropped and items in no row go to the pool.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "a backup moves the board to another browser; a wrong file or damaged data breaks nothing"
  - `tests/tierlist.test.ts`: "drops dangling and duplicate ids and rescues orphans to the pool"

### AC-07 Full storage

- **Given / when:** The browser refuses to save.
- **Then:** The board still works for this visit and a warning says it is not saved and to download the JSON file. The warning goes when a saved board from another tab is shown.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "full storage is said, not hidden, until a board that is saved is shown"
  - `e2e/tierlist.e2e.ts`: "on a short screen the not-saved warning is in view and leaves controls reachable"

### AC-08 Two tabs

- **Given / when:** The app is open in two tabs.
- **Then:** A change saved in one tab shows in the other, and switching categories in a tab does not overwrite a newer board.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "a change in one tab shows in another tab without losing either"
  - `tests/tier-board.test.tsx`: "takes another tab\'s save and does not overwrite it by switching tabs"
  - `tests/tier-board.test.tsx`: "saves an edit once, so a later category switch does not overwrite a newer save"

### AC-09 Data stays in the browser

- **Given / when:** A visitor wants to know where their lists go.
- **Then:** The page says that the ranked lists stay in this browser and that error reports may be sent to Sentry without the lists.
- **Checked by:**
  - `tests/legal-seo.test.tsx`: "footer privacy section keeps the Sentry error-report disclosure, collapsed under a summary"
  - `tests/tier-board.test.tsx`: "backup copy says where data lives without mentioning error reporting"

### AC-10 Keyboard only

- **Given / when:** A visitor uses only the keyboard.
- **Then:** Items can be selected and moved with Enter. Esc closes the new-category dialog and focus returns to the button that opened it.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "keyboard only: select with Enter, move with Enter, cancel with the Cancel button"
  - `tests/tier-board.test.tsx`: "closes the dialog with Esc and returns focus to the button that opened it"

### AC-11 Unknown address and framing

- **Given / when:** A visitor opens an address that does not exist, or another site tries to frame the app.
- **Then:** The address answers 404 with "ไม่พบหน้านี้". The headers allow framing only by the app itself and bookchaowalit.com sites, and turn off content type guessing.
- **Checked by:**
  - `e2e/tierlist.e2e.ts`: "security headers on a static host, and a real 404 page"

### AC-12 Error reports

- **Given / when:** The browser throws an error.
- **Then:** With `NEXT_PUBLIC_SENTRY_DSN` unset, Sentry is off. When it is set: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run check` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `README.md` answers 200 and shows the change.
