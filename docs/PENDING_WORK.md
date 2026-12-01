# Pending Work

_Created 27 November 2026 by a review (Claude). Single checklist of what is still open in Pusthakam, apart from Malayalam translation (see `docs/translations/README.md`). Each line names its source; open that source for full detail before starting. Do not duplicate details here: update the source, then tick the box here._

**How to use this file (people or AI agents):**
- Pick an item, read its source, follow CLAUDE.md rules (tests first for bug fixes, no code without tests, never mark VERIFIED without running them).
- When done, tick the box, add the date and the evidence (test names, build, owner check), and update the source document's status.
- Items marked **[owner]** need Melvin: a decision, physical hardware, or a real library. An agent can prepare checklists for them but cannot complete them.
- Items marked **[unchecked]** come from older suggestions that this review did not verify against the code. Check the code first; they may already be built.

Suggested order: section 1, then the [owner] tests in section 3, then section 4. Sections 2, 5 and 6 can run alongside.

## 1. Safety and security fixes (do first)

- [x] **[owner]** Verify the corrected Windows installer opens the existing library after the 30 November migration-checksum fix. Owner confirmed the app opens on 30 November 2026 and supplied sign-in screenshot. LF/CRLF compatibility implemented; 11 focused Rust checks passed, including upgrade/reopen/integrity checks on an isolated copy of the owner database. Startup display confirmed; successful sign-in and other installer acceptance checks remain separate. See KNOWN_ISSUES "Windows startup: migration line endings" and SESSION_HANDOFF.

- [x] Keep 7 daily automatic backups instead of one day, in a folder chosen in the library setup wizard (another drive or USB suggested; moved out of the installer by owner decision 28 Nov 2026), with fallback and a warning when that folder is missing; start with Windows in the tray so the daily backup runs. Done 27 Nov 2026 (owner spec): IPC tests `daily_backups_use_the_chosen_folder_and_fall_back_when_it_is_missing` and the updated `manual_backups_are_permission_checked_complete_and_retained`; Vitest `BackupPage.test.tsx`, `StartupPanel.test.tsx`. Source: SUGGESTIONS S-R01, KNOWN_ISSUES KI-027.
- [ ] **[owner]** Try the new Windows installer once (rebuilt 28 Nov 2026; installs for all users with default `C:\Program Files (x86)\Pusthakam`; first build did not install): administrator prompt, the setup wizard's Backups step and Choose folder button, Pusthakam starting with Windows in the tray (hidden icons), a dated daily file in the chosen folder, and the warning after unplugging the USB drive. Source: KI-027.
- [ ] Optional, if wanted later: weekly and monthly backup copies, and a "last backup copied off this computer" dashboard warning. Source: S-R01.
- [ ] **[owner]** Decide how to protect staff sign-in on Wi-Fi: HTTPS on the LAN, or browser staff access off by default with a warning. Then implement and update DECISIONS D-026. Source: S-R02, KI-028.
- [x] Remove the old LAN staff API and fingerprint endpoint; retain the current staff gateway. Verified 1 December 2026: native test `test_embedded_http_server_serves_no_legacy_staff_api` passes for retired routes, fingerprint and CORS; `browser_logins_rotate_cookies_and_keep_permissions_and_logout_separate` passes for current gateway access. Initial test GET-body fixture corrected without weakening assertions. Source: S-R03, KI-029.
- [x] Add an on/off setting for online cover lookups and privacy documentation. Done 1 December 2026: Library Settings control persists `covers.online_enabled`, defaults on, admin-settings permission enforced, app/direct fallback and OPAC obey the policy; saved covers and manual uploads remain available.49 focused frontend tests and4 native checks passed (persistence, real HTTP policy/images, admin write and denied staff write); build/lint passed. Source: S-R15, README privacy section.
- [ ] Review `npm audit` and run `cargo audit` before release. Source: KI-006.

## 2. Features not built yet

