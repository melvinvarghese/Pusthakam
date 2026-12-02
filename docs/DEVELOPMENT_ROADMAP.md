# Development Roadmap

Status key: NOT STARTED · IN PROGRESS · IMPLEMENTED · VERIFIED · BLOCKED

| Phase | Scope | Status | Acceptance criteria |
|---|---|---|---|
| 0 | Discovery, docs, architecture | VERIFIED | Product scope and architecture documented. Migration and LAN decisions recorded. |
| 1 | Tauri shell, React UI shell, SQLite + migrations, nav, design system, theme, errors, logging, settings | IMPLEMENTED (persistence verified; offline-with-network-off, fmt/clippy, Playwright, CI still open: see PROGRESS.md) | Launches offline; DB created in app-data and persists across restarts |
| 2 | First-launch wizard, library profile, collections/locations/shelves, categories, circulation policies, admin login | IMPLEMENTED (50 Rust + 54 frontend tests pass; not yet clicked through inside the Tauri window) | Admin configures a new library with no code edits |
| 3 | Catalogue, contributors, subjects, classification, copies, accession, barcodes, search, bulk import (CSV + MARC/Koha) | IMPLEMENTED (103 Rust + 81 frontend tests pass; Koha mapping unverified against a real export; not clicked through in the Tauri window) | One title → many independently managed copies |
| 4 | Members, issue/return/renew/reserve, due dates, overdue, fines, history | IN PROGRESS (core circulation, cards, photos and Koha patron CSV workflow implemented; desktop verification pending) | Full borrow/return workflow on real records |
| 5 | Dashboard analytics, reports, PDF/CSV/XLSX, labels, receipts | IN PROGRESS (live dashboard, circulation reports, CSV and due slips available) | Reports match DB; exports open in Excel/PDF readers |
| 6 | Acquisitions, serials, stock verification, advanced classification, MARC21 | NOT STARTED | Receive PO → records + copies created |
| 7 | Staff/roles, audit log UI, backup/restore, integrity checks | NOT STARTED | Backup → restore round-trip verified |
| 7b | **Several computers, one library (LAN mode)**: owner request 2026-11-15 | NOT STARTED | Staff on multiple same-LAN computers see and change the same data using individual accounts and one host, with no internet required |
| 8 | Installers, CI matrix, signing docs, user docs | NOT STARTED | Per-platform smoke tests passed |

<<<<<<< Updated upstream
> **Open work checklist (added 27 November 2026):** [PENDING_WORK.md](PENDING_WORK.md) lists everything still open apart from Malayalam translation, with the source of each item. Note: the phase statuses above for 6, 7, 7b and 8 are out of date (much of that work exists); see PENDING_WORK.md section 5.
=======
> **Open work checklist (added 27 November 2026):** [PENDING_WORK.md](PENDING_WORK.md) lists the open work, with the source of each item. See PROGRESS.json for the task evidence and release gates.
>>>>>>> Stashed changes

## Deferred Koha-parity additions (owner direction, 28 November 2026)

These are deliberate post-release enhancements, not prerequisites for the v1 release. They must preserve Pusthakam's simple default workflows: a library that does not need an enhancement must not have to configure or see its complexity.

1. **Authority control and safe bulk catalogue work** — author, publisher and subject authority records; merge/rename; subject hierarchies; and permissioned bulk edit/archive actions. Build on the existing Classification & Authorities area.
2. **Patron purchase suggestions** — an optional OPAC suggestion form and a staff review queue that can create an acquisition request/order after approval.
3. **Z39.50/SRU copy cataloguing** — an explicit, user-initiated external catalogue search/import in the Add Record flow. It remains optional and online-only; routine Pusthakam use stays fully offline.
4. **Richer serials operations** — configurable issue-number patterns, routing lists, renewal reminders, and vendor claim notices.

Sequence these after the current release/security/real-library validation work. Do not add general ERM, preservation, POS, ILL, RFID/SIP2, plug-in infrastructure or enterprise consortium features unless real customer demand justifies separate scope.

## Several computers on one network (LAN mode), owner request 2026-11-15
Was **not** in the original plan (the brief describes one local database per installation). Added as Phase 7b.
- **Design:** one computer is the *Library Server*: it holds the only copy of the database and runs a small server inside Pusthakam. The other computers run the same app as *Clients* and connect to it by address plus a one-time pairing code. All rules and permission checks stay in the server, so every librarian sees exactly the same data and each signs in to their own account. Works on a local network with **no internet**.
- **Why not just share the database file on the network:** SQLite files on network shares (SMB/NFS) are not safe for several writers; file locking is unreliable and it can corrupt the library. We will not do this.
- **Needed:** (1) per-connection sessions instead of the single in-memory session; (2) the command layer callable without Tauri (the services already hold all logic, commands stay thin); (3) an authenticated, encrypted LAN endpoint (self-signed certificate, fingerprint confirmed by the pairing code), listening only when the owner turns LAN mode on; (4) live refresh (polling or server events) so one librarian's change appears on the others' screens; (5) edit-conflict protection (a record changed by someone else while you edit is detected, not silently overwritten); (6) server-side backups; (7) settings: turn LAN mode on/off, show address and pairing code, list and revoke connected computers; (8) installer guidance for the Windows firewall.
- **Trade-offs to accept:** the Server computer must be on during opening hours; if it is off, other computers cannot work. A later option (not planned) would be a spare "backup server".
- **To avoid rework, from now on:** new commands stay thin and put logic in `services/`; no new global state that assumes a single user.
- **Hosting and capacity:** each library designates one PC to host its database. Other computers on the same LAN connect as clients. There is no fixed client-count limit in Pusthakam. Measure concurrent capacity on representative host hardware and networks during Phase 7b.

## Browser staff access and public OPAC (owner request 2026-11-18)

Extend Phase 7b beyond desktop clients. When the owner enables LAN hosting and Pusthakam is running on the designated main PC, serve locally bundled browser pages from that PC. Staff use a phone, tablet or computer browser without installing Pusthakam; sign-in and permissions are enforced on the server. Keep desktop-client support planned, with a shared service layer and transport adapter rather than browser calls to Tauri IPC.

Provide a separate public OPAC entry page without staff login. Visitors on a reachable local network can search titles, authors, subjects and ISBN, view public bibliographic details, covers, call number/location and current availability. Public responses must use an allowlist and exclude member details, borrower identities, staff details, internal notes, finance, audit logs and administrative data. The public endpoint exposes no catalogue or circulation writes. Public access must not inherit a host desktop session or unlock staff functions.

Host settings should expose the staff and OPAC addresses and QR codes, LAN/OPAC enable controls, and connection/revocation status. Host-on availability, IP changes, firewall rules and Wi-Fi client isolation must be documented. Same Wi-Fi does not by itself guarantee that devices can reach each other. Closing or sleeping the host makes browser access unavailable; no cloud or router port forwarding is required.

Browser staff sign-in needs per-session authentication, expiry/revocation, transport encryption with a documented certificate trust workflow, and request forgery/origin protections. Do not assume the existing desktop session or desktop pairing/certificate UI can be reused unchanged in phone browsers. Native OS functions such as file dialogs, printing and exports need browser-compatible paths. Measure capacity; keep no application-imposed client count cap.

Acceptance: test staff sign-in and allowed/denied actions from a phone browser; anonymous OPAC search and no-match results; availability after issue/return; privacy of every public response; blocked unauthenticated writes; concurrency and stale edits; session revocation; network loss, host restart and reconnect. Run the pilot with internet disconnected. See LAN_BROWSER_OPAC.md for the handoff. This is planned work, not implemented.

## Migration from other systems (e.g. Koha), owner request 2026-11-15
Libraries must be able to move their existing data into Pusthakam. Plan:
- **Moved earlier:** MARC21 / ISO 2709 / MARCXML import is built together with the catalogue in **Phase 3** (it was Phase 6), because Koha and most library systems export catalogues in MARC.
- **Koha profile:** a ready-made mapping for Koha exports: bibliographic records (MARC) with holdings in field 952 mapped to physical copies (barcode, call number, branch/shelving location, collection, item type, acquisition date, price, copy number); patron exports (CSV) to members and member categories; current checkouts, closed loan history, and outstanding and historical fines so a library can go live mid-stream. Field mappings will be checked against Koha's documentation and a real sample export before building; nothing is assumed.
- **Phase 4:** migrate members and all available circulation and fine history, including current and closed loans, renewals, reservations, and fine settlements.
- **Always:** staged wizard (preview, map fields, validate, duplicates, errors and warnings, confirm, transactional import, summary), nothing silently discarded, nothing imported without the user's confirmation.
- **Full migration scope:** carry over all data available from Koha or other source systems, including catalogue and holdings, patrons, circulation and financial history, and other exported records and settings. Validate supported mappings per source and preserve or explicitly report data without a matching Pusthakam field. Reconcile source and destination counts before cutover.

## Import workflow expansion requirement — owner request, 28 November 2026

Owner is not satisfied with the current import feature because it is too limiting. This is a requirement to expand and improve the workflow, not authorization to guess at a solution. Before implementation, obtain representative source files and identify the exact limitations across CSV/XLSX, MARC/MARCXML and Koha import: field mappings, holdings and member data, duplicate resolution, validation messages, correction/retry, preview/review, and import of history or financial data. Retain the existing safety baseline: preview before write, explicit user confirmation, transactional rollback, source/destination count reconciliation, and no silent loss of unmapped data. Status: NOT STARTED; detailed acceptance criteria await owner examples.

