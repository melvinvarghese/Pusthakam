# Pending Work

_Created 27 November 2026 by a review (Claude). Single checklist of what is still open in Pusthakam. Each line names its source; open that source for full detail before starting. Do not duplicate details here: update the source, then tick the box here._

**How to use this file (people or AI agents):**
- Pick an item, read its source, follow CLAUDE.md rules (tests first for bug fixes, no code without tests, never mark VERIFIED without running them).
- When done, tick the box, add the date and the evidence (test names, build, owner check), and update the source document's status.
- Items marked **[owner]** need Melvin: a decision, physical hardware, or a real library. An agent can prepare checklists for them but cannot complete them.
- Items marked **[unchecked]** come from older suggestions that this review did not verify against the code. Check the code first; they may already be built.

Suggested order: section 1, then the [owner] tests in section 3, then section 4. Sections 2, 5 and 6 can run alongside.

**Import work resumed 2 December 2026.** The 100-book synthetic test pack passed a local service walkthrough. See [the handoff](SESSION_HANDOFF.md) for the installed-app walkthrough and export examples still needed.

- [x] Prepare a catalogue and member test pack for ISBN cover lookup. Done 2026-12-08. 10 titles, 13 copies and 10 fictional members imported in a disposable staff gateway run. Live cover rendering remains unchecked. See SESSION_HANDOFF.

- [x] Expand the ISBN import sample. Done 2026-12-08. Disposable gateway import passed for 21 titles, 24 copies and 10 members. See SESSION_HANDOFF.

- [x] Apply the owner-approved website email contact, GitHub-link removal, About cleanup, app copyright, UTM attribution, and screenshot refresh. Done 8 December 2026 in source. Verified 162 website pages and 2,849 tagged web links, Edge at 390px and 1366px, and seven focused frontend tests. Publication and Windows installer rebuild remain separate. See SESSION_HANDOFF.

- [x] Remove the report design checkbox. Done 8 December 2026. Default preview, printing and exports verified with 16 Reports tests and Edge. Website Reports screenshot refreshed.

- [x] Add a website gallery for all seven current screenshots. Done 8 December 2026. Home-to-gallery navigation, image decoding, and full-size links passed Edge checks at desktop and mobile widths. Website publication remains pending.

## Windows production acceptance awaiting a clean test environment

2026-12-07T11:28:04.930Z

The Windows preflight found a production installation under Program Files (x86) and the production app identity in both Roaming and Local AppData. Windows Sandbox was absent and no Hyper-V, VirtualBox or VMware management command was found. The installer checksum matched and the five-import sample archive was present. Production install, import replay, uninstall/reinstall persistence and native Save As were not run because this per-machine installer would affect the existing installation. Next, use a clean Windows PC or disposable VM and replay the five sample imports before checking reinstall persistence and Save As. Physical printer and scanner testing still needs hardware. Ubuntu remains paused.

## Ubuntu work paused by owner

2026-12-07T11:25:17.792Z

Ubuntu packaging and desktop acceptance are paused until the owner resumes them. The built Debian and AppImage candidates remain available. Windows next step is clean production NSIS acceptance with a disposable library and the five sample imports. Hosted NSIS smoke and isolated installed import and backup/restore tests previously passed. The local Windows installer SHA-256 matched the recorded digest on 7 December. Production acceptance, native Save As, and physical printer and scanner checks remain open. Physical USB backup testing remains deferred.

## Current priorities · 2 December 2026

- **Installed Windows import:** All five sample files passed in a separate installed Windows QA variant on 3 December 2026. The earlier failure did not reproduce. Owner confirmed production-installer acceptance on 9 December 2026. Capture the exact filename and dialog error if it recurs.
- **Import workflow:** The owner reported that imports were too limiting. Inspect representative exports to pin down absent mappings, duplicate handling, corrections, and history requirements. The 10,000-record result covers throughput and reconciliation for the synthetic fixture.
- **LAN staff:** Basic same-Wi-Fi reachability was confirmed earlier. Staff sign-in protection, concurrent use, Wi-Fi loss and real phone usability still need work.
- **Installed Windows acceptance:** Recheck USB backup folder behavior, native Save As, and physical labels, cards, slips, and USB scanning.
- **Development backlog:** Progress the staff/OPAC demo and recovery documentation, and keep advanced catalogue and periodical enhancements on the roadmap.

- [x] Add desktop recovery without a username and a separate-library option at sign-in. Done 22 December 2026. Focused frontend, Rust IPC, database isolation and Edge checks passed. See SESSION_HANDOFF.
- **Release:** Ubuntu desktop acceptance and AppImage, full CI, dependency audits, installer signing, and pilot and software licence decisions remain open.

- [x] Add a grouped overdue notice queue with staff confirmation. Done 2026-12-22. Frontend and native/browser IPC tests passed. See SESSION_HANDOFF.

