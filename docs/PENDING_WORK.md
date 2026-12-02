# Pending Work

_Created 27 November 2026 by a review (Claude). Single checklist of what is still open in Pusthakam. Each line names its source; open that source for full detail before starting. Do not duplicate details here: update the source, then tick the box here._

**How to use this file (people or AI agents):**
- Pick an item, read its source, follow CLAUDE.md rules (tests first for bug fixes, no code without tests, never mark VERIFIED without running them).
- When done, tick the box, add the date and the evidence (test names, build, owner check), and update the source document's status.
- Items marked **[owner]** need Melvin: a decision, physical hardware, or a real library. An agent can prepare checklists for them but cannot complete them.
- Items marked **[unchecked]** come from older suggestions that this review did not verify against the code. Check the code first; they may already be built.

Suggested order: section 1, then the [owner] tests in section 3, then section 4. Sections 2, 5 and 6 can run alongside.

**Import work resumed 2 December 2026.** The 100-book synthetic test pack passed a local service walkthrough. See [the handoff](SESSION_HANDOFF.md) for the installed-app walkthrough and export examples still needed.

## Current priorities · 2 December 2026

- **Installed Windows import:** The owner reported that the sample imports failed. All five files passed through the isolated staff web UI. Get the first failed filename and exact dialog error, then reproduce in the installed app.
- **Import workflow:** The owner reported that imports were too limiting. Inspect representative exports to pin down absent mappings, duplicate handling, corrections, and history requirements. The 10,000-record result covers throughput and reconciliation for the synthetic fixture.
- **LAN staff:** Basic same-Wi-Fi reachability was confirmed earlier. Staff sign-in protection, concurrent use, Wi-Fi loss and real phone usability still need work.
- **Installed Windows acceptance:** Recheck backup folder and tray startup behavior, native Save As, and physical labels, cards, slips, and USB scanning.
- **Development backlog:** Progress the staff/OPAC demo and recovery documentation, and keep advanced catalogue and periodical enhancements on the roadmap.
- **Release:** Ubuntu desktop acceptance and AppImage, full CI, dependency audits, installer signing, and pilot and software licence decisions remain open.

## Original-phase follow-ups

- [x] Correct Optional modules text so Acquisitions and Periodicals are described as available. Done 2 December 2026. Settings tests and production build passed.
- [ ] Resolve whether Phase 2 sections are represented by locations or require their own hierarchy.
- [ ] Reconcile the original Phase 1 toast and shared empty-state plan with the current inline feedback.
- [x] Correct the manual’s backup-folder, queued-restore and Windows signing wording. Done 2 December 2026. Checked against current app labels and unsigned Windows installer.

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

- [x] Polished and simple report designs implemented 1 December 2026. Preview, print, PDF and styled XLSX share the same report records. Both sample PDFs rendered and both XLSX samples reopened. Physical printing and native Save As remain listed in real-world testing. Source: REPORT_DESIGN_PLAN.md.