## Phase 1 work breakdown
1. Toolchain ready (Rust stable, MSVC Build Tools, WebView2 ✔ present).
2. `npm create tauri-app` style scaffold in place: Vite + React + TS, Tailwind, shadcn/ui init, Lucide, fontsource.
3. Rust: `paths`, `logging`, `error`, `db` (open + PRAGMAs + migration runner + 0001_core), `commands::app` (`app_info`, `get_settings`, `set_setting`).
4. UI shell: sidebar (grouped nav from brief), top bar with search/command palette, theme toggle (light/dark/system), error boundary, toasts, empty-state component. Modules not yet built render an honest "Not yet available in this version" state.
5. Tests: Rust (migration runner, PRAGMAs, settings roundtrip, checksum mismatch), Vitest (theme, nav, api wrapper), Playwright smoke against the Vite dev server with mocked IPC only for UI tests.
6. Verify restart persistence manually and by an integration test that opens/closes the DB twice.

## Requirement tracking
Requirements are tracked in `PROGRESS.md` with IDs (REQ-xxx) mapped to source files, tests and verification results.

## Startup presentation (implemented 20 November 2026)

Owner request (18 November 2026): when Pusthakam opens, display a startup loading screen for at least three seconds before showing the application. Implemented in `src/features/boot/StartupSplashScreen.tsx` and mounted in `src/features/boot/Gate.tsx`. Enforces a 3,000 ms branded splash presentation (brand mark, typography, progress bar, accessibility live region, and local sovereign badge) before transitioning into sign-in or the setup wizard. Verified with 4 unit tests in `StartupSplashScreen.test.tsx` (total 200 Vitest tests passing).

## Phase 4 calendar checkpoint

Holiday dates and recurring weekly closures are implemented in Library Settings. Issue and renewal use the same next-open-date rule. Schema 17, validation, permissions, audit rollback, persisted configuration and stale confirmations passed automated checks. Native Windows acceptance remains open; see LIBRARY_CALENDAR.md. Phase 3 real Koha acceptance remains blocked on a representative export, with native catalogue/printing checks recorded in PROGRESS.json.

## Planned report presentation enhancement — owner request, 20 November 2026

Phase 5 / REQ-RPT / RPT-FORMATS: reports must be polished and aesthetically beautiful by default, using relevant installed design and document-generation skills during development. Add an unchecked **Use simple report design** checkbox for a conventional library-management layout. Apply the choice to preview/PDF/print/styled XLSX, preserving identical data and totals; CSV remains data-only. See [REPORT_DESIGN_PLAN.md](REPORT_DESIGN_PLAN.md) for scope and visual acceptance. Planned only; no implementation credit. This does not reorder the active recovery milestone.

## Deferred public GitHub Pages website — owner request, 20 November 2026

Build later: attractive librarian-focused homepage with a clear path to trying Pusthakam, populated Blog and FAQ tabs, and a separate static/crawlable URL for every article. Include sitemap.xml, robots.txt (with correct host-root deployment), unique metadata/canonical URLs and appropriate structured data. Aim for useful search/AI-search discovery without guaranteeing rankings or citations. Use relevant installed design/writing/site skills. Authoritative scope: [GITHUB_PAGES_WEBSITE_PLAN.md](GITHUB_PAGES_WEBSITE_PLAN.md). Documentation only; no site or publishing implemented, no desktop weight/credit. This public project website is separate from Phase 7b OPAC and does not reorder the current recovery milestone.

## Daily backups and Windows installer — owner decisions, 28 November 2026

The installer installs for all users and offers `C:\Program Files (x86)\Pusthakam` as the default folder. The daily backup folder is chosen in the library setup wizard (Backups step, with a folder dialog), not in the installer, and can be changed later on the Database Backups page. Status: IMPLEMENTED; awaiting the owner's install test on Windows. See PROGRESS.md, 28 November 2026.

## "Other" library type in setup — owner request, 28 November 2026

Add an **Other** library type to the setup wizard's "Type of library" list (owner request 28 Nov 2026), for libraries that are not a school, college, university, public, special, research, institutional or private collection. Plan: new profile code `other` in `src-tauri/src/domain/profiles.rs` with general starting defaults (members/staff categories, standard loan rules), label and hint in `src/features/setup/SetupWizard.tsx` plus Malayalam text, `ProfileCode` in `src/lib/api/types.ts`; `libraries.profile` has a CHECK list in `0001_core.sql`, so a new migration (0028) must rebuild that table to allow `other` (never edit 0001). Tests: setup with `other` in `services/setup.rs` and the IPC setup test, wizard Vitest. Status: IMPLEMENTED 1 December 2026. Available in setup and Library Settings;50 focused frontend and31 native tests passed, including preservation, rollback/retry and restore. Production build/lint passed. Windows NSIS package built and6 approved icon frames verified; owner installation acceptance pending.

## Setup-wizard language selection simplification — owner request, 28 November 2026

The language selector belongs only on setup step 1. After a user chooses a language, retain the per-device preference and apply translations through the rest of setup without repeatedly showing the control. Its visible label must be **Language**, not `Language / ഭാഷ`; the dropdown options remain **English** and **മലയാളം**. Preserve entered setup data, immediate translation and accessible label association. Status: NOT STARTED; no implementation or verification credit.

## Online web demo on GitHub Pages — owner request, 28 November 2026

Owner: "we have to setup a demo staff account and opac (with a demo member login). so users can experience the app before downloading the app. this should be a web demo done on GitHub pages (for now)."

Planned: a browser-only demo under `/Pusthakam/demo/` on the existing GitHub Pages site, linked from the website with **Try the demo**. Staff demo (proposed sign-in `demo.librarian` / `demo1234`) is the real React frontend built in a separate `demo` mode with an in-browser stand-in backend and seeded sample data. OPAC demo (proposed member `DEMO-001` / PIN `1234`) is the real OPAC page with a small shim answering its eight `/api/opac/*` calls. Both share one sample library in the browser's local storage, so holds and loans show up on both sides; **Reset demo** restores the sample data. No server, no network calls, no demo code in desktop builds. Build order: OPAC demo and landing page first, then staff core flows, then read-only screens for the rest. Authoritative scope, acceptance checks and open decisions: [WEB_DEMO_PLAN.md](WEB_DEMO_PLAN.md). Status: NOT STARTED, documentation only, outside v1 scope (no weight or credit).

## Splash quotations and logo refinement — owner request, 21 November 2026

The minimum-three-second splash and local quotation rotation are implemented. Twenty primary-text reviewed short entries are enabled, with remaining source/edition checks explicit in SPLASH_QUOTE_SOURCES.md; the target of approximately 100 authentic quotations remains incomplete. Owner approved the latest teal book/P on 23 November 2026 for use throughout. Exact master and reproducible icon tooling are in branding/; app, native icon family, all seven website pages, progress monitor and LAN views now use it. See SPLASH_QUOTES_PLAN.md, LOGO_DESIGN_DIRECTION.md and the latest handoff. No new roadmap weight/credit or change to the product release milestone.

## Owner-approved usability batch - 24 November 2026

Implemented setup full-height sidebar, native Windows PDF/XLSX report Save As, title and physical-copy selection in Circulation Issue, and the functional Barcode & Printing entry point (barcode/spine labels, member cards, current-loan slips). Fixed Phase 7b LAN listener ownership at desktop startup and settings changes; runtime status now reflects actual binding. Automated and browser evidence is in PROGRESS.json. Remote-device LAN access, native save-dialog walkthrough and physical printing remain owner acceptance checks. These fixes add no task weights and do not close macOS/Linux packaging smoke tests. Historical queued/paused notes are superseded by the current task and handoff.

## Next usability batch - collecting requests, 24 November 2026

Owner requests Find book by name in Circulation > Reservations, alongside existing member-name lookup. Collect further proposed changes before implementing this next batch. Preserve barcode/accession entry, catalogue permissions and reservation eligibility checks; title search must support reservable copies including copies currently on loan, rather than blindly reusing Issue-only copy filters. Documentation only; no code change or new verification credit. Previous five-change installer and outstanding owner acceptance checks remain as recorded below.

### Renew: select from current loans

Renew tab: show all currently issued/open loans, including overdue loans, so staff can select a loan for renewal without typing/scanning its barcode. Display book title, copy barcode/accession, member and due date; support search and pagination so all open loans remain accessible. Keep direct barcode entry and the existing renewal review/confirmation, eligibility rules and Rust permission checks. Selecting a row must not automatically renew. Queued for the next combined batch while the owner proposes further changes; documentation only.

### Return: select from current loans

Return tab: show all currently issued/open loans, including overdue loans, so staff can select a loan without typing its barcode. Display book title, copy barcode/accession, member and due date, with search and pagination. Keep direct barcode/scanner entry, existing return review/confirmation, fine assessment and Rust permissions; selecting a row must not record a return. Collect with Reservations book-name search and Renew current-loan list in the next batch; documentation only, implementation awaits the owner finishing their requests.

### LAN acceptance and deferred OPAC redesign - 24 November 2026

LAN acceptance update: owner can open OPAC on the computer with Pusthakam installed, but another computer on the same network reports ERR_CONNECTION_REFUSED. Remote tab shows an OPAC title; this alone does not prove a current successful connection (could reflect earlier/cached navigation). Cross-device access remains unresolved. Next diagnostic batch: verify the exact remote URL uses the host network address and configured port rather than loopback, compare host loopback versus network-address access, inspect active bind/listener and advertised adapter/address, then test remote TCP reachability and Windows firewall/network isolation. Do not assume firewall is the cause or change firewall rules automatically. Confirm which installer/build is running before drawing conclusions. OPAC redesign is explicitly deferred until the owner says to redesign; preserve current OPAC UI in this batch. Documentation only; continue collecting requests.

### Circulation items 1-3 authorized - 24 November 2026

Reservations title/copy search and searchable paginated Renew/Return open-loan lists are implemented and built: 228 frontend tests and 35 real IPC tests passed; owner walkthrough remains pending. This supersedes their earlier collecting/queued status. LAN diagnosis and OPAC redesign were not authorized in this batch. Product weights and platform release gates unchanged.

## Linux release tooling synchronized locally - 24 November 2026