- [ ] Polished report designs by default plus an unchecked "Use simple report design" option (preview, PDF, print, styled XLSX; CSV stays data-only). Source: DEVELOPMENT_ROADMAP "Planned report presentation enhancement", REPORT_DESIGN_PLAN.md.
- [ ] **Post-release Koha parity 1:** Author, publisher and subject authority records; subject hierarchies; merge/rename; and permissioned bulk edit/archive (never hard delete). Keep routine catalogue workflows simple. Source: DEVELOPMENT_ROADMAP "Deferred Koha-parity additions", KI-017.
- [ ] **Patron book requests (expanded 1 December 2026):** Signed-in OPAC members can recommend/request a book using the same book-detail fields as admin acquisition requests; submitted requests appear directly in staff Acquisitions as pending, linked to the authenticated member. Source: DEVELOPMENT_ROADMAP "Signed-in OPAC book requests into Acquisitions - 1 December 2026"; supersedes the earlier separate suggestion-intake wording. Planned; implementation/verification pending.
- [ ] **Post-release Koha parity 3:** Explicit, optional online Z39.50/SRU copy cataloguing in Add Record; import a selected external bibliographic record into the local catalogue without making daily use network-dependent. Source: DEVELOPMENT_ROADMAP "Deferred Koha-parity additions".
- [ ] **Post-release Koha parity 4:** Richer serials operations: configurable issue-number patterns, routing lists, renewal reminders and vendor claim notices. Source: DEVELOPMENT_ROADMAP "Deferred Koha-parity additions".
- [x] OPAC browse categories instead of DDC class buttons (owner decision 27 Nov 2026, DECISIONS "OPAC browse categories"). Done 27 Nov 2026 on branch `opac-browse-categories`: migration 0025, Rust tests `services::browse_categories::tests::*`, `services::lan::tests` OPAC filter test, IPC tests `browse_categories_drive_record_categories_and_need_permission` and the `/api/opac/categories` route check; Vitest `browseCategories.test.ts`.
- [ ] **[owner]** Check the new OPAC category buttons and the default category list on a real catalogue; rename, add or archive categories to suit the library. Source: DECISIONS "OPAC browse categories".
- [ ] Optional: a parent level for browse categories (Fiction → Malayalam Fiction), Malayalam display names for categories, and bulk "add category to selected books" in the catalogue. Source: DECISIONS "OPAC browse categories".
- [ ] Import step that maps source codes (e.g. MAIN, BK) to proper location, collection and item-category names. Source: KI-019.
- [ ] **Import workflow expansion:** Owner is not satisfied with the current import feature because it is too limiting. Before implementation, inspect the current CSV/XLSX/MARC/Koha import paths with real source files and define the missing mappings, field coverage, duplicate handling, error correction, preview/review and history/import requirements. Preserve transactional rollback and never silently discard unmatched data. Source: DEVELOPMENT_ROADMAP "Import workflow expansion requirement". Status: NOT STARTED; scope needs owner examples/acceptance criteria.
- [ ] Preset layouts for common die-cut label sheets. Source: KI-020, KI-023.
- [ ] MARC-8 encoded MARC import (UTF-8 MARC, MARCXML, JSON and XLSX already exist; update KI-016 text). Source: KI-016.
- [ ] Currencies with other than 2 decimal places (e.g. JPY). Source: KI-012.
- [ ] **[unchecked]** Audio feedback on barcode scan. Source: SUGGESTIONS S-001.
- [ ] **[unchecked]** Redirect barcode-scanner bursts typed outside an input. Source: S-002.
- [x] **[unchecked]** Fill in book details from ISBN (optional, online). Source: S-003. _(Done 2026-11-27: user-triggered `Fill from ISBN` in `RecordFormDialog.tsx` via `src/lib/isbnLookup.ts` using Open Library / Google Books; verified with `isbnLookup.test.ts` (4 tests) and `RecordFormDialog.isbn.test.tsx` (1 test).)_
- [ ] **[unchecked]** Portable Windows zip version. Source: S-006.
- [ ] Finish open source checks for splash quotations. Source: SPLASH_QUOTE_SOURCES.md.
- [ ] Online web demo on GitHub Pages: demo staff account and OPAC with a demo member login, sample data in the browser, **Try the demo** link on the website (owner request 28 Nov 2026). Source: WEB_DEMO_PLAN.md, DEVELOPMENT_ROADMAP "Online web demo on GitHub Pages".
  - [ ] **[owner]** Confirm demo sign-ins and URLs, and editable-with-Reset vs read-only. Source: WEB_DEMO_PLAN.md "Open owner decisions".
  - [ ] Step 1: OPAC demo (shim for the eight `/api/opac/*` calls) plus `website/demo/` landing page and website links.
  - [ ] Step 2: staff demo build mode (`npm run build:demo`) with in-browser backend for sign-in, dashboard, catalogue, members, circulation, fines, overdue and reports.
  - [ ] Step 3: read-only screens for the other modules, demo banner and Reset, Pages workflow builds the demo, `noindex` on demo app pages.
  - [ ] **[owner]** Try the demo on a laptop and a phone before it is published.

