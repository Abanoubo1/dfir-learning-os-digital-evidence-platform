# Changelog

## v1.2.0 - Next-Level Smart Practice Release

- Added DFIR Simulation Engine.
- Added Skill Tree System.
- Added Court Room Simulator Pro.
- Added Evidence Vault.
- Added Memory Training Mode.
- Fixed i18n fallback so `app_title` never appears when translations fail locally.
- Confirmed title: DFIR Engineering & Digital Evidence Platform.


## v1.2 Smart Learning Engine
- Added Smart Learning Engine.
- Added Skill Gap Detector and Adaptive Plan.
- Added Case Generator.
- Added Advanced DFIR Lab Mode.
- Added Knowledge Base.
- Confirmed platform title update.


## v1.1 GitHub Professional Release

Added:
- Marketing landing page.
- Public roadmap page.
- Portfolio and certificate section.
- Project showcase section and standalone page.
- Demo Mode controls.
- Privacy page.
- Social preview metadata and SVG.
- GitHub issue templates.
- Professional README.
- License file.

Maintained:
- DFIR roadmap.
- Software Engineering 4Y track.
- Resources Pro with bilingual video resources.
- Investigation Studio.
- Lazy month/week/track rendering fixes.

## v1.0 GitHub Stable

- Initial GitHub-ready release.
- Title and i18n fix.
- Favicon.
- Start Here, Placement Test, Changelog.


## i18n Professional Release
- Added professional Arabic/English UI layer.
- Added Language QA checker.
- Added Reset UI Cache control.
- Fixed mixed Arabic/English UI labels and translation key leaks.

## v1.4.1 - Roadmap Layout + Language Integrity Patch

### Fixed
- Prevented the i18n layer from rewriting complex generated cards such as month, week, track, resource, and case cards.
- Fixed broken month-card layout where card HTML collapsed into concatenated text.
- Added a roadmap language sanitizer for generated roadmap content.
- Reduced Arabic text leakage in English mode for roadmap titles, month cards, week cards, and lazy-rendered track views.
- Improved local `file://` behavior by keeping the internal fallback translation layer active.

### Added
- `assets/js/roadmap-language-fix.js` for generated roadmap language cleanup.

## v1.4.0 - Clean i18n Production Layer
- Added a final production i18n cleanup layer to prevent Arabic text from appearing in English mode and reduce English text in Arabic mode.
- Cleaned bilingual roadmap strings at runtime without breaking month/week/track card layouts.
- Added safer title/subtitle fallback for local, GitHub Pages, and Hostinger deployment.

## v1.4.0 - DFIR Learning OS Expansion
- Added DFIR Career Mode.
- Added Real Case Library + Case Generator.
- Added Hands-on Tasks inside the browser.
- Added Thinking Engine and Legal Intelligence Layer.
- Added local User Profiles and Save/Restore State.
- Added Portfolio Generator Pro and Public Share Link.
- Added Mistake Replay, Time Pressure Mode, Blind Mode.
- Added Evidence Chain Builder and Red Flag Detector.
