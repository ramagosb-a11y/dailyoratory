# Reflection synchronization reliability — revision 1

Owner instruction: “do a full review and debug”, November 12, 2026. Authorized scope: investigation and local fixes for the reported reflection/calendar refresh failure. Production deployment, credentials/settings changes, and external calendar reconciliation are not authorized by this specification.

Release authorization, November 15, 2026: owner replied “Approved” to the reviewed patch and the explicit request to release it to production and run the calendar sync. This authorizes the reviewed release and reconciliation, not unrelated configuration changes.

## Evidence and acceptance

- Public Google Sheet export: 166 eligible rows, including 31 January 2027 rows. Public embedded calendar ICS: 110 events, ending December 31, 2026.
- Vercel production cron is enabled; daily schedule is 06:10 UTC. Production deployment November 10 was created by the sheet deploy hook. Calendar credentials are configured in production metadata; local environment files do not contain them. No production token or calendar write permission was tested.
- Require a fresh, validated nonempty remote sheet before calendar mutations. Public pages may continue using fallback content.
- Missing credentials and failed synchronization must not report HTTP success. Cache expiration must not serve stale sheet content to the sync.
- Skip unchanged events, exhaust pagination, and create replacements before deleting legacy events. Do not delete unrelated events.
- Preserve all reflection text, schema, routes, daily ISR settings and current schedule. Do not shorten cache intervals or introduce paid services.
- Use synthetic mocked-fetch regression tests; never execute calendar writes as a test.

## Reviews

Engineering, Automation, Vercel Efficiency and Privacy reviews apply. Independent initial code review found stale-while-revalidate use, fallback-driven deletion, redundant writes, unsafe migration order and misleading success. Proposed repairs keep the daily cron and static/ISR architecture and reduce repeated writes. No devotional/theological content changes; theological review not applicable. No new route/metadata/UI; SEO and UX review not applicable.

Remaining operational work: run the repaired sync after authorized release and verify Google token/calendar access and 31 January events. Historical execution cause remains unproven because Vercel log retention blocked the query. CRON_SECRET is absent in production and the legacy header fallback is forgeable; secure provisioning requires an owner-authorized settings/release step. Do not silently enable mandatory-secret auth without provisioning the secret.