- [x] Add **Other** library type in setup and Library Settings. Done 1 December 2026: migration0028, Member/Staff general defaults, existing configuration preserved;50 focused frontend and31 native tests passed, including upgrade rollback/retry and actual restore IPC. Build/lint passed; Windows NSIS package built and icon verified; owner installation acceptance pending. Source: DEVELOPMENT_ROADMAP "Other library type".
- [x] Simplify first-run language selection (owner request 28 Nov 2026): show it only on setup step 1; retain the choice silently for every later step; change the control label from `Language / ഭാഷ` to `Language`; keep `English` and `മലയാളം` as the dropdown choices. Preserve the per-device setting, immediate translation behaviour, entered setup data and accessibility label association. Tests: update `SetupWizard` language tests for step-one-only visibility, English/Malayalam selection and preserved submission data. Source: DEVELOPMENT_ROADMAP "Setup-wizard language selection simplification". Done 30 November 2026: first-step-only control labelled Language; source state persists across later steps. SetupWizard and translation tests passed in the 58-test focused run; TypeScript/Vite build passed.

## 3. Real-world testing

- [ ] **[owner]** Install from the NSIS installer on a clean Windows PC; click through setup, catalogue, circulation, fines, reports; uninstall and reinstall and confirm data survives. Source: DEVELOPMENT_ROADMAP phases 2-4, S-R05.
- [ ] **[owner]** Import a real Koha export and reconcile record counts. Source: KI-015.
- [ ] **[owner]** Real USB barcode scanner, label printer, A4 label sheets, member cards, due slips. Source: KI-020, KI-023.
- [ ] **[owner]** Native Save As dialogs for PDF/XLSX reports and catalogue exports. Source: KI-022.
- [ ] **[owner]** Staff pages and OPAC on real phones, including Safari and the on-screen keyboard. Source: KI-026, MOBILE_BROWSER_ACCEPTANCE.md.
- [ ] **[owner]** Host PC sleep, restart and Wi-Fi loss during an issue; two or more staff working at once. Source: TESTING_STRATEGY "Staff HTTP and console-host verification".
- [ ] Import 10,000+ records and time import and search. Source: KI-018.
- [ ] Run the app with the network adapter disabled. Source: DEVELOPMENT_ROADMAP phase 1, TESTING_STRATEGY "Offline".
- [ ] Add Playwright UI tests and run them in CI. Source: KI-010, TESTING_STRATEGY.
- [ ] **[owner]** First run of macOS and Linux builds by a person, or state "Windows first" in README. Source: TESTING_STRATEGY "Linux package acceptance", S-R05.
- [ ] Recheck the class-8 label colour against overdue red with real data. Source: KI-009.

## 4. Release and distribution

- [ ] **[owner]** Choose and add a licence (LICENSE file plus `license` in `package.json` and `src-tauri/Cargo.toml`). Source: S-R04, KI-030.
- [ ] **[owner]** Confirm bundle identifier `app.pusthakam.desktop` is final. Source: DECISIONS D-015.
- [ ] Sign the Windows installer (e.g. SignPath Foundation for open source). Source: S-R08.
- [ ] Versioned GitHub Releases with checksums and notes; website download page; optional "new version available" notice. Source: S-R09.
- [ ] Make CI fail when the Windows or macOS package is missing; align CI Node version. Source: S-R10, KI-033, KI-003.
- [ ] Host-failure recovery guide; run `pusthakam-server` as a Windows service or at start-up. Source: S-R11, WEB_HOSTING.md.

### Commercial trial release readiness

- [ ] **[owner/product]** Decide the 30-day trial start trigger and offline clock policy.
- [ ] **[owner/product]** Decide the exact post-expiry access policy; preserve all library data and never make it inaccessible through destructive expiry handling.
- [x] **[owner/product]** Decide licence duration and update entitlement: perpetual use, with future Pusthakam updates (including later version upgrades) included in the original one-time payment; no extra payment for existing customers if the public price later increases (owner decision 27 Nov 2026).
- [ ] **[owner/product]** Set the one-time licence price and confirm licence scope (for example, number of library installations) and support entitlement.
- [x] **[owner/product]** Record internal pricing policy: price increases apply to new purchases only; existing purchasers do not pay the difference.
- [x] **[owner/marketing]** Keep customer-facing messaging focused on the 30-day trial and one-time payment; do not separately advertise the internal future-update/pricing protection.
- [ ] **[owner/product]** Decide activation, online/offline validation and device-transfer rules.
- [ ] Implement and test trial countdown/expiry, purchase and licence activation only after the owner decisions above are recorded.
- [ ] Complete CI, security, installer and supported-platform acceptance; run a controlled library beta/pilot before the public official release.
- [ ] At official release, publish clear 30-day trial terms and purchase/activation instructions.

