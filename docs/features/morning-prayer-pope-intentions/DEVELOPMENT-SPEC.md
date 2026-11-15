# DEVELOPMENT-SPEC — Morning Prayer Pope's intentions link

## Identity and authorization

- Feature ID: morning-prayer-pope-intentions; revision 1, 2026-11-15.
- Status: implemented-awaiting-human-review. Implementation authorized by the owner's current instruction: "Yes, I also want to add a link to the popes intensions to the following morning prayer section at bottom so users can click the button to see the popes intensions" and supplied screenshot of prayer 13.
- Reviews: REVIEWS.md revision 1; scoped self-review, no independent review claimed.
- Production authorization: owner explicitly requested "Commit deploy to production and main" on 2026-11-15 after the implementation handoff. Applies to this reviewed revision only. Substantive scope/content/data-flow changes reopen review.

## Scope and content contract

Use MorningPrayerExperience, existing Next Link, PopesMonthlyIntentions and /pope. Preserve every prayer, image, ordering, navigation and personal-list behavior. Add "View the Pope's Intentions" below only holy-father-and-priests; helper: "Opens in a new tab so you can keep your place in Morning Prayer." Move the existing intentions resource card just below CurrentPopeCard, with unique monthly-intentions anchor. Retain the official source link and its current text. No new monthly content, doctrinal wording, automatic sync, dependencies, API, storage, route, metadata, analytics or deployment.

Permitted runtime files: src/components/morning-prayer/MorningPrayerExperience.tsx, src/components/pope/PopesMonthlyIntentions.tsx, src/app/pope/page.tsx. Feature packet lives in this directory. Unrelated sync work is excluded.

## Behavior and acceptance

1. Only prayer 13 displays the new secondary action after the full prayer text and before Previous/Continue.
2. Link opens /pope#monthly-intentions in a separate tab with noopener noreferrer, no prefetch and an accessible new-tab announcement; the original tab remains on prayer 13 and Continue still reaches prayer 14.
3. Destination contains exactly one monthly-intentions target and one existing intentions resource card, near the top after CurrentPopeCard, with its official source link intact.
4. Mobile 390px/320px and desktop have no horizontal overflow, link is reachable above sticky navigation, keyboard activation works and focus is visible; no new hydration/runtime errors.
5. No prayer text or unrelated work changes; no private input is included in links or new telemetry.

Verification: npm run lint, npm run typecheck, npm run build, npm run validate:urls, focused browser acceptance on both routes with external analytics blocked. No permanent implementation-mirroring test required for this reversible link change. Human review pending. Reversal: remove conditional action/anchor and move the resource card back; no data migration.
