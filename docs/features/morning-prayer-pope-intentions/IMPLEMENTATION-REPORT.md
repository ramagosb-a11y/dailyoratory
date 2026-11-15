# Implementation report

Feature morning-prayer-pope-intentions, revision 1. Implemented 2026-11-15; awaiting human review. No commit, push or deployment performed.

Subsequent release authorization, 2026-11-15: owner requested "Commit deploy to production and main" after reviewing the handoff. The local handoff below records the state before release. Release scope is the three UI files and this feature packet; unrelated Mass readings sync changes remain excluded.

## Changes

- MorningPrayerExperience: secondary "View the Pope's Intentions" link below prayer 13's full text. Opens /pope#monthly-intentions in a new tab, preserves the original tab's in-memory position, and announces the new tab. Existing Previous/Continue controls remain.
- PopesMonthlyIntentions: unique monthly-intentions anchor, accessible section name and scroll offset.
- Pope page: existing intentions resource card moved just below CurrentPopeCard, rendered once. Its original official-source link and text remain. Current monthly intention text is not synchronized or reproduced locally.
- No prayer/data/image changes, new state, tracking, fetch, dependency or infrastructure change. Existing unrelated Mass readings synchronization edits and artifacts preserved.

## Verification

- npm run lint: exit 0.
- npm run typecheck: exit 0.
- npm run build: exit 0, 681 pages generated; client-store audit, image checks and rendering-strategy audit passed. Nonfatal existing MODULE_TYPELESS_PACKAGE_JSON notices.
- npm run validate:urls: exit 0.
- git diff --no-ext-diff --check: exit 0.
- Focused browser acceptance with installed Playwright/Edge and external requests blocked: exit 0 at 320, 390 and 1440px. Checked absence on prayers 1/14, presence on prayer 13, 48px target, visible keyboard focus, Enter opening a separate tab, null opener, exact fragment/unique destination, official resource href, preserved original prayer 13, Continue reaching 14, no horizontal overflow or captured runtime/hydration errors.
- Screenshots in output/playwright/morning-prayer-pope-intentions/. Visually inspected prayer-390.png: full-width outlined button under text, helper above navigation, no overlap at the bottom of the prayer.
- First sandboxed Edge launch failed; external browser could not reach the sandbox server. Successful final check used host-local production server on port 3018. An initial desktop check at scroll position zero placed the link beneath sticky navigation; final acceptance scrolls to the bottom of the prayer as requested and verifies the link is unobscured. No assertion bypass for hit-testing.
- React checklist/self-review: semantic link; conditional keyed by existing stable prayer ID; no added effects/store snapshots/dependencies; no private fields or query parameters; preserved server/static rendering and existing content. Independent review not claimed.

## Local handoff

- http://127.0.0.1:3018/morning-prayer — advance to prayer 13, scroll below its text and activate the button. Close the new tab; Continue should reach prayer 14.
- http://127.0.0.1:3018/pope#monthly-intentions — existing resource card near the top, linking to the official Prayer Network.

Human review pending. No theological review required for this navigation-only change. The current monthly intention remains available through the official-source link rather than a locally maintained monthly card. No claim of official remote-site availability from the isolated browser test.
