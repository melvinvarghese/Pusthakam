# Known Issues

| ID | Severity | Issue | Status |
|---|---|---|---|
| KI-001 | Blocker | Toolchain missing and low disk space on `C:`. Installed to `D:\dev` on 2026-11-14 with user approval. | RESOLVED |
| KI-002 | Low | `git` not on PATH. GitHub Desktop's bundled git works (path in CLAUDE.md). | Workaround |
| KI-003 | Info | Node v26 is very new; everything passes with it. | Monitoring |
| KI-004 | Medium | Commands were unauthenticated. Now every data command checks the signed-in user's permission in Rust (verified by IPC tests). Only `setup_status`, `complete_setup` (works once), `login`, `logout`, `current_session` and `app_info` work signed out. | RESOLVED 2026-11-15 |
| KI-005 | Low | Approved teal P logo generated into the app icons on 23 November 2026. | Resolved |
| KI-006 | Low | `npm audit` reports moderate advisories in dev dependencies; review before release. | Open |
| KI-007 | Low | `C:` has under 10 GB free; build output goes to D: via `CARGO_TARGET_DIR`. | Monitoring |
| KI-008 | Low | Without `?preview`, a plain browser shows "Open Pusthakam as an app" (backend only exists in the desktop app). Intended. | Accepted |
| KI-009 | Low | Vermilion class-8 label band sits near the red overdue colour; re-check when real catalogue data arrives. | Watch |
| KI-010 | Low | Formatting, Clippy and Playwright are configured in CI. A hosted run is pending. | Acceptance pending |
| KI-011 | Medium | Staff management and account unlock are implemented. Administrator recovery requires a one-use code generated while signed in. | Implemented |
| KI-012 | Low | Currency amounts assume 2 decimal places (minor units = 1/100). Currencies with other exponents (e.g. JPY) are not handled. | Open |
| KI-013 | Low | Account lockout is per account (5 failures, 5 minutes). There is no separate rate limit for unknown usernames; acceptable for a local desktop app. | Accepted |
| KI-014 | Info | Rust integration tests on Windows need a Common Controls manifest, embedded for test builds only by `src-tauri/build.rs`. | Documented |
| KI-015 | Medium | Koha import follows Koha's default MARC21 framework (952 subfields) as documented, but has not been tried on a real Koha export. A customised framework may use other subfields. The preview always shows what will be imported. | Open: needs a sample file |
| KI-016 | Low | Import supports ISO 2709 MARC (UTF-8) and CSV. MARCXML, JSON, XLSX and MARC-8 encoded files are not supported yet. Non-UTF-8 text is read as Latin-1 and flagged. | Open |
| KI-017 | Low | Publisher and author authority records, subject hierarchies and bulk edit/delete are not built (Phase 6). Subjects are flat headings; publishers are plain text. | Open |
| KI-018 | Low | 10,000-record Koha import and catalogue search benchmarked on 2 December 2026. Import still retains the file until confirmation (100 MB limit). | Benchmarked |
| KI-019 | Low | Imported locations, collections and item categories are named after the source codes (for example MAIN, BK); rename them in Library Settings. A code-to-name mapping step is not built. | Open |
| KI-020 | Low | The Accession Register supports batch label sheets on plain paper or full-sheet label stock. Preset die-cut layouts and physical printer and scanner checks remain. | Open |
| KI-021 | Low | Setup sidebar now fills the app viewport; reveal wrapper and wizard height corrected. All three steps checked in real Chrome at 1366x705 and 1024x480, with reachable navigation and no horizontal overflow. | RESOLVED 2026-11-24; Windows owner walkthrough pending |
| KI-022 | Low | PDF and XLSX reports now use native Windows Save As with cancellation, overwrite confirmation and saved-path feedback. Shared catalogue save helper retains permission, payload and private-data safeguards. | Implemented 2026-11-24; automated checks passed, native dialog walkthrough pending |
| KI-023 | Medium | Barcode & Printing now offers book barcode/spine label sheets, member cards and current-loan due-slip reprints, with individual permissions. Existing tools reused; route and print-content regressions pass. | Implemented 2026-11-24; physical printer/scanner checks and die-cut presets remain |
| KI-024 | Medium | Same-Wi-Fi remote OPAC connection remains pending real second-device acceptance. Development executable previously needed Vite at 127.0.0.1:1420; standalone Tauri packaging and explicit host-IP/OPAC URLs now address delivery/address ambiguity. Windows enumerates active adapters. Do not assume firewall failure without confirming current standalone build, host-local/network URLs and exact remote URL. | Open - external-device walkthrough pending |
| KI-025 | High | Windows accepted sockets inherited the nonblocking listener mode, causing immediate 408 or connection reset when headers/body arrived separately. A 100 ms delayed raw request reproduced it. Request streams now explicitly use blocking mode with timeouts; delayed-header/body regression passes. | RESOLVED 2026-11-25; gateway regression and 3 exact-release delayed-packet/restore runs passed |
| KI-027 | High | Automatic daily backup keeps only one day: `run_daily` (`services/backup.rs`) deletes older daily files after each new one, all on the same disk as the live database. See SUGGESTIONS S-R01. Added by review 2026-11-27. **27 Nov 2026:** daily backups now keep the last 7 (`DAILY_KEEP`), go to a folder chosen in the Windows installer or on the Database Backups page (another drive or USB suggested), and fall back to the data folder with a visible warning when that folder is unreachable. Covered by IPC tests `manual_backups_are_permission_checked_complete_and_retained` and `daily_backups_use_the_chosen_folder_and_fall_back_when_it_is_missing`. Still open from S-R01: weekly/monthly copies and a "last off-computer backup" dashboard warning; installer prompt not yet tried on a real Windows install. **28 Nov 2026:** the owner's first install failed (per-user installer could not write to Program Files (x86)); the installer is now per-machine with default `C:\Program Files (x86)\Pusthakam`, and the folder is chosen in the setup wizard's Backups step instead of the installer. New build not yet tried by the owner. | Mitigated |
| KI-028 | High | Same-network staff pages and API use plain HTTP; staff passwords and session cookies cross Wi-Fi unencrypted. DECISIONS D-026 promised an encrypted LAN API. See S-R02. Added by review 2026-11-27. | Open: owner decision needed |
| KI-029 | Medium | Retired pairing, bearer-token staff/circulation and unauthenticated fingerprint routes removed from embedded HTTP server; current staff gateway retained. See S-R03. | Resolved: verified 1 December 2026 with `test_embedded_http_server_serves_no_legacy_staff_api` and `browser_logins_rotate_cookies_and_keep_permissions_and_logout_separate`; invalid GET-body test fixture corrected, production code unchanged. |
| KI-030 | Medium | No licence: no LICENSE file and no licence field in `package.json` or `Cargo.toml`. See S-R04. Added by review 2026-11-27. | Open |
| KI-031 | Medium | USER_MANUAL describes an immediate restore (actual: queued for next start), "rolling" backups and placeholder signing commands. See S-R06. Added by review 2026-11-27. | Open |
| KI-032 | Low | README and roadmap statuses are current as of 2 December 2026. Trimming the progress and handoff history remains open. See S-R07. | Open |
| KI-033 | Low | CI smoke steps now fail when the Windows NSIS installer or Linux Debian package is missing. A hosted run is pending. | Acceptance pending |
| KI-034 | High | Desktop staff startup or sign-in can stall when the machine is disconnected. Desktop query and mutation scheduling corrected. Packaged offline acceptance pending. | Acceptance pending |