- [x] Build the Windows overdue notice test installer. Done 2026-12-22. Optimized NSIS build and payload checks passed. See SESSION_HANDOFF.
- [x] **[owner]** Close the in-place Windows overdue notice installer test. Done 2026-12-22 by owner confirmation. See SESSION_HANDOFF.

- [x] Add a guided custom report builder with saved definitions and CSV/XLSX exports. Done 2026-12-22. Reports UI and native/browser IPC tests passed. See SESSION_HANDOFF.

- [x] Add course reserves, advance copy bookings, and multiple filters and grouping in custom reports. Done 2026-12-22. Frontend and native/browser staff IPC tests passed. See SESSION_HANDOFF.

- [x] Build the Windows 1.0.0 installer with course reserves, advance bookings, and report grouping. Done 2026-12-22. Package and v37-to-v38 upgrade checks passed. See SESSION_HANDOFF.
- [ ] **[owner]** Install the three-feature Windows candidate over the existing app and verify the installed workflows. Source: SESSION_HANDOFF.

- [x] Publish course reserves, advance bookings, and custom report improvements on the website. Done 2026-12-23. Live homepage, Features, and original 1.0.0 download link verified. See SESSION_HANDOFF.

- [x] Publish the three feature additions in the GitHub v1.0.0 release notes. Done 2026-12-23. Public notes and original installer URL verified. See SESSION_HANDOFF.

## Original-phase follow-ups

- [x] Correct Optional modules text so Acquisitions and Periodicals are described as available. Done 2 December 2026. Settings tests and production build passed.
- [ ] Resolve whether Phase 2 sections are represented by locations or require their own hierarchy.
- [ ] Reconcile the original Phase 1 toast and shared empty-state plan with the current inline feedback.
- [x] Correct the manual’s backup-folder, queued-restore and Windows signing wording. Done 2 December 2026. Checked against current app labels and unsigned Windows installer.

## 1. Safety and security fixes (do first)

- [x] **[owner]** Verify the corrected Windows installer opens the existing library after the 30 November migration-checksum fix. Owner confirmed the app opens on 30 November 2026 and supplied sign-in screenshot. LF/CRLF compatibility implemented; 11 focused Rust checks passed, including upgrade/reopen/integrity checks on an isolated copy of the owner database. Startup display confirmed; successful sign-in and other installer acceptance checks remain separate. See KNOWN_ISSUES "Windows startup: migration line endings" and SESSION_HANDOFF.

- [x] Keep 7 daily automatic backups instead of one day, in a folder chosen in the library setup wizard (another drive or USB suggested; moved out of the installer by owner decision 28 Nov 2026), with fallback and a warning when that folder is missing; start with Windows in the tray so the daily backup runs. Done 27 Nov 2026 (owner spec): IPC tests `daily_backups_use_the_chosen_folder_and_fall_back_when_it_is_missing` and the updated `manual_backups_are_permission_checked_complete_and_retained`; Vitest `BackupPage.test.tsx`, `StartupPanel.test.tsx`. Source: SUGGESTIONS S-R01, KNOWN_ISSUES KI-027.
- [x] **[owner]** Verify Pusthakam starts in the Windows tray. Owner confirmed on 3 December 2026.
- [ ] **[owner]** Try the new Windows installer once (rebuilt 28 Nov 2026; installs for all users with default `C:\Program Files (x86)\Pusthakam`; first build did not install): administrator prompt, the setup wizard's Backups step and Choose folder button, a dated daily file in the chosen folder, and the warning after unplugging the USB drive. Physical USB walkthrough deferred by the owner on 3 December 2026. Source: KI-027.
- [x] Verify installed Windows manual backup, copy, queued restore on restart, and automatic recovery copy. Done 3 December 2026 in an isolated QA installation. Native walkthrough and three IPC tests passed. See SESSION_HANDOFF.
- [ ] Optional, if wanted later: weekly and monthly backup copies, and a "last backup copied off this computer" dashboard warning. Source: S-R01.
- [ ] **[owner]** Decide how to protect staff sign-in on Wi-Fi: HTTPS on the LAN, or browser staff access off by default with a warning. Then implement and update DECISIONS D-026. Source: S-R02, KI-028.
- [x] Remove the old LAN staff API and fingerprint endpoint; retain the current staff gateway. Verified 1 December 2026: native test `test_embedded_http_server_serves_no_legacy_staff_api` passes for retired routes, fingerprint and CORS; `browser_logins_rotate_cookies_and_keep_permissions_and_logout_separate` passes for current gateway access. Initial test GET-body fixture corrected without weakening assertions. Source: S-R03, KI-029.
- [x] Add an on/off setting for online cover lookups and privacy documentation. Done 1 December 2026: Library Settings control persists `covers.online_enabled`, defaults on, admin-settings permission enforced, app/direct fallback and OPAC obey the policy; saved covers and manual uploads remain available.49 focused frontend tests and4 native checks passed (persistence, real HTTP policy/images, admin write and denied staff write); build/lint passed. Source: S-R15, README privacy section.
- [x] Run npm and Rust dependency audits. Done 3 December 2026. A clean npm install and audit reported zero findings after compatible lockfile updates. RustSec reported 11 advisories. Source: KI-006.
- [x] Mitigate the 11 Rust vulnerability advisories and re-audit the lockfile. Done 3 December 2026. Same RustSec snapshot reported zero and native import/export regressions passed. Source: KI-006 and SESSION_HANDOFF.
- [x] Rebuild the Windows NSIS package with the Rust dependency updates. Done 3 December 2026, with SHA-256 and native verification recorded in SESSION_HANDOFF.
- [x] Verify all five sample imports in an isolated installed Windows QA build. Done 3 December 2026. Counts, INR 208 outstanding, database integrity and uninstall verified.
- [x] Build the patched Ubuntu amd64 Debian package from main. Done 3 December 2026. GitHub Actions 47042068386 passed install, restart and uninstall smoke and the downloaded checksum matched.
- [x] Build and download the patched Ubuntu AppImage. Done 3 December 2026. Hosted run 47042816186 succeeded and artifact checksums were verified.
- [ ] Run the patched AppImage and complete Ubuntu desktop acceptance.

