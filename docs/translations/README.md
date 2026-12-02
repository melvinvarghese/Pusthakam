# Malayalam interface translation archive

The owner retired the Malayalam interface translation initiative on 2 December 2026. Setup, sign-in, staff screens and the public OPAC use English interface text. Keep Malayalam and other Unicode library data searchable and printable. Preserve existing database locale values and historical translation review material. Existing language preferences are ignored. No roadmap weights changed.

The entries below describe the previous translation effort.

## Owner approved English report wording

2026-12-01T16:17:52.176Z

Report documents use English for built-in titles, headings, column labels, and summaries in preview, print, PDF, XLSX, and CSV, regardless of the interface language. Library names, book titles, member names, and other source text retain their entered language. The on-screen Reports controls remain eligible for normal app localization. Keep generated report wording out of the Malayalam review queue. This is a documentation decision. Next: rebuild the Windows installer and verify a PDF report containing Malayalam source text in the desktop print dialog.

## Current checkpoint - 1 December 2026

Approved Malayalam coverage expanded in ImportDialog, BackupPage and AccessionPage:83 literal UI locations plus source/field/status label renderers and matching import warnings/errors. Reused reviewed519 resources/glossary; no new translation drafts or Excel edits. Added bilingual regressions for preview-before-import, unchanged file and merge-policy API payload, and explicit restore confirmation with unchanged backup filename. All41 tests across ImportDialog, catalogue, BackupPage and PrintingPage passed. TypeScript/Vite production build and full ESLint passed. Non-failing jsdom canvas notice and existing Vite chunk-size warning observed. Dynamic/unreviewed sentences, some accessibility templates, other modules and independent OPAC remain incomplete. Source-only: current installed/branded installer predates this batch; no native rebuild, database, installation, commit or push changes. Next continue remaining approved UI text, then audit uncovered phrases before creating more drafts.

Earlier pause/review/build-blocker entries below are historical; owner review is complete and implementation resumed.


## Latest review file: 519 drafts

2026-11-27T03:24:51.045Z

Use [Pusthakam_Malayalam_Drafts_519.xlsx](Pusthakam_Malayalam_Drafts_519.xlsx). Original 319 rows and their review cells are preserved; 200 new source-verified draft phrases are appended. Filter Batch to New 200 to review only additions. The 319-row original stays unchanged.

The additions in additional-draft-pairs.json / additional-draft-review.json are review-only and are NOT integrated in the app. Earlier core source coverage remains unchanged. Mark OK/Changed/Question and use Your correction/Notes; unreviewed rows remain drafts. Development is still paused awaiting review/explicit resume. Reconcile returned IDs and source wording before applying any approval.


English is the default. Malayalam is optional and selected per device in setup, sign-in or Library Settings. The setup request also stores the selected library locale; selecting a language on another device does not change that library record.

Use everyday Malayalam and familiar terms such as library, barcode and password. `approved-glossary.json` contains the 20 terms explicitly approved by the owner. Those terms override drafts. Further wording is a draft for small contextual reviews; the owner is not expected to translate the entire spreadsheet.

## Implemented source coverage

| Area | Current scope |
| --- | --- |
| Setup and authentication | Setup steps, sign-in, account recovery, selectors |
| Shared interface | Navigation, command search in either language, theme labels, startup messages, pagination |
| Dashboard | Counts, date controls, circulation alerts, module links and status labels |
| Catalogue | Search, results, availability, record details, record form, saved searches and archive confirmation |
| Circulation | Issue/return/renew tabs, lookup dialogs, confirmation dialogs, completion messages, current and overdue loan lists |
| Members | List, search, registration/edit/archive, loan history |
| Imports | Reviewed wizard labels, options, result statistics and matching warnings/errors; partial coverage |
| Backups | Reviewed backup/restore controls, descriptions and confirmation; partial coverage |
| Accession register | Reviewed filters, headings, selection controls and printed inventory table labels; partial coverage |