KI-024 live diagnosis 25 November 2026: host all-interface listener and both portals respond200. Active trusted Wi-Fi is still classified Public; explicit Public TCP Block matches the installed running executable, and its Allow rule is Private only. Administrator launch failed0xc0000142. Set trusted connection Private through Windows Settings and recheck actual second device; not yet resolved.

KI-024 update 2026-11-25T12:14:58.549Z: owner explicitly confirmed the full OPAC URL with port4318 works on an actual second same-network device. OPAC reachability is confirmed by owner; staff login, capacity and outside-network access are not inferred. Earlier firewall/profile diagnoses describe prior observations and must not be treated as current failure evidence.

KI-024 owner confirmation 2026-11-25T12:17:30.108Z: both OPAC and staff now work on another device on the same network. Original same-network reachability issue resolved by owner observation. Public deployment, capacity and exhaustive workflow checks remain separate.

## KI-026: mobile browser usability

Owner reported OPAC and staff were not optimized on phones. The fresh compiled app now passes115 real-server Edge touch-emulation checks at320/390/768px: all14 staff sections/internal tabs, focus restoration, populated records/dialogs, sign-in, public OPAC and backups. Review found and corrected phone autofocus, backdrop focus loss, Classification/Periodicals filters, tab/toolbar overflow and page padding. Full frontend suite252 passed before backdrop correction; subsequent full run had2 loading-deadline failures, both resolved by an unchanged focused27-test rerun including navigation regressions. TypeScript/Vite/debug build and ESLint pass. Fresh NSIS package built; exact release115 mobile/browser and11 headless restore/delayed-packet checks pass. Physical phone, Safari and real soft-keyboard acceptance remain. See MOBILE_BROWSER_ACCEPTANCE.md; the installed application has not been replaced automatically.

