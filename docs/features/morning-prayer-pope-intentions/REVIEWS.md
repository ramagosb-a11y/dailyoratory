# Consolidated reviews

Feature morning-prayer-pope-intentions, revision 1. Reviewer: Codex (self-review), 2026-11-15. Ready for scoped implementation; independent review not claimed.

- UX: Existing MorningPrayerExperience renders prayer 13 using ID holy-father-and-priests. Place a secondary button after its text, before the existing Previous/Continue bar. Use a semantic link, visible focus, minimum 48px height, mobile full width and desktop intrinsic width. Announce the new tab both visibly and to assistive technology. A new tab preserves in-memory prayer position; no new persistence needed. Other prayers and silence remain unchanged.
- Site/SEO: Reuse /pope with fragment #monthly-intentions; no new route, metadata, sitemap or canonical change. Move the existing card immediately after CurrentPopeCard and retain one instance and one unique target. Official resource remains https://www.popesprayer.va/; it opens separately using the existing TrackedLink. The card provides an official-resource link, not a locally synchronized monthly intention.
- Privacy: New link uses a constant URL, noopener noreferrer, no event or query parameters, and no prefetch. No user intentions, saved lists or current prayer data leave the page through this link. Existing official-resource analytics have only fixed public resource fields; unchanged. Personal prayer stores and lists are untouched.
- Engineering: Read canonical SOURCE_OF_TRUTH, AGENTS, roles and bundled Next Link documentation. Existing Link supports target and hash navigation. No new dependencies, fetches, state, prayer changes, images or automatic updates. Preserve unrelated dirty files. Validate lint, typecheck, build, URLs and focused mobile/desktop navigation.
- Theology/content: Not applicable; all existing prayer and resource wording preserved verbatim. Only new navigation copy and helper text.

Human review remains pending on the finished local implementation. No production publication authorization.
