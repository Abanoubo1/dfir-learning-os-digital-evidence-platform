# Month Open Real Fix

This patch changes month opening to lazy rendering.

Instead of rendering all week details, all tracks and all daily cards immediately when a month is clicked, it now renders only a light week list. A single week is rendered only when you click "فتح الأسبوع".

This prevents Firefox/low-memory browsers from freezing when a month is opened.
