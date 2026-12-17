# Bible reading checklists

Revision 1, December 17, 2026. The owner authorized implementation with “Please implement the plan” after selecting on-page checklists with PDFs and saved browser progress. The owner subsequently requested “commit, deploy to production and main not preview.” Publication remains pending confirmation of rights and independent Catholic editorial review.

- On `/bible`, add a discovery note to the existing directory and a labeled **Reading checklist** to each existing book card between the Scripture link and **Before you begin**. Preserve the card anchors and existing Scripture and introduction actions.
- Use the 46 Old Testament and 27 New Testament guides from the [owner-supplied Drive folder](https://drive.google.com/drive/folders/1wvV-8FacDvc4xpd0DeAzO5nBiuzV-8Pj). The data file identifies the source Drive ID, range label, exact session rows, and edition note for each existing book ID. Pair each checklist with its original PDF under `/bible-guides/`. Open the PDF on demand in a new tab.
- Use native disclosure and checkbox controls with book-specific accessible names and live completion status. Save each checked range independently under the versioned key `daily-oratory-bible-reading-v1:<book ID>:<range>`. Unchecking removes the key. Clear removes only the current book's keys. Storage failure falls back to visit-only state, failed deletion is disclosed, and malformed values count as incomplete.
- Keep the existing canonical page static. Progress stays in local storage or memory. The feature sends no progress to analytics, logs, URLs, or the server and introduces no Google Drive request to readers.
- Verify the 73-book join, all source rows and edition notes, local PDFs, representative print layout, mobile and desktop operation, keyboard access, reload, multi-tab updates, per-book clearing, and storage failure. Run the repository lint, typecheck, build, and URL checks.

Rights confirmation, independent Catholic editorial review of the full PDF set, and publication authorization are owner release gates. See [REVIEWS.md](REVIEWS.md).
