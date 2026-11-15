# Reflection synchronization review and local repair

Completed November 15, 2026. No commit, push, deployment, settings change or live calendar mutation performed.

## Verified evidence

The November 12 public sheet probe returned 166 eligible rows including 31 January 2027 reflections. The calendar used by the production iframe returned 110 events, none in January, ending December 31, 2026. Production cron was enabled. November 10 production deployment metadata identified the sheet deploy hook. This proves calendar reconciliation lag, but not the historical execution failure: retained runtime logs were unavailable and local environment files lacked Google service-account credentials.

Raw initial HTML on November 12 contained November 11 content. The main reflection client island corrects its date after hydration, so raw HTML alone does not prove a stale interactive page. `/today` uses a server-rendered model and daily ISR. This patch makes cron data expiration immediate but does not promise midnight-accurate ISR or change the existing daily schedule.

## Repairs

- Calendar reconciliation uses fresh no-store sheet reads with a bounded sheet request timeout.
- Unavailable, empty, malformed active rows, unknown statuses and duplicate mapped slugs abort reconciliation. Public display keeps graceful fallback; approved remains an alias of published.
- Missing credentials throw; cron returns HTTP 502 for sync failure instead of false success, without logging response bodies or credentials.
- Cron immediately expires sheet/saint tags and retains route invalidation and the current schedule. Explicit duration is 300 seconds, matching inspected production default.
- Payload hashes skip unchanged event writes. Pagination reads the complete event list. Legacy replacements are upserted before old IDs are removed. Unmanaged events are preserved.

## Validation

- 17 mocked regression tests passed; no live Google writes.
- Typecheck passed.
- ESLint on all five changed code/test files passed on the final diff; full lint failed on six preexisting require-import errors in two unrelated untracked output scripts.
- Production build passed, generating 681 routes and passing client-store, images and rendering-strategy guards. Final source changes after the build only preserved approved status compatibility and tightened duplicate validation; focused tests passed after them.
- Independent review by review_sync identified unsafe partial-row handling, approved alias and mixed-status duplicates; all were corrected and covered by tests. Primary agent reviewed calendar-sync implementation.

## Release / remaining work

Await owner authorization to release this reviewed patch and run the calendar synchronization. Verify the returned sync result, public calendar January coverage and relevant website routes after release. If Google access fails, diagnose that concrete response; do not claim this local patch proves production credentials work.

CRON_SECRET is absent from inspected production metadata. The existing production fallback trusts caller-controlled headers. Secure-secret provisioning and requiring it must be coordinated in the authorized release; it was not silently changed here. Serial Google writes still lack transient retry and individual calendar-request timeouts; hash skipping reduces repeated work but does not eliminate first-run runtime risk.

No reflection, prayer or theological text was edited. Existing unrelated output artifacts were preserved.