Strict Debian package/asset/startup/restart/uninstall checks and regression tests are now in D:\Pusthakam, replacing the earlier cloud-only checkpoint. REL-LINUX remains implemented but unverified until target Ubuntu packaging and interactive setup/sign-in/restart acceptance pass. macOS, physical printing and cross-device Windows LAN checks remain separate. OPAC redesign remains deferred.

## V3 browser parity and internet hosting — owner-authorized expansion (25 November 2026)

Library PC by default plus optional always-on server; local and internet OPAC/full staff access. Sequence: command inventory and shared transport; independent request/session/import ownership; permission-preserving handlers and browser file adapters; shared /staff UI; headless host and HTTPS deployment profiles; full feature/role matrix, backup/restore host migration and real-device/internet acceptance. Track partial evidence in currentTask without inflating v1 weights. STAFF_BROWSER_PARITY.md is authoritative for this expansion.


## Deferred Malayalam version — owner request, 26 November 2026

Owner requests a Malayalam version/interface of Pusthakam and explicitly says NOT to start implementation now. Record only. Status: PLANNED / NOT STARTED. Begin only after a later explicit instruction. No application source, translations, language switch, dependency, build or installer changes have been made.

When authorized, agree localization coverage (desktop, browser staff, public OPAC and printed/exported material as applicable), language-selection behavior and Malayalam terminology. Preserve library records and reconcile the older English-only CLAUDE.md convention with this newer request. Existing English functionality and confirmed public-access test are unchanged. This future requirement adds no v1 weight or implementation/verification credit.


## Malayalam implementation resumed — 26 November 2026

Owner explicitly authorized Malayalam implementation, starting with an English-default Language / Malayalam dropdown on first-run setup. Implemented persisted per-device language choice, document lang, immediate translated setup labels/profile descriptions/validation/steps, preservation of entered data, and selected locale in existing setup API. No migration, provider, network requirement or catalogue-data translation. Focused SetupWizard tests 8/8 passed, including Malayalam submission and remount persistence; initial run 7/8 exposed untranslated Continue, fixed. Initial typecheck exposed optional step index, fixed; corrected typecheck and ESLint passed. First increment only: sign-in, application modules, public OPAC, backend errors and reports remain untranslated; bundled Malayalam font, rendered shaping/mobile checks, full translation coverage and native installer rebuild remain pending. Current installed/release exe has no Malayalam changes. Next: extend translation resources and selectors to sign-in/shared app navigation/settings, then feature screens and independent public OPAC; verify font/rendering offline. Owner also confirmed temporary internet-test launcher already quit; domain cleanup complete, do not resume DNS work. V1 weights unchanged.


### Owner translation workflow

Owner chose to provide Malayalam translations through Excel. Created docs/translations/Pusthakam_Malayalam_Translation.xlsx with 1641 unique source-derived frontend/public OPAC candidate phrases, stable phrase IDs, editable blank Malayalam/notes/status columns, screen context and source references; 47 existing setup drafts are separate for owner review. Instructions include one Malayalam example, preserve brace placeholders, translate in batches, note context-dependent meanings and assembled sentence fragments. Source inventory is docs/translations/english-review.json; reproducible scripts tools/export-translation-review.mjs and tools/create-translation-workbook.py. Workbook validated by reopening: row count, unique IDs, blank owner input cells, zero formulas; extractor ESLint passed. Initial openpyxl installs to user profile and D:/workspace were denied; successfully installed only in Windows temp and generated workbook. Saved downloadable workbook successfully. This is a candidate review inventory, not a claim of exhaustive runtime/backend/report coverage. Existing setup implementation unchanged. Next: accept owner-completed workbook, match stable IDs against snapshot/current source, review placeholders/ambiguous terms, then integrate approved translations; do not treat setup drafts as owner-approved. V1 scores unchanged; no native build, database edits, commit or push.


### Approved Malayalam terminology and simpler review

Owner approved all 20 proposed common English/Malayalam terms (reply: perfect). Saved docs/translations/approved-glossary.json as the terminology authority. Use everyday Malayalam and familiar borrowed terms; avoid obscure/formal jargon. Workflow now supersedes the large blank workbook assignment: assistant drafts translations using approved terms; owner reviews small contextual batches or screens and flags awkward wording. Do not require owner to translate all 1641 candidates. Approval applies to these 20 terms only, not all existing setup drafts or future translations. Next: draft remaining UI phrases consistently, handle context and placeholders, integrate incrementally with tests and rendering checks. First-run English default remains. No application code, workbook, database or installer changed in this approval checkpoint; v1 weights unchanged.


### Malayalam shared UI implementation checkpoint

Malayalam shared UI increment implemented: reusable language selector on sign-in/recovery and Library Settings; translated authentication/recovery text, desktop/mobile navigation, bilingual command search, theme labels, startup status/tagline, online-tools shell and settings title. Setup uses same translator, with owner-approved 20 terms overriding drafts. Credentials, records, query caches, routing and backend permission/command values preserved. 3 new translation tests passed after untranslated login submit fix; 39 affected setup/recovery/AppShell/splash/settings tests passed in 5 files. TypeScript/Vite build and full ESLint passed; git diff --check passed. Initial focused run 31/32 and initial lint BOM issue were corrected. Browser source preview tool added; both attempts failed before inspecting screens (Runtime.enable timeout then Page.navigate timeout). No screenshots/layout acceptance earned. Native installer unchanged. Remaining work: rendered Malayalam font/shaping and phone header/navigation checks; translate dashboard/catalogue/circulation/members and other modules, independent public OPAC, generated reports and backend errors. Existing setup drafts/new wording beyond approved glossary remain reviewable drafts. Keep English default and simple everyday wording; owner reviews small batches, never require all 1641 workbook rows. No new v1 weights/credit, owner-data changes, external actions, commit or push.


### Malayalam core screen checkpoint

Implemented the core Malayalam screen increment with 319 draft phrases, keeping approved 20-term glossary authoritative. Dashboard counts/alerts/date controls, catalogue search/results/details/record form/saved searches, circulation issue/return/renew plus member/book lookups/current/overdue lists, member list/registration/history, shared copy-status chips and pagination are localized. Named interpolation preserves all placeholders and treats inserted user data literally. Completion messages retain structured values and re-render in the selected language without repeating transactions. Tests: initial 67/67 across 9 affected files passed; after five new workflow/interpolation tests, 58/58 across 5 files passed; final member/translation subset 10/10 passed including added placeholder parity check. Initial final-build attempt found two new test-only unsupported exact options; removed, then TypeScript/Vite production build and full ESLint passed. jsdom emits its existing canvas-not-implemented notice; no canvas dependency added. git diff --check passed. No claim of complete module translation: copy dialogs, covers, fines/reservations, imports/exports/printing, remaining settings/modules, public OPAC and unmatched backend errors still need work. No browser layout/font/native checks in this increment; previous browser-debugger timeouts remain unresolved. Added docs/translations/README.md with coverage/boundaries. Next: remaining core dialogs and fine/reservation screens, then other modules/OPAC; bundle/test Malayalam font and phone layouts before a new installer. English stays default, user-entered data and backend API payloads unchanged. Progress totals unchanged; no commit/push, installer or owner-data changes.


### Owner pause: 319-draft review workbook delivered

2026-11-26T15:12:32.816Z

OWNER PAUSE: owner will return tomorrow and requested all necessary documents updated. Stop application implementation and design until explicit resume. Created and delivered docs/translations/Pusthakam_Malayalam_Drafts_319.xlsx, a separate correction-only workbook for exactly 319 current core draft resource entries, not the earlier 1641-candidate workbook. English/Malayalam pairs prefilled; editable correction/status/notes columns, filterable inferred screen context, hidden stable phrase IDs, instructions/example, separate 20-term approved glossary. Not reviewed/OK/Changed/Question statuses prevent blank corrections from implying approval. Partial reviews are welcome. Snapshot docs/translations/core-draft-review.json and reproducible tools/create-core-draft-review.mjs + tools/create-core-draft-workbook.py saved. Reopened XLSX and verified 319 exact pairs, unique IDs, 20 approved terms, empty correction cells, no formulas; placeholder parity and exporter ESLint passed. New workbook saved successfully for download; old workbook/user work preserved. No app source edits, new translations, native build, owner-data or external-domain changes in this pause operation. Existing core screen tests/build passed in previous checkpoint; full localization and rendering/font/mobile/native acceptance remain incomplete. Next on explicit resume: accept partially or fully reviewed XLSX, reconcile IDs against snapshot/current English, validate placeholders, review questions and apply only approved corrections. Do not make owner translate all phrases or infer unreviewed rows approved. Then continue remaining core dialogs/fines/reservations, other modules/OPAC, font/mobile rendering and installer. English default, everyday Malayalam, 20 approved terms and unchanged records/API contracts remain requirements. V1 totals unchanged; no commit/push performed.


### Additional 200 Malayalam review drafts - 27 November 2026

Owner authorized 200 additional Malayalam review drafts, to review with the earlier 319. Completed exactly 200 unique new English/Malayalam pairs in docs/translations/additional-draft-pairs.json, verified against current source and against existing translation resources/glossary (no duplicates), plus Malayalam script and placeholder checks. Covers copy/cover/stock labels, fines/reservations, member fines/cards, database backups, catalogue import/export and public OPAC. Review snapshot additional-draft-review.json records stable IDs, current source references and draft-not-integrated status. Delivered new combined docs/translations/Pusthakam_Malayalam_Drafts_519.xlsx: original 319 rows followed by 200 additions, Batch column (Original 319 / New 200), correction/status/notes columns, approved terms and instructions. Original 319 workbook preserved byte-for-byte; all original review cells preserved in combined copy. Local original currently had no saved corrections, notes or reviewed statuses; no approval inferred. Workbook reopening validated 519 unique IDs, 200 exact new pairs, 319 preserved rows, empty new correction cells, Not reviewed statuses, no formulas. New exporter ESLint passed; downloadable copy saved successfully. Reproducible scripts tools/create-additional-draft-review.mjs and tools/create-expanded-draft-workbook.py saved; expanded generator refuses overwriting an existing review file. Request resumes draft preparation only: no application source/integration, installer, database, network configuration, commit or push changes. Broader implementation remains paused awaiting owner review/explicit resume. Next: owner reviews 519 workbook (partial file welcome), match reviewed IDs/English and validate placeholders before applying approved corrections. Preserve earlier 20-term glossary and everyday wording; pending modules/font/mobile/native checks unchanged. V1 totals unchanged.