Copy editing/adding, cover messages, fines, reservations, imports/exports, backups and printed documents have partial coverage. Dynamic messages, unreviewed phrases, most settings, other modules and the independent public OPAC still need further work. Backend errors without a matching translation remain in English. Original quotations remain as quoted; no translated quotation is presented as an original.

## Implementation rules

- Draft resources live in `src/lib/setup-translations.ts` and `src/lib/core-translations.ts`; shared wording and glossary merging are in `src/lib/translations.ts`.
- Translate complete sentences with named placeholders. Preserve every placeholder between English and Malayalam resources.
- Insert placeholder values once, literally. Never interpret user data as translation keys, replacement expressions or HTML.
- Translate role/status labels only when displaying them. API values, permissions, query keys, routes and persisted identifiers retain their original values.
- Language switching must preserve unsaved form state and must not repeat a transaction. Circulation completion messages retain structured values and translate when rendered.
- Never report a module fully translated merely because its navigation label is translated.

## Verification and remaining acceptance

Focused tests cover approved terminology, placeholder parity, literal interpolation, language switching, unsaved member forms, unchanged catalogue data and barcode/renewal API payloads. Existing English workflow tests also run.

Browser rendering remains unverified for these additions: prior isolated Edge review attempts timed out before screen inspection. Malayalam font bundling, shaping, narrow phone headers, longer labels, dark mode and installed native acceptance are still required. The existing installer does not contain these source changes.

`english-review.json` and the XLSX are an earlier source snapshot of candidate phrases, not a complete live coverage count. Preserve IDs when reviewing a returned workbook and reconcile against current source before integration.


## Current owner review and pause

2026-11-26T15:12:32.816Z

Development is paused until the owner explicitly resumes. Use [Pusthakam_Malayalam_Drafts_319.xlsx](Pusthakam_Malayalam_Drafts_319.xlsx) for this batch. It contains English and Malayalam drafts side by side: correct only awkward wording, mark reviewed rows OK/Changed/Question, leave other rows Not reviewed. A partial file is sufficient. The previous larger workbook is preserved.

The exact review snapshot is core-draft-review.json. On return, match IDs and English source, check placeholders, and apply only approved wording; blank correction cells do not approve unreviewed drafts. Current language coverage and pending visual/native checks above remain unchanged. No application implementation was performed during this pause/save operation.


## Malayalam font decision

Owner confirmed Nirmala UI rendered poorly and selected Noto Sans Malayalam. The app bundles its own Noto Sans Malayalam Variable WOFF2 files through Fontsource; public OPAC embeds the Malayalam subset. All font loading is local; SIL OFL licence accompanies both builds. Workbook generators select Noto Sans Malayalam; do not overwrite owner review files to change fonts. Existing installer must be rebuilt before distribution. Browser/fresh-install glyph acceptance remains pending. This is application-local bundling, not system-wide registration for other applications.


## Automatic status in future review sheets

Typing a correction must automatically make Review status Changed. It is a computed column; use the separate optional Your review (OK / Question) column for unchanged drafts. Clearing a correction returns to that choice or Not reviewed. Preserve original review inputs when copying/expanding a workbook. Excel automatic calculation is enabled; verify formulas by recalculating the next generated deliverable before sending. Current 519 workbook remains unchanged.


Contributor now follows the new owner-approved glossary entry and grammatical forms; preserve existing owner review files.


Owner currently edits 519; only the 319 file was updated with Noto font, approved contributor labels and auto-status formulas. Do not overwrite owner519 work when reconciling overlapping rows. Excel runtime recalculation check was incomplete; formulas recalculate on open.


## Active combined review file updated

The owner authorized updating 519 in place. Noto Sans Malayalam, approved contributor labels and auto-status formulas applied; all13 saved corrections and notes/IDs/batches preserved. Use519 as the review file, no duplicate319 review needed. Backup path and preservation checks: WORKBOOK_519_UPDATE.json. ColumnE is computed; type corrections inD and optional OK/Question inI. Live Excel calculation remains unverified; automatic calculation on open enabled.


