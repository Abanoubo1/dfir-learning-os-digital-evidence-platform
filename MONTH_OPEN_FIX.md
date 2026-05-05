# Month Open Freeze Fix

This patch fixes browser freezing when opening or interacting with a month.

Changes:
- Month click handler now only targets `.month-card`, not every element with `data-year`.
- Removed conflicting `data-year` attributes from week checkboxes.
- Added guard against repeated month opening.
- Added safer validation for missing/invalid month indexes.
- Updated service worker cache version to `v8-month-open-fix`.
- Added cache-busting query strings for JS files.

After uploading to Hostinger:
1. Replace all files in `public_html` with this package.
2. Open the site once and hard refresh: Ctrl+F5.
3. If still seeing the old version, clear site data or unregister the service worker from DevTools > Application > Service Workers.