### Owner-approved font bundling - 27 November 2026

Owner confirms Nirmala UI caused rendering issue and Noto Sans Malayalam fixed it; explicitly requests font included when Pusthakam is installed. Implemented app-private font bundling: @fontsource-variable/noto-sans-malayalam 5.3.0, local CSS import, Noto fallback ahead of OS fonts in sans/mono stacks, removed Nirmala fallback. Independent public OPAC embeds Malayalam WOFF2 as data URI; OFL licence retained in frontend public/licenses and embedded OPAC CSS. No system-wide font registration/admin requirement: installed Pusthakam carries and uses its own font offline; standalone font availability in Excel depends on OS installation already performed by owner. Future workbook generators now select Noto Sans Malayalam. Owner-modified/open 519 workbook and lock file left untouched; no draft wording/approval edits. Frontend build and ESLint passed, bundled WOFF2 magic bytes and dist licence checked. Focused native OPAC embedding test compiling. Initial npm install failed on default cache permissions; retry using authorized temporary cache downloaded/registered package successfully, install command finalization still pending. Existing installer not rebuilt and actual fresh-install/rendered font acceptance pending. This request resumes font integration only; remaining translations await owner review. No owner DB/external-hosting/commit/push changes.


### Automatic translation-review status

Owner requires future translation Excels to automatically set Review status to Changed whenever a correction cell is filled. Updated all three translation workbook generators with shared tools/translation_review_status.py: Excel IF formula prioritizes nonempty correction; separate optional Your review (OK / Question) input preserves manual approval/questions without breaking automatic status. Clearing correction returns to optional review or Not reviewed. Automatic calculation/full recalculation on open requested; tables and validation ranges expanded. Existing manual statuses transferred to optional input, including when expanding future workbooks. In-memory helper/table/manual-status/formula checks and four Python syntax checks passed. No current workbook regenerated/modified; owner editing 519 file is preserved. No new XLSX delivered and no Excel recalculation/runtime verification claimed; next generated file must undergo actual formula recalculation verification before delivery. Initial edit-command quoting syntax failed without changing files, corrected using patch. Scope is future review-sheet tooling only, no application translations or installer changes. Overall localization still awaits owner review; previous bundled Noto font checks remain valid. No commit/push.


### Owner completion and Monday pause

2026-11-27T12:57:37.399Z

OWNER PAUSE until Monday 30 November 2026; no further implementation/design until explicit resume. Owner reports review of all519 Malayalam terms complete. Active original docs/translations/Pusthakam_Malayalam_Drafts_519.xlsx saved with30 nonempty correction cells, no notes; cached statuses30 Changed,11 OK,478 Not reviewed. Record owner completion separately from spreadsheet metadata; do not reset statuses, discard corrections or require duplicate319 review. Read-only inspection confirmed519 rows, no Excel lock; workbook SHA256 db2a302e6665b68e3721f1a2e2325ed467be2a78ff848ec8f84a35b23072e94a. Byte-preserving completed-review backup and OWNER_REVIEW_CHECKPOINT.json saved; same downloadable workbook saved as version2. No workbook cell edits or translation integration performed in this save operation. On explicit resume, read checkpoint and reconcile all owner corrections by ID/English/placeholder parity against current source and approved terminology (including contributor and Reservations), then apply reviewed wording while preserving newer source work. Also preserve the independent latest ISBN auto-fill changes/tests and queued patron OPAC login task; these were present on arrival and not modified or reverified here. Broader remaining translations, font/rendering/mobile/native installer verification remain pending. No source tests repeated for documentation-only save, no owner database changes, commit or push. V1 totals unchanged.

## Post-v1 Koha-parity batch, Member Profile Batches 1–2 & Monday pause — 27 November 2026

2026-11-27T15:34:01.261Z

Completed outside v1 scope (no change to v1 weights):
- **Authorship & Runtime Copyright:** Updated author/copyright to Melvin Varghese (`package.json`, `Cargo.toml`, `tauri.conf.json`) and added dynamic `2026–<currentYear>` footer links (`CopyrightNotice.tsx`, `opac/index.html`) to `https://melvinvarghese.in/support/` with UTM parameters.
- **Koha-Parity Batch (all 3 complete):**
  1. **ISBN auto-fill:** Explicit **Fill from ISBN** in `RecordFormDialog.tsx` (`src/lib/isbnLookup.ts`).
  2. **Patron OPAC login & holds:** Isolated `HttpOnly; SameSite=Strict` patron session (`opac_patron.rs`), **My account** dialog, and self-service **Request hold** / **Cancel hold** (`reservations.rs`, `lan.rs`, `opac/`).
  3. **Optional Email/WhatsApp overdue reminders:** Opt-in **Email**, **WhatsApp**, and **Copy notice** actions in `OverdueLoans.tsx` (`src/lib/reminders.ts`).
- **README updated:** Replaced old SVG with `branding/pusthakam-logo.png`, rewrote for a common librarian, and aligned with commercial one-time-payment licensing.
- **Member Profile & Batches 1–2 (`0025_member_opac_auth.sql`, `0026_member_profile_fields.sql`):** Clickable member names open `MemberProfileDialog.tsx` with photo upload/removal, OPAC username + Argon2id password/PIN, `address`/`department`/`joined_on`/staff-only `notes`, live `members_summary`, one-click `members_renew`, `members_holds` (with FIFO queue position `#N`), `members_activity` timeline, and **Overview / Holds / Activity** tabs.
- **PAUSED until Monday:** Queued for Monday on explicit resume: **Member Profile Batch 3** (printable fine receipts, printable account statement, HTTP `/api/opac/patron/*` integration tests), **Malayalam 519 reconciliation**, and **PENDING_WORK Section 1** (Safety & Security Fixes).



## CI reliability blockers — 27 November 2026

Documentation checkpoint only; no application source, tests, workflow files, or release settings were changed in this update. PR #2 remains open and unmerged.