Latest Reservations wording follows approved-glossary.json and supersedes earlier booking terminology. Owner is correcting the519 review file; do not overwrite it.


## Owner review completed; paused until Monday30 November2026

Owner reports519 review done. Saved30 corrections; status metadata is30 Changed,11 OK,478 Not reviewed. Do not alter the workbook to force consistency or make the owner repeat319 review. OWNER_REVIEW_CHECKPOINT.json records hash/backup. On explicit resume reconcile current source and workbook IDs/placeholders before integrating corrections, preserving the approved glossary and newer ISBN work. No translation integration performed during save.


## Reviewed519 resource integration -30 November2026

Owner completed review confirmed: source IDs and placeholders reconciled;519 reviewed mappings and30 exact corrections are loaded by the React translator. Surrounding whitespace trimmed; spelling left as supplied. Latest corrections take precedence over earlier glossary. Evidence/source hash: REVIEW_INTEGRATION.json. Workbook unchanged. This does not wire every new phrase into its screen or translate the independent OPAC.58 focused frontend tests and build/lint passed; installer rebuild blocked on Windows Cargo TLS credential error fetching a missing dependency. Setup language selector now appears only on step1 and is labelled Language. Remaining module/font/mobile/native verification still pending.


### 30 November: additional reviewed wording connected

Continued reviewed Malayalam integration across BookCover, CopyDialogs, ExportDialog, Reservations, Fines, DueSlip, MemberFines and MemberCard. Connected 115 literal UI locations plus shared table/option labels, form submit labels, validation/success messages and settlement dialog titles to existing reviewed resources. Stored enum values, identifiers and user catalogue/member data remain unchanged. Partial coverage: dynamic sentences, some accessibility labels and unreviewed wording still fall back to English; OPAC localization and visual/native acceptance are not complete. Existing affected suite: 65 tests passed across seven files; TypeScript check, production build and full ESLint passed before the final title/test adjustment. Added bilingual payment workflow regression; first run failed because the test expected a book title in a dialog that only displays the member; corrected the assertion to check the unchanged member name/number. Final regression and static checks are running. Offline native retry still fails to resolve tauri-plugin-single-instance; no installer produced. Owner workbook untouched. No v1 scope/weight changes, commit or push.

Final follow-up: all19 circulation tests passed, including the new Malayalam payment workflow. It verifies translated dialog/payment labels, unchanged member number and cash API enum, exact minor-unit settlement payload and live switch back to English. TypeScript and full ESLint also passed after the settlement-title change. Combined affected suite has66 distinct tests (65 original plus1 new); not a full repository suite. Production build passed before the final title/test adjustment; final typecheck covers that adjustment. Native installer remains blocked by unavailable Rust dependency; no visual/native acceptance claimed.


Latest packaging checkpoint (2026-11-30T23:34:45.680Z): the 30 November branded NSIS build includes the Language-only shared label, English/Malayalam dropdown options and current reviewed translation resources. Earlier dependency-download blockers and source-only label notes are historical. Installer build and embedded-logo checks passed; full Malayalam coverage and visual/native language acceptance remain incomplete.


1 December packaging: current Windows installer now includes the83-location import/backup/accession Malayalam batch, superseding earlier source-only notes. The new Online book covers setting/help text is English pending future review; the519-term owner workbook was not edited.

1 December 2026: Other library type reuses the existing reviewed Other label. The new "Members and staff." setup hint has a Malayalam draft; owner review remains pending. The519-term owner workbook was not modified.

1 December 2026 four-feature batch: new member renewal/photo and notification labels use the translation lookup with English fallback; the public OPAC recovery popup is English, matching the current OPAC. These new strings are not owner-reviewed Malayalam; existing519 workbook is untouched.