- [x] Member Profile Batch 3 implemented 1 December 2026. Member Fines now prints payment receipts and a full fine account statement. Member UI tests and the expanded loopback OPAC HTTP test passed. Source: SESSION_HANDOFF.md.
- [ ] **Post-release Koha parity 1:** Author, publisher and subject authority records; subject hierarchies; merge/rename; and permissioned bulk edit/archive (never hard delete). Keep routine catalogue workflows simple. Source: DEVELOPMENT_ROADMAP "Deferred Koha-parity additions", KI-017.
- [x] **Patron book requests:** Done 1 December 2026. Signed-in OPAC members submit the same book details used by staff. Acquisitions shows the pending request and the authenticated member. Embedded HTTP test `patron_book_request_and_password_change_use_authenticated_http_session` verified authentication, CSRF, saved fields, session identity and repeat submission. Source: DEVELOPMENT_ROADMAP.
- [ ] **Post-release Koha parity 3:** Explicit, optional online Z39.50/SRU copy cataloguing in Add Record; import a selected external bibliographic record into the local catalogue without making daily use network-dependent. Source: DEVELOPMENT_ROADMAP "Deferred Koha-parity additions".
- [ ] **Post-release Koha parity 4:** Richer serials operations: configurable issue-number patterns, routing lists, renewal reminders and vendor claim notices. Source: DEVELOPMENT_ROADMAP "Deferred Koha-parity additions".
- [x] OPAC browse categories instead of DDC class buttons (owner decision 27 Nov 2026, DECISIONS "OPAC browse categories"). Done 27 Nov 2026 on branch `opac-browse-categories`: migration 0025, Rust tests `services::browse_categories::tests::*`, `services::lan::tests` OPAC filter test, IPC tests `browse_categories_drive_record_categories_and_need_permission` and the `/api/opac/categories` route check; Vitest `browseCategories.test.ts`.
- [ ] **[owner]** Check the new OPAC category buttons and the default category list on a real catalogue; rename, add or archive categories to suit the library. Source: DECISIONS "OPAC browse categories".
- [ ] Optional: a parent level for browse categories (Fiction → Malayalam Fiction), bulk "add category to selected books" in the catalogue. Source: DECISIONS "OPAC browse categories".
- [ ] Import step that maps source codes (e.g. MAIN, BK) to proper location, collection and item-category names. Source: KI-019.
- [ ] **Import workflow expansion:** Owner is not satisfied with the current import feature because it is too limiting. Before implementation, inspect the current CSV/XLSX/MARC/Koha import paths with real source files and define the missing mappings, field coverage, duplicate handling, error correction, preview/review and history/import requirements. Preserve transactional rollback and never silently discard unmatched data. Source: DEVELOPMENT_ROADMAP "Import workflow expansion requirement". Status: baseline checked 2 December 2026 with the 100-book test pack and the existing catalogue, member and circulation paths. Owner walkthrough and representative export examples are pending for expansion scope.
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
- [x] Simplify first-run language selection (owner request 28 Nov 2026): show it only on setup step 1; retain the choice silently for every later step; change the control label from `Language / ഭാഷ` to `Language`; keep `English` and `മലയാളം` as the dropdown choices. Preserve the per-device setting, immediate translation behaviour, entered setup data and accessibility label association. Tests: update `SetupWizard` language tests for step-one-only visibility, English/Malayalam selection and preserved submission data. Source: DEVELOPMENT_ROADMAP "Setup-wizard language selection simplification". Superseded on 2 December 2026 by English-only setup. Original 30 November 2026 implementation: first-step-only control labelled Language; source state persists across later steps. SetupWizard and translation tests passed in the 58-test focused run; TypeScript/Vite build passed.

## 3. Real-world testing

- [ ] Rebuild the Windows installer to include Member Profile Batch 3 and the latest report work. Verify native **Export PDF → Save as PDF** in both designs with a Malayalam title and English report labels, plus receipt and full account statement printing. Source: REPORT_DESIGN_PLAN and SESSION_HANDOFF.

- [ ] **[owner]** Install from the NSIS installer on a clean Windows PC; click through setup, catalogue, circulation, fines, reports; uninstall and reinstall and confirm data survives. Source: DEVELOPMENT_ROADMAP phases 2-4, S-R05.
- [ ] **[owner]** Import a real Koha export and reconcile record counts. Source: KI-015.
- [ ] **[owner]** Real USB barcode scanner, label printer, A4 label sheets, member cards, due slips. Source: KI-020, KI-023.
- [ ] **[owner]** Native Save As dialogs for PDF/XLSX reports and catalogue exports. Source: KI-022.
- [ ] **[owner]** Staff pages and OPAC on real phones, including Safari and the on-screen keyboard. Source: KI-026, MOBILE_BROWSER_ACCEPTANCE.md.
- [ ] **[owner]** Host PC sleep, restart and Wi-Fi loss during an issue; two or more staff working at once. Source: TESTING_STRATEGY "Staff HTTP and console-host verification".
- [x] Import 10,000 records and time import and search. Done 2 December 2026. 10,000 titles and 20,000 copies reconciled, title search returned both copies in 84.17 ms after the SQLite query fix. Source: KI-018 and PROGRESS.json.
- [x] Repeat desktop startup and staff sign-in with Wi-Fi/Ethernet disconnected, including disconnecting at the sign-in screen. Owner confirmed the Windows walkthrough passed on 2 December 2026. Source: DEVELOPMENT_ROADMAP phase 1, TESTING_STRATEGY "Offline".
- [x] Add Playwright setup and catalogue smoke tests and configure the CI step. Done 2 December 2026. Both Edge tests passed locally. See `playwright.config.mjs` and `.github/workflows/ci.yml`.
- [ ] Confirm Playwright and the quality checks pass in hosted CI when the owner publishes the changes. Source: KI-010, TESTING_STRATEGY.
- [x] Build the Ubuntu amd64 Debian package and pass the automated install, restart and uninstall smoke. GitHub Actions run 46813621076.
- [ ] **[owner]** Verify the first run, setup, restart and persistence on target Ubuntu. The college PC had no internet, so the package could not be transferred and the walkthrough did not run. Source: TESTING_STRATEGY "Linux package acceptance", S-R05.
- [ ] Recheck the class-8 label colour against overdue red with real data. Source: KI-009.

## 4. Release and distribution

