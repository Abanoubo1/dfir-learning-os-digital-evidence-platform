# Clean i18n Production Fix

This release adds `assets/js/i18n-clean-production.js` as the final language-cleaning layer.

## What it fixes
- Arabic phrases appearing in English mode.
- Bilingual strings like `English / عربي` showing together.
- `app_title` or translation keys leaking into the UI.
- Roadmap data containing mixed Arabic/English text.

## How it works
The script runs after all app modules and cleans visible text nodes without replacing full cards or breaking layouts.

## Important
For a future perfect solution, roadmap data should be stored as structured bilingual objects:

```json
{
  "title": { "en": "Month 1", "ar": "الشهر 1" }
}
```

For the current static Hostinger/GitHub version, this runtime layer provides the safest production fix without rewriting the full data model.