Evidence inspected:
- PR #2 workflow run **46019761127** (commit `452eb34dc157464ea4229b87ba8834f986e77c61`): [GitHub Actions run](https://github.com/melvinvarghese/Pusthakam/actions/runs/46019761127). The Rust job stopped at `cargo fmt --check` because `src-tauri/src/services/lan.rs`, `opac_patron.rs`, and `reservations.rs` did not match rustfmt. Frontend typecheck and ESLint passed; Vitest reported 2 failing tests out of 274 (272 passed): the Pager range separator differed (hyphen vs expected en dash), and a Circulation reservation test expected `circulation_place_reservation` but observed reservation-list/catalogue lookup calls instead. Later stages were skipped because their prerequisite checks failed.
- A subsequent run **46023033720** on branch `daily-backups-and-tray-startup` ([GitHub Actions run](https://github.com/melvinvarghese/Pusthakam/actions/runs/46023033720)) showed `cargo fmt --check` passing, but Clippy could not compile the Windows target because three embedded font files were missing from `node_modules`: Hanken Grotesk, Courier Prime, and Noto Sans Malayalam. The Rust source uses `include_bytes!` in `src-tauri/src/services/opac_page.rs`; the Rust job must install frontend dependencies before compiling, or the font assets must be made available through a build-independent path.
- In that subsequent run, frontend typecheck and ESLint passed, but Vitest had a worker-start failure across many test files (`[vitest-pool]: Failed to start forks worker`). This points to test-worker/resource configuration on the hosted runner; investigate and bound worker concurrency without disabling tests. The earlier two assertion failures also remain to be checked against current source/tests.

### Root causes / follow-up order
1. **Windows Rust job dependency ordering:** ensure `npm ci` (or the repository's equivalent locked install) runs before any Rust build/Clippy step that embeds files from `node_modules`. Confirm all three font paths exist on Windows before compiling.
2. **Vitest runner capacity:** inspect Vitest pool configuration and CI runner limits; use a bounded worker count or a suitable pool, retaining the full test suite.
3. **Pager assertion:** settle the intended typography (hyphen or en dash) and make component, accessibility test, and translation review source agree.
4. **Circulation reservation assertion:** inspect the test fixture and current reservation UI flow; determine whether implementation regressed or the test is asserting an obsolete interaction. Update implementation or test only after confirming intended behavior.
5. **Run all downstream stages:** after the above pass, confirm release smoke checks and Linux/macOS/Windows packaging actually execute and pass. Do not treat skipped jobs as successful verification.

### Guardrails
- Keep Node.js pinned to 22.22.2 in both jobs.
- Do not remove, weaken, or skip Clippy, Rust tests, Vitest, release smoke tests, or platform packaging checks to obtain a green badge.
- Record each command, result, runner/OS, run URL, and commit SHA. Mark CI/release work verified only after the complete required matrix passes.
- This is a handoff for a later authorized fix session; no code fix is claimed here.


## Superseded commercial release decision · 27 November 2026

The free-use and optional creator support decision dated 2 December 2026 supersedes the following historical plan.

Owner decisions:
- Pusthakam's public commercial release should offer a **30-day free trial before payment**. A new user can try the software for 30 days without paying upfront. If satisfied during the trial, the user may purchase a licence.
- The paid model is a **one-time payment**, not a recurring subscription.
- The chosen licence duration is **perpetual**: after purchasing, the customer may continue using Pusthakam indefinitely.
- **Internal pricing/update policy:** a purchase is a one-time payment that covers future Pusthakam updates. If the selling price increases later, existing customers keep their purchase and do not pay the difference or buy again to receive those updates. A later price change applies only to new purchases.
- **Customer-facing messaging constraint:** publicly communicate the 30-day trial and one-time payment. Do not separately advertise or promise the internal future-update/pricing protection; do not imply a subscription or recurring fee.
- This internal policy covers future product updates, including later version upgrades, without an additional payment for existing purchasers. It is a product entitlement decision, not a public marketing claim.

Release sequence:
1. Complete the required CI, platform packaging, security, installer and real-world acceptance checks before calling the build an official release.
2. Use a controlled beta/pilot with selected libraries before the public official release.
3. At official release, clearly explain the 30-day trial, its start/end rules, what happens when it expires, how to purchase, and how to activate a paid licence.

Still requiring owner decisions: exact trial-start trigger and clock policy (especially offline use), post-expiry access and feature restrictions, licence price, licence scope (for example, the number of library installations covered), activation/online validation and device-transfer rules, and support entitlement. Do not delete or corrupt library data when a trial expires; preserve customer data and provide a clear purchase/activation path. The exact post-expiry access policy requires owner approval.

This records product/business decisions only. No trial timer, licence enforcement, payment integration, installer, CI or release implementation was changed or verified in this documentation update.


### Monday implementation checkpoint -30 November2026

30 Nov owner explicitly resumed and asked to use all project records. Followed PENDING_WORK section1 priority: attempted existing KI-029 legacy-API regression, but offline Cargo lacks tauri-plugin-single-instance and online retry fails schannel SEC_E_NO_CREDENTIALS (0x8009030e) fetching crates.io index. KI-029 remains unchecked; no new installer can be built until dependencies are available. Completed source changes: reconciled all519 workbook IDs/English/placeholder sets against snapshots, imported30 owner corrections plus confirmed reviewed defaults into src/lib/reviewed-malayalam.json. REVIEW_INTEGRATION.json pins source workbook hash, corrected keys and normalization (surrounding whitespace only; spelling preserved exactly). Explicit workbook completion is approval even though cached row statuses remain mixed; workbook itself untouched. Latest corrections override earlier glossary where overlapping. NOTE: resource availability is not full screen localization; previously unwired additional200 phrases still need screen integration. Implemented documented setup refinement: selector only step1, label Language, English/Malayalam choices, locale retained on later steps and setup submission. Marked that item done in PENDING_WORK with evidence. Verification: restored frontend dependencies with npm ci after missing vitest/tsc/eslint;58 focused tests in setup/translations/catalogue/circulation passed. Initial final build hit intentional-dictionary-overlap TS2783; corrected overlay typing; final TypeScript/Vite production build and full ESLint passed. Existing chunk-size warning only. No native/installer/browser/font rendering acceptance earned in this turn. Other library type, import examples, demo decisions, cover lookup control and deferred Koha/report features remain open as documented; not implemented here. No database/owner workbook/installation/external configuration/commit/push changes. Next unblock: in normal Windows PowerShell try cargo fetch --manifest-path D:\Pusthakam\src-tauri\Cargo.toml; then rerun KI-029 test and build Windows installer from completed frontend using documented release scripts. Do not disable certificate validation to work around TLS.


### 30 November: additional reviewed wording connected

Continued reviewed Malayalam integration across BookCover, CopyDialogs, ExportDialog, Reservations, Fines, DueSlip, MemberFines and MemberCard. Connected 115 literal UI locations plus shared table/option labels, form submit labels, validation/success messages and settlement dialog titles to existing reviewed resources. Stored enum values, identifiers and user catalogue/member data remain unchanged. Partial coverage: dynamic sentences, some accessibility labels and unreviewed wording still fall back to English; OPAC localization and visual/native acceptance are not complete. Existing affected suite: 65 tests passed across seven files; TypeScript check, production build and full ESLint passed before the final title/test adjustment. Added bilingual payment workflow regression; first run failed because the test expected a book title in a dialog that only displays the member; corrected the assertion to check the unchanged member name/number. Final regression and static checks are running. Offline native retry still fails to resolve tauri-plugin-single-instance; no installer produced. Owner workbook untouched. No v1 scope/weight changes, commit or push.

Final follow-up: all19 circulation tests passed, including the new Malayalam payment workflow. It verifies translated dialog/payment labels, unchanged member number and cash API enum, exact minor-unit settlement payload and live switch back to English. TypeScript and full ESLint also passed after the settlement-title change. Combined affected suite has66 distinct tests (65 original plus1 new); not a full repository suite. Production build passed before the final title/test adjustment; final typecheck covers that adjustment. Native installer remains blocked by unavailable Rust dependency; no visual/native acceptance claimed.


### 30 November: Windows upgrade startup repair

Migration line-ending compatibility fix verified using11 focused Rust tests in an isolated Cargo harness that compiles the actual repository migrations.rs and embedded SQL, with a minimal error-type adapter. Ten repository migration tests plus one private owner-snapshot upgrade test passed. SQLite backup API created the isolated copy from a read-only, no-WAL source; original owner DB unchanged. Snapshot upgrades from24 to27, reopens, retains counts for catalogue/copies/members/loans/covers/fines/staff and passes integrity_check and foreign_key_check. Regression covers mixed historic CRLF1..15/LF16..24, unchanged recorded checksums/timestamps, fresh setup and SQL-tampering rejection. Initial harness compile hit a test-only SHA2 formatting error, corrected before11pass. Full app debug test build was canceled after dependency compilation in favor of focused harness; direct rustc harness attempt lacked release rlibs and did not run. These are not full app/native GUI tests. rustfmt applied to migration runner. npm.cmd run build:windows frontend build passed; Rust release compilation in progress. Actual root cause is line endings, superseding earlier speculative WebView2/profile troubleshooting. Native startup acceptance pending corrected installer.


30 November packaging follow-up: Corrected Windows NSIS installer successfully rebuilt with npm.cmd run build:windows after migration line-ending repair. TypeScript/Vite passed; optimized Rust release finished in6m03s; makensis produced8.07MiB installer at D:\Pusthakam\src-tauri\target\release\bundle\nsis\Pusthakam_0.1.0_x64-setup.exe. Existing Vite chunk-size and unused brand_browser_page warnings only. Source fix and10 repository migration tests plus private owner-snapshot test (11total) passed through isolated real-module Cargo harness. Real library file unchanged; isolated copy upgraded24to27, reopened, retained existing record counts and passed integrity/foreign-key checks. No checksum/history edits to owner database, no restart or unrelated process termination. .gitattributes pins SQL migration line endings toLF; no applied SQL files edited. New installer is concrete and ready for owner to install over current version; native GUI acceptance remains pending and PENDING_WORK records that release blocker. Earlier WebView2 hypothesis is superseded by owner confirmed migration0016 error. No commit/push.


### Branded Windows build completion (recorded 2026-11-30T23:34:45.680Z)

Reconnected and saved previously interrupted final build record. The 30 November Windows installer build passed TypeScript/Vite, optimized Rust (5m04s) and NSIS packaging. Installer and uninstaller explicitly use the approved teal P icon. Rechecked actual installer PE resources: all six approved ICO frames match exactly; generated NSIS script confirms both icon paths. Installer is 8473467 bytes (8.08 MiB), SHA256 b7f2cdfc150506fb4e02b995785416d6dc440d92b1e05c731b842669ac8025f4. It includes the shared Language-only label, English/Malayalam options, reviewed translations and migration startup repair. Earlier source-only label and build-pending notes are superseded. Owner confirmed startup of the earlier repaired package; interactive acceptance of this latest branded installer remains pending. No installation, library data, commit or push changes.

Installer: `D:/Pusthakam/src-tauri/target/release/bundle/nsis/Pusthakam_0.1.0_x64-setup.exe`


### KI-029 verification complete - 1 December 2026

KI-029 verified on 1 December 2026 (owner timezone). Native retired-route regression passed: all6 retired endpoints return404, serverFingerprint is absent and OPTIONS has no wildcard CORS. Companion staff_web browser login/session integration test passed: cookie rotation, permission enforcement, independent logout and continued other-session access. Initial regression failed400 because its GET fixture incorrectly sent a body; corrected only cfg(test) request construction, retaining strict404 and security assertions. No production code or installed database changes. Two focused tests passed; not the entire native suite. Existing unused brand_browser_page warning remains. Prior Cargo dependency/TLS blocker superseded for these checks. KI-029 closed in PENDING_WORK/KNOWN_ISSUES; KI-028 LAN HTTPS decision and other security work remain open. No installer rebuild, commit or push. Next: remaining Malayalam coverage.


### Malayalam approved-wording integration - 1 December 2026

Approved Malayalam coverage expanded in ImportDialog, BackupPage and AccessionPage:83 literal UI locations plus source/field/status label renderers and matching import warnings/errors. Reused reviewed519 resources/glossary; no new translation drafts or Excel edits. Added bilingual regressions for preview-before-import, unchanged file and merge-policy API payload, and explicit restore confirmation with unchanged backup filename. All41 tests across ImportDialog, catalogue, BackupPage and PrintingPage passed. TypeScript/Vite production build and full ESLint passed. Non-failing jsdom canvas notice and existing Vite chunk-size warning observed. Dynamic/unreviewed sentences, some accessibility templates, other modules and independent OPAC remain incomplete. Source-only: current installed/branded installer predates this batch; no native rebuild, database, installation, commit or push changes. Next continue remaining approved UI text, then audit uncovered phrases before creating more drafts.


### Online cover switch implemented - 1 December 2026

Library Settings now controls shared automatic ISBN cover lookups for desktop, browser staff and OPAC. Default on preserves existing behaviour; saved covers and local uploads remain available when off. Rust validates the boolean and enforces settings permission through the existing command. OPAC search carries the policy, with missing/false values suppressing remote fallback.49 focused frontend tests and4 native checks passed; production build and ESLint passed. Windows packaging is in progress. New setting/help text is currently English pending future Malayalam wording review. See README privacy section and TESTING_STRATEGY.


Online-cover packaging follow-up (2026-12-01T00:46:54.057Z): Windows installer build passed;8486855bytes, SHA256 d56d6ac297e292d027067f02811e06b97d0c74217b7a9e3e264069f5cd0c23e0. Includes previous Malayalam batch. Automated feature acceptance passed; owner UI acceptance pending.

## Owner requirements recorded 1 December 2026

Status: PLANNED; documentation only, implementation and verification pending.

1. **Membership end-date picker:** On the member/patron page, replace `Renew (+365d)` with **Renew Membership**. Clicking opens a calendar/date picker so staff choose the new membership end date instead of applying a fixed365-day extension. Save only after confirmation; cancellation must leave membership unchanged. Preserve backend permissions, validation and audit trail. Cover custom dates, cancellation and persisted expiry in regression tests.
2. **Full public product name:** Use **Pusthakam Library Management System** as the full name in public-facing website, search metadata and pre-installation product presentation. Keep the installed app name, shortcut and window display as **Pusthakam**. Preserve the existing application identifier, data paths and upgrade compatibility. This is a naming/presentation requirement, not a new application identity.
3. **Startup quotation relevance:** Owner reports unrelated quotes during startup. Review the actual active quote pool and retain only authentic, correctly attributed quotes directly about reading, books or libraries. General inspiration/philosophy quotes without that connection must be removed. Check primary/reliable sources before approving wording and attribution; do not invent replacements or mark unverified quotes approved. Track sources in SPLASH_QUOTE_SOURCES.md.

Next implementation: membership renewal date picker, then public naming and quote-pool review. Existing installer does not include these changes. No source, database or installer changes in this note-taking update.

## OPAC member accounts and hold notifications - 1 December 2026

Status: PLANNED; requirements recorded, no application changes in this update.

- **Forgot password:** Add a visible **Forgot password?** link to member OPAC sign-in. Open an accessible popup stating: "Please contact library staff to have a new password assigned to your account." Include a clear close action; this is staff-assisted recovery, not email/SMS recovery.
- **Automatic member credentials:** On member creation, generate a username from the full name in lowercase with spaces removed. Resolve collisions with sequential numeric suffixes: alanjames, alanjames1, alanjames2. Enforce uniqueness atomically in the backend. Initial password is the member phone number without country code, as requested. Hash passwords; never retain plaintext in logs or audit records. Do not overwrite an existing member-chosen password when editing a name/phone or upgrading. Before implementation, define behavior for missing/invalid phone numbers, international number parsing, non-Latin names/punctuation and current username length/character limits without silently inventing credentials. Apply consistent rules to all supported creation paths, including imports, with explicit handling for incomplete rows.
- **Member password changes and admin reset:** Members can change their own password in OPAC. The library admin can assign a new password even after a member changes it and later forgets it. Keep staff reset permission checks and audit records; staff assign a replacement, never retrieve the old password. Review session invalidation on reset/change. Existing source already has member-profile OPAC credential editing and a backend hashed-password update path; do not mark the complete requested workflow done on that basis.
- **OPAC hold notifications:** Notify the library admin in the app/staff portal when a member successfully places a hold through OPAC. Show the member, book and placement time with a link to the relevant hold. Create the notification only after a successful hold; avoid duplicates for retries or rejected requests. Persist unread/read state so a request made while staff are signed out is visible later. An in-app notification is the working interpretation; no email/SMS delivery requested. Final placement and read/dismiss behavior remain implementation details to define.

Acceptance checks pending: collision numbering and concurrent creation, phone normalization and absent-phone handling, password hashing and permissions, member password change and admin reassignment, recovery popup accessibility/mobile behavior, and a real OPAC hold reaching an admin notification without duplicate/failed-hold alerts. No existing members, credentials, library data or installer modified.

## Member label/card photo option - 1 December 2026

Owner acceptance: Melvin tested member photo upload and reports it works. This confirms that tested upload path only, not all image/printing cases.

New requirement (PLANNED): Add an **Include photo** checkbox to the member label/card printing dialog. Staff can print with or without the uploaded member photo. The preview and printed output must both obey the choice. Unchecking must keep the saved photo on the member profile; it must not remove or change the uploaded image. Keep member name, number/barcode and other card details available in either mode. Keep the checkbox itself outside the printed card. Default selection/persistence is not specified by the owner yet; resolve during implementation without claiming it as an owner decision.

Source inspection: src/features/members/MemberCard.tsx currently renders any saved photo unconditionally inside print-area and uses window.print(). No application changes made in this note-taking update. Regression checks pending: uploaded photo with checkbox on/off, unchanged saved photo after printing without it, and member with no photo. Physical print acceptance remains pending.

## Separate periodical Volume and Issue - 1 December 2026

Status: PLANNED; owner requirement recorded only.

Periodicals must offer separate **Volume** and **Issue** fields, e.g. Volume:10 and Issue:2. Staff choose which to fill: volume only, issue only, or both; neither field is individually mandatory. Display only supplied values with their correct labels. Define handling when both are empty during implementation. Preserve entered identifiers as text so combined/special issue designations remain possible.

Current schema inspection: issue_number is required and unique per subscription. Implementation must add a new migration rather than edit applied SQL, preserve existing issue identifiers unchanged without guessing volume, and review uniqueness so Issue2 in Volume10 and Issue2 in Volume11 can coexist. Carry both fields through persistence, API types, create/edit forms and relevant list/detail/print/export views where available. Cover volume-only, issue-only, both, repeated issue numbers across volumes and existing-data upgrade in tests. No application or database changes made in this documentation update; existing installer unchanged.

## Catalogue search control alignment - 1 December 2026

Status: PLANNED; owner screenshot confirms visible misalignment in the saved-search section of Catalogue. The saved-search dropdown, Search name text input and Save search button sit at different heights because labels/help text occupy different space. Align control baselines and heights, with labels above and help text below their controls. Review the main search/filter row as part of this small layout fix. Preserve accessible labels, focus rings, help associations and existing search/save behavior. Check English and Malayalam, desktop and narrow layouts, allowing sensible wrapping without horizontal overflow. No application code changed in this note-taking update; visual acceptance pending.

## Classification and Authorities catalogue links - 1 December 2026

Status: PLANNED; owner requirements recorded only.

In Classification & Authorities, make each of these entries clickable and show matching books held by the library:

1. Author name -> books by that author.
2. Classification schedule -> books classified under that schedule.
3. Category -> books assigned to that category.
4. Publisher -> books from that publisher.
5. Subject -> books assigned to that subject.

Use a clearly labelled filtered catalogue result view with the selected entry visible, result counts, pagination and an empty state; preserve normal catalogue permissions and record-detail navigation. Match the actual author/publisher/category/subject relationship or identifier rather than relying on a general text search. For classification schedules, define exact-class versus descendant-range behavior against the existing classification model during implementation, so the displayed scope is clear. The owner used "categories schedule"; map it to the corresponding category list after inspecting the current page rather than creating a new taxonomy. "Available in the library" here means library holdings, including currently issued copies with their status shown; do not silently restrict to currently lendable copies. If an Available now filter is offered, retain it as an explicit choice. Preserve separate editing actions and accessible keyboard navigation. Verify all five links, correct matching/exclusion, empty results, pagination and back navigation. No application, database or installer changes made in this documentation update.

## Acquisition requester autocomplete - 1 December 2026

Status: PLANNED; owner requirement recorded only.

Replace the plain acquisition-request **Requested By (Patron / Department)** experience with selectable suggestions while staff type. Use case-insensitive name-prefix matching: A shows member/department names starting with A; AL narrows to names starting with AL, including ALAN. Clicking a suggestion fills/selects that requester without typing the full name. Member entries must show **name and member number** to distinguish people with identical names. Clearly distinguish department suggestions from member suggestions.

Inspect existing member department data and configuration before choosing a department source; do not invent a separate duplicate department registry. Preserve existing free-text requester values and historical acquisition requests. Review whether new selections need a stable member/department reference in addition to the display text, and migrate safely if needed; existing requests must remain readable. Retaining free-text entry for unlisted requesters is not explicitly decided by the owner. Handle empty/no-match states, keyboard selection/Escape, focus and accessible combobox semantics, responsive layout, and stale/out-of-order responses. Avoid exposing unnecessary personal information in suggestions. Test narrowing A -> AL, member number display, same-name disambiguation, department selection, persisted selected requester and existing request compatibility. Current source inspection confirms requestedBy is a manually entered string. No application, database or installer changes in this note-taking update.

## Signed-in OPAC book requests into Acquisitions - 1 December 2026

Status: PLANNED; owner expanded the existing patron purchase-suggestion roadmap item. Implementation and verification pending.

Add a **Recommend / Request a book** action for authenticated OPAC members. The form must collect the same book-detail fields as the admin acquisition-request form, with equivalent validation and required/optional behavior. Inspect the actual admin form before implementation so fields remain consistent. Staff-only approval/order controls are not member-editable book details.

On Submit, persist a pending acquisition request and show it in the admin/staff **Acquisitions** request queue, identifying its OPAC origin, requesting member name/number and submission time. Derive requester identity from the authenticated session, never from a supplied member ID or a typed requester. Staff can review it through the acquisition workflow; submission must not automatically approve or order the book. A separate pre-acquisition suggestion queue is not required: this owner clarification puts submitted requests directly into Acquisitions for staff review. Do not leave two competing intake workflows from the older deferred plan.

Members must be signed in to submit; protect the real endpoint as well as the visible form. Use existing session/CSRF validation, input limits, transaction/error handling and appropriate duplicate-submit protection. Show clear submission success or validation errors without losing entered details. Verify anonymous rejection, valid member submission, all matching book fields, correct requester identity, persistence and staff visibility, no automatic approval/order, and repeated-submit behavior. Whether members also see request status/history is not specified. No source, database or installer changes made in this note-taking update; release scheduling remains unchanged until implementation is resumed.

## Four authorized member/OPAC improvements - implementation checkpoint 1 December 2026

This supersedes earlier PLANNED wording only for owner items1,8,7,4: selected membership expiry, Include photo printing checkbox, admin OPAC hold notifications and Forgot password staff-contact popup are implemented.49 focused frontend tests,134 service tests and17 database tests passed; desktop and browser-staff permission checks passed. Final strengthened actual-notification payload check and Windows packaging pending. Other December1 requests remain planned.

Membership renewal saves only after confirmation and requires a real date later than existing expiry and not in the past. Photo inclusion defaults on per dialog, preserving previous behavior; excluding it never removes saved photo. New successful OPAC holds generate one persistent notification in the same transaction; failed/duplicate holds generate none. Admin dashboard polls every30 seconds and shows up to100 oldest unread notifications, with exact-reservation links including closed holds. Mark as read is shared library acknowledgement and audited. Previously existing holds are not backfilled. Forgot password opens a keyboard-accessible native dialog directing members to staff; no credential reset/password change automation added.

## Four authorized member/OPAC improvements - final1December2026

Owner-requested items1,8,7,4 completed and packaged: Renew Membership opens date selection and requires confirmation; Include photo controls card preview/print without changing saved photo; new successful OPAC holds create persistent admin dashboard notifications with member/book/time, exact reservation links and Mark as read; Forgot password OPAC dialog directs members to library staff.49 distinct focused frontend tests,134 native service tests and17 database tests passed, plus strengthened notification-write rollback regression. Final actual-notification/expiry/permission command test passed on desktop IPC and browser staff HTTP. Production TypeScript/Vite build, ESLint, rustfmt and diff checks passed. Windows NSIS build succeeded (optimized Rust5m29s); all6 approved icon frames verified. Installer 8460212bytes; SHA256 b751c8b6db18fe090479ff8f8e06f366a78d4128b8eaf4dfe3b327b9a500a937. Physical installation, native calendar/printed card and two-device OPAC acceptance remain owner checks. No owner database, installation, commit or push changes. New text has English fallback and is not newly owner-reviewed Malayalam. All other requested changes remain queued.10:15 fallback automation paused after owner resumed; no duplicate task running.

This supersedes the earlier PLANNED/in-progress checkpoints for these four items only. Installer: `D:/Pusthakam/src-tauri/target/release/bundle/nsis/Pusthakam_0.1.0_x64-setup.exe`.

## Queued December requests resumed

2026-12-01T10:16:14.231Z

Owner authorized proceeding with the previous installer walkthrough pending. SRCH-CATALOGUE saved-search controls now share a desktop row and stack at narrow widths. The main search controls already use matching heights. Both focused Catalogue suites passed (29 tests). Added the full public product name to the website home/download pages and the Windows setup caption. English/Malayalam visual checks, website checks and installer compilation remain pending. Next: verify these changes and continue the remaining December requests.

## Queued December requests in progress

2026-12-01T10:22:28.446Z

Saved-search alignment passed 29 focused tests and type checking. Public name added to website home/download and Windows setup caption. Removed 14 startup excerpts whose wording lacked a direct reading, books or libraries connection. All 26 boot tests passed, including historical source hash checks. Fresh web retrieval returned 401; original-page review gaps remain. Periodicals now has separate Volume and Issue through form, API and migration 0030; requires at least one and preserves old issue text. Periodicals tests running. The installer build started before the quote and periodicals edits and cannot verify them. Next: finish periodicals upgrade and workflow checks, repackage, and continue the remaining account, authority and acquisition requests.

## Periodicals volume and issue verified in focused checks

Five Periodicals frontend tests, six native serial service tests and TypeScript passed. In-memory migration 29 to 30 preserved the legacy issue row and existing notes, upheld uniqueness by subscription and volume/issue, and passed foreign_key_check. Volume-only, issue-only and combined identifiers are accepted. Both blank is rejected. Existing generated designations remain intact. Next: acquisition requester prefix suggestions using active member names and existing department values. Windows installer packaging and bilingual visual acceptance remain open.

## Acquisition requester suggestions implemented

2026-12-01T10:30:01.970Z

Staff acquisition request form uses selectable member and department suggestions with a prefix query keyed to the active input. Department options come from existing active member records. Members include their member number in the saved display text, and staff can continue entering free-text requesters. Rust enforces acquisitions.write and returns only names and member numbers. Native transport regression, frontend suite and TypeScript are running. Next: authenticated OPAC book submissions and the remaining December requests.

## Authenticated OPAC book request wired to Acquisitions

2026-12-01T10:33:13.309Z

Signed-in OPAC now renders the matching book fields and submits to a session- and CSRF-checked route. Migration 0031 links requests to the authenticated member and deduplicates retries by member and submission key. Staff see pending OPAC requests with member name and number through the existing queue. Shared field validation and persistence preserve staff requests. TypeScript and four Acquisitions tests passed for requester suggestions before the OPAC changes. Windows setup caption built successfully in the earlier snapshot. Next: verify the real OPAC route and continue account and authority work.

## Catalogue authority links and OPAC credential flows implemented

2026-12-01T10:40:31.494Z

Added relationship-scoped Catalogue navigation for authors, publishers, subjects, browse categories, complete classification schemes and class prefixes. Scoped results retain issued holdings, exclude withdrawn-only records, paginate normally and preserve the chosen Classification tab on Back. In OPAC, members can change passwords and staff resets revoke active sessions. New member creation assigns a unique OPAC username and uses a normalized phone password when parsing succeeds. Existing credentials stay intact on name/phone edits. These code paths are pending combined verification. Next: run all focused checks, inspect responsive layouts, and package a single Windows build of the batch.

## Queued December features passed combined automated tests

2026-12-01T10:48:30.965Z

All nine queued changes are in source. TypeScript, ESLint, OPAC JavaScript syntax, 104 focused frontend tests and all 172 Rust library tests passed. The Rust suite covered relationship-filtered holdings, periodicals, authenticated OPAC book request retries and password change/staff reset. Requester suggestions passed earlier desktop IPC prefix checks. Full IPC with the new viewer denial and new-member credential regression is running. First Edge layout session timed out navigating to the local preview and will be retried. Next: finish IPC and browser layout checks, then package the batch.

## Desktop and browser checks passed, installer building

2026-12-01T12:29:32.889Z

All 41 desktop IPC tests passed, including credentials and requester prefixes, member-number disambiguation, and viewer denial. The requester test passed again via browser staff HTTP. Edge geometry passed at 1366px and 390px in both English and Malayalam. The saved-search controls share a desktop baseline and height, stack in order at 390px and keep their help below the text box. No horizontal document overflow appeared. The second Edge attempt used an invalid unquoted attribute selector in the harness and was corrected. A focused Koha import rerun is checking the final adjustment for reserving upcoming member numbers. The Windows NSIS build is running.

### December implementation details

- The website home and download pages and the Windows setup caption use **Pusthakam Library Management System**. The installed app, shortcut and window retain **Pusthakam**.
- The 86 active startup quotations retain their existing review records. The relevance pass removed 14 excerpts. Fresh primary-source retrieval remains open in SPLASH_QUOTE_SOURCES.md.
- New members and Koha patron imports receive an OPAC username based on lowercase ASCII letters and digits from the full name. Numeric suffixes resolve collisions. Names that produce fewer than three characters use `member-<id>`. The initial password uses the normalized local phone digits when unambiguous, including compact Indian country-code forms and explicitly separated international codes. Missing or ambiguous phones leave the password unset. Existing contact-based verification remains available for accounts without an assigned password. Editing a member's name or phone preserves their credentials.
- A member changing their password supplies their current credential. Staff can use the existing member profile editor to assign a replacement. Both actions invalidate active OPAC sessions and record an audit entry.
- Migration 0030 preserves existing serial issue designations as text. The add-issue form accepts Volume, Issue, or both and requires at least one. Uniqueness is per subscription and designation pair.
- Catalogue links use the chosen contributor, publisher, subject, category, scheme or class. Class links include the code prefix within the same scheme. Results count non-withdrawn holdings and include issued copies. Search and pagination run within the scope, and the explicit Available now filter remains available.
- Acquisition requester suggestions display up to 20 matches from active members and their departments. A member selection saves the name and member number as display text. Historical requester text and manual entry are supported.
- Migration 0031 links submitted OPAC book requests to the authenticated member. A repeat submission key returns the existing request. Pending requests appear directly in staff Acquisitions with their OPAC origin and the member's name and number. The staff approval workflow governs further processing.

## Nine queued changes implemented and Windows installer ready

2026-12-01T12:40:53.565Z

Implemented and packaged the nine queued December requests. The 104 focused frontend tests, 172 Rust library tests and 41 desktop IPC tests passed. Requester suggestions passed browser staff HTTP, the final Koha import rerun passed, and Edge confirmed Catalogue alignment in English and Malayalam at 1366px and 390px. Migration 0029 through 0031 preserved historical Periodicals and Acquisitions rows in an isolated fixture. TypeScript, ESLint, Rust formatting, OPAC JavaScript syntax and diff checks passed. The Windows NSIS installer is at src-tauri/target/release/bundle/nsis/Pusthakam_0.1.0_x64-setup.exe, 8528048 bytes, SHA-256 990bbd55918a3c5d132676df2fbc51728b26f179d887b56ee7dac2389a3b7f85. Outstanding acceptance includes the physical installation, printer and two-device OPAC walkthrough. The 86 retained quotes use the November review and checksums. Fresh sources failed via both web tools and direct fetch. Next: validate the installer on the owner machine when available. The roadmap's macOS and Linux smoke milestone remains open.

## Member statements and designed report outputs implemented

2026-12-01T13:18:40.317Z

Member Fines reuses the Circulation payment receipt and opens a printable all-pages assessed-fines statement with currency-separated balances and a consistency check between pages. Reports include library identity, filters and generation date in preview and exports. Both modes style XLSX with typed dates/numbers and repeatable headings. PDF wraps long labels and titles and paginates repeating headings. CSV behavior is preserved. Embedded OPAC HTTP coverage now includes session, hold/cancel and logout as well as request/password flows. Initial frontend suite passed 66 of 67 and needed a command-specific report mock after the new library lookup. Initial Rust compile failed because chrono was unavailable. Corrected both. ESLint passed. Native/frontend reruns and visual export sample checks are in progress.

## Member Profile Batch 3 and report designs implemented

2026-12-01T13:26:57.185Z

From Members > profile > Fines, staff can print individual payment receipts from settlement history or preview and print the full fine account statement with balances by currency. OPAC loopback HTTP coverage includes session, login, hold, cancellation, logout, book requests and password changes. Reports use the polished design by default and offer simple preview, print, PDF and XLSX with the same report data. CSV behavior is unchanged. All 68 focused frontend tests, production build and lint passed. All 174 native tests passed before the final PDF contrast/wrapping adjustment. Four final export tests passed after it. Both final two-page PDF samples were rendered and inspected. Both workbooks reopened with 45 matching rows and reconciled currencies. Physical print, native Save As and Windows installer rebuild remain open. Native PDF still uses WinAnsi and has limited non-Latin script support. Next: run those native acceptance checks on a rebuilt package if needed.

## Malayalam report PDF rendering verified in Edge

2026-12-01T16:12:54.326Z

Reports with text outside the direct PDF encoding, including Malayalam titles and library names, open the browser print dialog through Export PDF. The selected report design and current report snapshot are preserved, with the bundled Malayalam font in both print font stacks. The 16 focused report tests, production build and ESLint passed. An isolated Edge run used the production Reports UI with synthetic staff responses to generate polished and simple PDFs. Both pages were rendered and visually inspected. pypdf confirmed self-contained Noto Sans Malayalam Type 3 glyphs in both PDFs. Exact copy/extraction failed for the shaped Malayalam in the sample. A Windows installer rebuild and native WebView2 print dialog check remain open. Next: test Export PDF and Save as PDF from the rebuilt application with a Malayalam library name and title.

## Owner approved English report wording

2026-12-01T16:17:52.176Z

Report documents use English for built-in titles, headings, column labels, and summaries in preview, print, PDF, XLSX, and CSV, regardless of the interface language. Library names, book titles, member names, and other source text retain their entered language. The on-screen Reports controls remain eligible for normal app localization. Keep generated report wording out of the Malayalam review queue. This is a documentation decision. Next: rebuild the Windows installer and verify a PDF report containing Malayalam source text in the desktop print dialog.

## Development backlog and release handoff saved

2026-12-01T16:45:26.768Z

Member Profile Batch 3, both report designs, and browser-generated PDF rendering for Malayalam report data are implemented. Generated report wording is English and source text stays in its entered language. Edge verified Malayalam visually in both designs. Exact PDF text extraction is limited. The current installer predates these changes. The immediate next step is npm.cmd run build:windows, then Windows acceptance for Malayalam PDF, fine receipts, the full fine statement, physical printing, and native Save As. The next weighted v1 milestone remains macOS and Linux smoke testing. The wider backlog includes Malayalam interface coverage, example-driven import improvements, a sample-data web demo, staff network protection and hosting, commercial release decisions, documentation, and pilots. Documentation checkpoint only. Prior verification evidence is retained. See the [consolidated handoff](SESSION_HANDOFF.md) and [open checklist](PENDING_WORK.md).
<<<<<<< Updated upstream
=======

## Windows installer rebuilt for member statements and reports

2026-12-02T01:33:58.488Z

The Windows NSIS rebuild succeeded from commit 71d71ba. The installer includes Member Profile Batch 3, polished and simple report designs, and browser-shaped Malayalam source text in report PDFs with English report headings. Installer at src-tauri/target/release/bundle/nsis/Pusthakam_0.1.0_x64-setup.exe, 8550644 bytes, SHA-256 154070112cdd6a70295d6ffa650a7f9f2271917f1316e368638255d8fa974347. All 6 approved icon frames match. The production build, 20 focused frontend tests, and both targeted desktop IPC checks passed. The native print dialog, installed-library walkthrough, and physical printer acceptance remain pending. Next: install on Windows, open the existing library, save a report with a Malayalam title using Export PDF and Save as PDF, and print a fine receipt and the full account statement. The weighted v1 milestone remains macOS and Linux package smoke testing.

## Original report and release-plan gaps corrected in source

2026-12-02T03:17:09.178Z

Added dedicated Department, Catalogue, Available Copies, Issued Loans and Stock Verification reports using the existing English report and export workflows. Added the Phase 1 Playwright smoke tests and CI job, and made missing release packages fail CI. The tracker now leaves broader report-format, physical printer/scanner, hosted CI and large Koha benchmark acceptance open. Scores are recalculated from existing weights. Report and browser tests are running. Next: finish local verification and run the hosted matrix on an authorized CI change.

## Original report coverage verified on desktop and staff HTTP

2026-12-02T03:35:56.499Z

Members by Department, Catalogue, Available Copies, Issued Loans and Stock Verification now appear in Reports with English headings and the shared export controls. Seventeen focused frontend report tests passed. The native data and permission regression passed through desktop IPC and staff HTTP. Workflow YAML checks passed. Both Edge smoke tests passed with exit code 0 on bundled Node 24 using the existing Vite server. An earlier Node 26 run passed both assertions but stalled before its final summary. The production frontend build and strict Rust Clippy passed. Clippy initially found an overly complex type annotation in the OPAC credential query. A local type alias resolved it. Physical print and scanner acceptance, full report-format acceptance, the large Koha benchmark, and hosted CI acceptance remain open. The next release milestone is the hosted package matrix, including macOS and Linux smoke tests. The previous Windows installer predates these changes.

## Scaled Koha import verification

The Koha IPC regression passed the representative MARCXML reconciliation and a scaled synthetic import of 10,000 titles and 20,000 copies. Preview and commit counts agreed with zero failed records. Preview took 17.04 seconds and commit took 107.42 seconds, for 124.46 seconds total. Windows reported a 160.61 MiB peak working set for the test process. The offline Windows installer build and full report-format acceptance review are in progress. Hosted CI for these changes requires approval to publish a branch.

## Large catalogue search check

Reconciled 10,000 Koha titles and 20,000 copies after the catalogue query fix. Preview took 25.71 seconds and commit took 117.36 seconds in the rerun. The title query returned the expected record and both copies in 84.17 ms. The separate memory run measured 160.61 MiB peak process working set. The Windows installer that includes both the print and search fixes is still building, and focused catalogue unit checks are in progress. Hosted CI stays pending under the owner's local-only decision.

## Windows and Linux release scope · 2 December 2026

The v1 desktop release targets Windows and Linux. macOS packaging and native acceptance are outside the release scope. Windows keeps its NSIS installer. Linux keeps Debian and AppImage packages, with native Ubuntu acceptance pending. The retired REL-MAC task and its four points were removed from the active score, with all other task weights preserved. The desktop release gate requires both in-scope platform tasks. The owner’s local-only instruction remains in effect.

## English-only interface · 2 December 2026

The owner retired the Malayalam interface translation initiative on 2 December 2026. Setup, sign-in, staff screens and the public OPAC use English interface text. Keep Malayalam and other Unicode library data searchable and printable. Preserve existing database locale values and historical translation review material. Existing language preferences are ignored. No roadmap weights changed.

## Original phase audit · 2 December 2026

- Phase 0: The first committed roadmap (0d0ad17) and the architecture, product specification, database design and decisions documents are present.
- Phase 1: Search and keyboard navigation, theme, error states and offline restart evidence exist. The plan explicitly lists shared toasts and a reusable empty state. Current workflows use inline alerts and individual empty states. Decide whether to retain that implementation or deliver the originally listed components. Full hosted smoke and a clean local browser-runner exit remain open.
- Phase 2: Setup, custom fields, roles and module visibility are implemented. The Optional modules panel incorrectly says Acquisitions and Periodicals are planned. The original specification lists sections alongside locations and shelves. Current storage uses collections, locations and shelves without a separate section hierarchy. Confirm intended meaning before adding another model.
- Phases 3 and 4: Bulk archive is implemented and matches the existing archive-or-edit criterion. General bulk field editing is deferred. Representative Koha reconciliation and the scaled benchmark passed. Library-specific mapping and real export checks remain open. Circulation and history have regression evidence.
- Phase 5: Printable inventory sheets are built under Accession Register. Physical printing and scan checks are still open.
- Phase 8: The manual incorrectly places backup folder selection in the installer and describes restore without the required restart. Signing wording implies already-signed Windows packages. Keep documentation verification open until the manual matches the current app and release process.

## Free use and optional creator support · 2 December 2026

Pusthakam will be free to use. Optional contributions support ongoing development. The website’s “Support the creator” button will open a dedicated /support/ page on the same GitHub Pages site. The desktop About link will open that page in the system browser. The page will list separate buttons for the owner-approved Ko-fi, Gumroad, PayPal, Patreon, and UPI options. Only publish options with confirmed public payment details. Downloads remain directly accessible and contributions are optional. The previous paid-trial, purchase, and activation plans are retired. The software licence remains a separate decision.

Keep installer, CI, security and pilot acceptance in the public release checklist. Build the support page once the owner supplies the public links and any UPI details they want displayed.
>>>>>>> Stashed changes