The first official release is pending. Prioritize reproducing the installed Windows import failure, then verify the candidate packages on both supported platforms. See the [readiness review](SESSION_HANDOFF.md#first-official-release-readiness-review).

- [ ] **[owner]** Choose and add a licence (LICENSE file plus `license` in `package.json` and `src-tauri/Cargo.toml`). Source: S-R04, KI-030.
- [ ] **[owner]** Confirm bundle identifier `app.pusthakam.desktop` is final. Source: DECISIONS D-015.
- [ ] Sign the Windows installer (e.g. SignPath Foundation for open source). Source: S-R08.
- [ ] Versioned GitHub Releases with checksums and notes; website download page; optional "new version available" notice. Source: S-R09.
- [x] Configure Windows NSIS and Linux Debian package checks to fail if the package is missing.
- [ ] Confirm package enforcement and Windows/Linux smokes in hosted CI.
- [ ] Host-failure recovery guide; run `pusthakam-server` as a Windows service or at start-up. Source: S-R11, WEB_HOSTING.md.

### Free release and creator support

- [x] Adopt free use with optional creator contributions. Owner decision recorded 2 December 2026 in DECISIONS.md.
- [ ] **[owner]** Supply the public Ko-fi, Gumroad, PayPal, and Patreon links to enable, plus a public UPI ID or QR image if using UPI.
- [x] Create the local GitHub Pages support page and link to it from Home and About. Done 2 December 2026. Relative links and sitemap validated.
- [ ] Add confirmed payment buttons, publish when the owner approves, and connect the desktop About link. Keep downloads directly accessible.
- [ ] Complete CI, security, installer and supported-platform acceptance, then run a controlled library pilot before public release.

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
- [x] Public product naming. Done 1 December 2026. The home and download page metadata and the compiled Windows setup caption use **Pusthakam Library Management System**. The installed app continues to display **Pusthakam**. Windows NSIS built successfully.
- [ ] Finish original-source wording and attribution checks for the startup quotations. The 1 December 2026 relevance pass removed 14 excerpts and all 26 boot tests passed. Fresh primary-source retrieval returned HTTP 401. Remaining access and edition gaps are listed in SPLASH_QUOTE_SOURCES.md.

## OPAC account and notification requirements - 1 December 2026

- [x] OPAC **Forgot password?** opens a staff-contact popup. Done1December2026: actual OPAC script test opens/closes dialog without submitting credentials. Windows installer built1December2026; physical acceptance pending.
- [x] Automatic OPAC usernames and initial phone-derived passwords. Done 1 December 2026. `new_members_receive_unique_opac_credentials_without_overwriting_on_edit` verified numeric suffixes, Argon2id hashing, unset passwords for missing phones and preservation after name and phone edits. See DEVELOPMENT_ROADMAP for username and phone rules.
- [x] Member password change and staff password reassignment. Done 1 December 2026. `patron_book_request_and_password_change_use_authenticated_http_session` verified current credential checks, session revocation, new password sign-in and staff reassignment.
- [x] Persistent admin dashboard notification for new successful OPAC holds. Done1December2026: migration0029; atomic rollback/durability/duplicate regression and actual notification payload/read acknowledgement through desktop IPC and browser staff HTTP passed.30-second polling, shared admin acknowledgement, exact hold link. Windows installer built1December2026; two-device acceptance pending.

Source for all four: DEVELOPMENT_ROADMAP "OPAC member accounts and hold notifications - 1 December 2026" and the December implementation checkpoints. Physical and two-device acceptance remain open.

- [x] **Include photo** checkbox on member card/label printing. Done1December2026: preview/print omission leaves saved profile photo intact, default included; photo/no-photo regression and hardware printing checks passed. Owner previously confirmed upload works. Windows installer built1December2026; physical print acceptance pending.

- [x] Separate **Volume** and **Issue** fields for periodicals. Done 1 December 2026. Either field or both is accepted. Six Rust service tests, five frontend tests and the in-memory 0029-to-0030 upgrade verified legacy identifier preservation and repeated issue numbers across volumes.

- [x] Align Catalogue saved-search and main filter controls. Done 1 December 2026. Twenty-nine focused tests passed and Edge confirmed equal control heights, correct stacking and no overflow at desktop and narrow widths in English and Malayalam.

- [x] Classification & Authorities links for author, classification schedule, category, publisher and subject. Done 1 December 2026. `authority_scopes_search_linked_holdings_and_paginate` tested relationship matching, issued holdings, descendant class prefixes, withdrawn copies, availability and pagination.

- [x] Acquisition requester autocomplete. Done 1 December 2026. Desktop IPC and browser staff HTTP checked prefix narrowing, same-name member numbers, department deduplication and permission denial. Manual requester entry and historical values are supported.