Source: owner decisions recorded 27 November 2026 in PROGRESS.md, PROGRESS.json, DEVELOPMENT_ROADMAP.md and SESSION_HANDOFF.md.

## 5. Documentation

- [ ] Rewrite `docs/USER_MANUAL.md` as a short, accurate librarian guide with screenshots; move developer material elsewhere. Source: S-R06, KI-031.
- [ ] Update README status table, DEVELOPMENT_ROADMAP phase table (6, 7, 7b, 8 are marked NOT STARTED but largely built), and close or update KI-005 and KI-010. Source: S-R07, KI-032.
- [ ] Archive old entries from `PROGRESS.md`, `PROGRESS.json` and `docs/SESSION_HANDOFF.md`; keep a one-page current status. Source: S-R07.
- [ ] Printable quick start, first-week checklist and demo library. Source: S-R13. (The online demo's sample library in WEB_DEMO_PLAN.md can be reused for this.)

## 6. Code health and growth

- [ ] Split the largest files one at a time, tests green before and after: `services/lan.rs`, `services/catalogue.rs`, `services/serials.rs`, `ClassificationPage.tsx`, `AcquisitionsPage.tsx`, `PeriodicalsPage.tsx`, `tests/ipc.rs`. Source: S-R14.
- [ ] **[owner]** Find 2-3 pilot libraries; add GitHub issue templates and a support contact. Source: S-R12.

## Owner requirements - 1 December 2026

- [x] Replace fixed membership renewal with **Renew Membership** and a calendar for selecting/confirming the new expiry. Done1December2026: UI confirmation/cancellation regression, backend date/extension validation and desktop/browser-staff command tests passed. Source: DEVELOPMENT_ROADMAP four-improvement implementation checkpoint. Windows installer built1December2026; physical acceptance pending.
- [ ] Use **Pusthakam Library Management System** publicly and before installation; retain **Pusthakam** as the installed app name. Source: same roadmap section.
- [ ] Review active startup quotations for direct relevance to books, reading or libraries and verified wording/attribution; remove unrelated quotes. Source: same roadmap section and SPLASH_QUOTE_SOURCES.md.

## OPAC account and notification requirements - 1 December 2026

- [x] OPAC **Forgot password?** opens a staff-contact popup. Done1December2026: actual OPAC script test opens/closes dialog without submitting credentials. Windows installer built1December2026; physical acceptance pending.
- [ ] Automatic lowercase full-name usernames with numeric collision suffixes and phone-without-country-code initial passwords; define missing phone/non-Latin/import edge cases.
- [ ] Member password change and admin password reassignment; review existing credential editor and complete end-to-end workflow.
- [x] Persistent admin dashboard notification for new successful OPAC holds. Done1December2026: migration0029; atomic rollback/durability/duplicate regression and actual notification payload/read acknowledgement through desktop IPC and browser staff HTTP passed.30-second polling, shared admin acknowledgement, exact hold link. Windows installer built1December2026; two-device acceptance pending.

Source for all four: DEVELOPMENT_ROADMAP "OPAC member accounts and hold notifications - 1 December 2026". Planned only; implementation and acceptance checks pending.

- [x] **Include photo** checkbox on member card/label printing. Done1December2026: preview/print omission leaves saved profile photo intact, default included; photo/no-photo regression and hardware printing checks passed. Owner previously confirmed upload works. Windows installer built1December2026; physical print acceptance pending.

- [ ] Separate optional **Volume** and **Issue** fields for periodicals; allow either or both, preserve existing identifiers, and permit repeated issue numbers in different volumes. Source: DEVELOPMENT_ROADMAP "Separate periodical Volume and Issue - 1 December 2026". Planned; implementation/upgrade tests pending.

- [ ] Fix Catalogue search-control alignment reported in owner screenshot, especially saved-search dropdown, Search name and Save search; check main filter row and responsive/bilingual layout. Source: DEVELOPMENT_ROADMAP "Catalogue search control alignment - 1 December 2026". Planned; visual acceptance pending.

- [ ] Classification & Authorities: clickable author, classification schedule, category, publisher and subject entries opening their matching library books in a filtered catalogue view. Source: DEVELOPMENT_ROADMAP "Classification and Authorities catalogue links - 1 December 2026". All five requested paths remain planned; implementation and verification pending.

- [ ] Acquisition-request requester autocomplete for members and departments: narrow by typed name prefix, click to select, show member number alongside each member name. Preserve historical requests. Source: DEVELOPMENT_ROADMAP "Acquisition requester autocomplete - 1 December 2026". Planned; implementation/verification pending.