- [x] Build an isolated Windows x64 Personal library installer for owner phone testing. Done 9 December 2026. NSIS, metadata, app identifier and SHA-256 checked. See SESSION_HANDOFF.
- [x] Verify the updated Personal Library Preview with the owner. Done 9 December 2026. Owner confirmed the update after receiving the phone test instructions for Show password and ISBN photo scanning. See SESSION_HANDOFF.
- [x] Clean-install the Windows 0.1.0 release candidate. Owner confirmed success on 9 December 2026. See SESSION_HANDOFF.
- [ ] Implement and verify Personal library as one release batch. Feature source and local regression checks passed 9 December 2026. The owner confirmed clean Windows installation on 9 December 2026. The owner also confirmed sample imports, reinstall persistence and native Save As. Remaining physical phone coverage and deployed HTTPS sharing/sync are tracked separately. Source: [Personal library release plan](PERSONAL_LIBRARY_PLAN.md).

## 2. Features not built yet

- [x] Polished and simple report designs implemented 1 December 2026. Preview, print, PDF and styled XLSX share the same report records. Both sample PDFs rendered and both XLSX samples reopened. Physical printing and native Save As remain listed in real-world testing. Source: REPORT_DESIGN_PLAN.md.

- [x] Member Profile Batch 3 implemented 1 December 2026. Member Fines now prints payment receipts and a full fine account statement. Member UI tests and the expanded loopback OPAC HTTP test passed. Source: SESSION_HANDOFF.md.
- [x] Bulk edit copy collection and shelf placement. Verified 22 December 2026 with catalogue frontend and desktop/browser staff IPC checks. See SESSION_HANDOFF.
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

- [x] Rebuild the Windows installer to include Member Profile Batch 3 and the latest report work. Done 3 December 2026, NSIS build passed and SHA-256 recorded in the handoff.
- [ ] Verify native **Export PDF → Save as PDF** in the default design with a Malayalam title and English report labels, plus receipt and full account statement printing. Source: REPORT_DESIGN_PLAN and SESSION_HANDOFF.

- [x] **[owner]** Production Windows installer acceptance. Confirmed complete by the owner on 9 December 2026.
- [ ] **[owner]** Import a real Koha export and reconcile record counts. Source: KI-015.
- [x] **[owner]** Physical printing works. Confirmed by the owner on 9 December 2026.
- [ ] **[owner]** Verify a real USB barcode scanner against printed labels and cards. The owner has no scanner available. Source: KI-020, KI-023.
- [x] **[owner]** Native Save As acceptance on Windows. Done 9 December 2026 by owner confirmation of the release candidate checklist. Source: SESSION_HANDOFF.
- [ ] **[owner]** Staff pages and OPAC on real phones, including Safari and the on-screen keyboard. Source: KI-026, MOBILE_BROWSER_ACCEPTANCE.md.
- [ ] **[owner]** Host PC sleep, restart and Wi-Fi loss during an issue; two or more staff working at once. Source: TESTING_STRATEGY "Staff HTTP and console-host verification".
- [x] Import 10,000 records and time import and search. Done 2 December 2026. 10,000 titles and 20,000 copies reconciled, title search returned both copies in 84.17 ms after the SQLite query fix. Source: KI-018 and PROGRESS.json.
- [x] Repeat desktop startup and staff sign-in with Wi-Fi/Ethernet disconnected, including disconnecting at the sign-in screen. Owner confirmed the Windows walkthrough passed on 2 December 2026. Source: DEVELOPMENT_ROADMAP phase 1, TESTING_STRATEGY "Offline".
- [x] Add Playwright setup and catalogue smoke tests and configure the CI step. Done 2 December 2026. Both Edge tests passed locally. See `playwright.config.mjs` and `.github/workflows/ci.yml`.
- [x] Confirm Playwright and the quality checks pass in hosted CI. Done 3 December 2026, run 47042816186. Source: KI-010, TESTING_STRATEGY.
- [x] Build the Ubuntu amd64 Debian package and pass the automated install, restart and uninstall smoke. GitHub Actions run 46813621076.
- [ ] **[owner]** Verify the first run, setup, restart and persistence on target Ubuntu. The college PC had no internet, so the package could not be transferred and the walkthrough did not run. Source: TESTING_STRATEGY "Linux package acceptance", S-R05.
- [ ] Recheck the class-8 label colour against overdue red with real data. Source: KI-009.