## Review notes, 27 November 2026 (Claude)

Read-only review; owner to confirm before changing statuses above.
- KI-005 resolved. The repository includes the approved teal P icons generated on 23 November 2026.
- KI-010 updated 2 December 2026. The workflow configures Playwright alongside formatting, Clippy, tests and package builds. Hosted execution remains open.
- New issues KI-027 to KI-033 above come from this review; proposed fixes are in SUGGESTIONS.md under "Release-readiness review: 27 November 2026".


## Windows startup: migration line endings (30 November 2026)

Migration line-ending compatibility fix verified using11 focused Rust tests in an isolated Cargo harness that compiles the actual repository migrations.rs and embedded SQL, with a minimal error-type adapter. Ten repository migration tests plus one private owner-snapshot upgrade test passed. SQLite backup API created the isolated copy from a read-only, no-WAL source; original owner DB unchanged. Snapshot upgrades from24 to27, reopens, retains counts for catalogue/copies/members/loans/covers/fines/staff and passes integrity_check and foreign_key_check. Regression covers mixed historic CRLF1..15/LF16..24, unchanged recorded checksums/timestamps, fresh setup and SQL-tampering rejection. Initial harness compile hit a test-only SHA2 formatting error, corrected before11pass. Full app debug test build was canceled after dependency compilation in favor of focused harness; direct rustc harness attempt lacked release rlibs and did not run. These are not full app/native GUI tests. rustfmt applied to migration runner. npm.cmd run build:windows frontend build passed; Rust release compilation in progress. Actual root cause is line endings, superseding earlier speculative WebView2/profile troubleshooting. Native startup acceptance pending corrected installer.


30 November packaging follow-up: Corrected Windows NSIS installer successfully rebuilt with npm.cmd run build:windows after migration line-ending repair. TypeScript/Vite passed; optimized Rust release finished in6m03s; makensis produced8.07MiB installer at D:\Pusthakam\src-tauri\target\release\bundle\nsis\Pusthakam_0.1.0_x64-setup.exe. Existing Vite chunk-size and unused brand_browser_page warnings only. Source fix and10 repository migration tests plus private owner-snapshot test (11total) passed through isolated real-module Cargo harness. Real library file unchanged; isolated copy upgraded24to27, reopened, retained existing record counts and passed integrity/foreign-key checks. No checksum/history edits to owner database, no restart or unrelated process termination. .gitattributes pins SQL migration line endings toLF; no applied SQL files edited. New installer is concrete and ready for owner to install over current version; native GUI acceptance remains pending and PENDING_WORK records that release blocker. Earlier WebView2 hypothesis is superseded by owner confirmed migration0016 error. No commit/push.


30 November owner acceptance: corrected installed app now opens to sign-in; owner confirmed success and supplied screenshot. Migration startup blocker resolved. Authentication and other installer checks are separate.
