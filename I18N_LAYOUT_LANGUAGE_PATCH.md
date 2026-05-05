# i18n Layout + Roadmap Language Patch

This patch fixes two issues reported in the roadmap UI:

1. Month cards were visually broken and text was concatenated.
2. English mode still showed Arabic fragments inside generated roadmap cards.

## Root Cause

The professional i18n layer treated generated month cards as normal buttons and rewrote their entire `innerText`. Since month cards contain nested HTML, this collapsed the full card structure into a single text node.

Also, the original roadmap data intentionally contains bilingual strings such as `Month 1 / الشهر 1`. Those strings need runtime cleanup when the interface is locked to English or Arabic.

## Fix

- Complex generated cards are now excluded from generic i18n text rewriting.
- A dedicated `roadmap-language-fix.js` layer sanitizes generated roadmap labels after render.
- The fix is safe for lazy rendering: months, weeks, and tracks are sanitized only after they appear.

## Files Changed

- `assets/js/i18n-professional.js`
- `assets/js/roadmap-language-fix.js`
- `index.html`
- `CHANGELOG.md`