## 4. Release and distribution

The first official release is pending. The owner confirmed Windows installer acceptance and printing on 9 December 2026. Prepare Windows distribution while physical scanner verification remains open. Ubuntu acceptance remains paused. See the [readiness review](SESSION_HANDOFF.md#first-official-release-readiness-review).

- [x] **[owner]** Choose the distribution model. Free, closed-source distribution confirmed 9 December 2026. See DECISIONS and SESSION_HANDOFF.
- [x] **[owner]** Choose how users share Pusthakam. Official download page link confirmed 9 December 2026. See DECISIONS.
- [x] **[owner]** Approve the [closed-source end-user terms](END_USER_TERMS.md). Done 9 December 2026 after the owner removed one sentence.
- [x] Bundle approved end-user terms in Windows NSIS. Done 9 December 2026. Generated licence page configuration and text checked. See SESSION_HANDOFF.
- [x] Verify the licence page interactively. Owner confirmed seeing the page on 9 December 2026. See SESSION_HANDOFF.
- [ ] Finish release licence metadata. Source: S-R04, KI-030.
- [ ] **[owner]** Confirm bundle identifier `app.pusthakam.desktop` is final. Source: DECISIONS D-015.
- [ ] Resolve Windows distribution without paying for signing. Store MSIX pack/unpack passed with a provisional identity. Obtain Partner Center Product identity values for individual publisher Melvin Varghese, then verify packaged operation and certification. The unsigned NSIS candidate is available for controlled testing. Source: S-R08.
- [ ] Versioned GitHub Releases with checksums and notes; website download page; optional "new version available" notice. Source: S-R09.
- [x] Configure Windows NSIS and Linux Debian package checks to fail if the package is missing.
- [x] Confirm package enforcement and Windows/Linux smokes in hosted CI. Done 3 December 2026, run 47042816186.
- [ ] Host-failure recovery guide; run `pusthakam-server` as a Windows service or at start-up. Source: S-R11, WEB_HOSTING.md.

### Free release and creator support

- [x] Adopt free use with optional creator contributions. Owner decision recorded 2 December 2026 in DECISIONS.md.
- [ ] **[owner]** Supply the public Ko-fi, Gumroad, PayPal, and Patreon links to enable, plus a public UPI ID or QR image if using UPI.
- [x] Create the local GitHub Pages support page and link to it from Home and About. Done 2 December 2026. Relative links and sitemap validated.
- [x] Add the payment buttons. Done 3 December 2026 with placeholder links in `website/support/index.html`. The owner will fill in the links. Browser check passed at 390px and 1366px.
- [x] Make Support via UPI open a popup with the UPI ID, a Copy button, an optional amount, Pay now and an optional QR image. Done 3 December 2026 in `website/support/index.html` and `website/js/support.js`. Browser check passed at 390px and 1366px in light and dark modes.
- [ ] **[owner]** Replace the `REPLACE_WITH_` placeholders in `website/support/index.html` (the UPI ID is set once, in the `id="upi-id"` line), delete any unused button, and optionally add `website/assets/upi-qr.png`.
- [ ] Publish when the owner approves, and connect the desktop About link. Keep downloads directly accessible.
- [ ] Complete CI, security, installer and supported-platform acceptance, then run a controlled library pilot before public release.

## 5. Documentation

- [ ] Rewrite `docs/USER_MANUAL.md` as a short, accurate librarian guide with screenshots; move developer material elsewhere. Source: S-R06, KI-031.
- [x] Reconcile the README and roadmap status tables and update KI-005 and KI-010. Status tables updated 2 December 2026 (KI-032). On 3 December, confirmed packaged icon acceptance in branding/README.md and verified the configured quality jobs in .github/workflows/ci.yml. Hosted acceptance remains tracked above. Source: S-R07.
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
