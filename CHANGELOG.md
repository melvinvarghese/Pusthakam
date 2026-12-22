# Changelog

## [Unreleased]

- Circulation offers course reading lists with shorter loan periods and advance bookings for specific copies and dates.
- Custom reports can combine filters and count matching rows by collection, shelf, status, or another column.
- Staff can build custom reports from catalogue, inventory, issued loan and stock verification data, save their report definitions, and export results to CSV or XLSX.
- Circulation staff can preview one overdue notice per selected borrower and record each sent notice in the Audit Log.
- Staff with catalogue edit permission can preview and update the collection and shelf location of selected copies in the Accession Register. Each saved batch has one audit entry.
- Desktop administrators can reset their password with a saved recovery code and get their username back. Desktop setup asks the first administrator to save a recovery code or confirm skipping it. Schools and public libraries can optionally add a second administrator.
- The desktop sign-in screen can create or switch to a separate library while preserving the existing library.

## [1.0.0]
### Fixed
- Updated audited Rust and npm dependencies. Updated XLSX import for the new ZIP reader and verified import and export regressions.
- Restored hosted browser checks on Ubuntu 24.04 and completed the Windows and Ubuntu package matrix.
- Windows installer and uninstaller now use the approved teal Pusthakam logo instead of the default setup icon.
- Existing libraries now open across Windows, macOS and Linux builds when migration files differ only in LF/CRLF line endings. Historical checksums remain unchanged, and actual SQL changes are still rejected.

### Added
- Personal libraries have My books, Family & friends, Borrowed books and a Wish list, with an Excel template for adding an existing collection.
- Scan ISBN can read a barcode photo on a phone over local Wi-Fi. A live camera view requires HTTPS in the browser.
- Password fields have a visibility checkbox and start masked.
- Membership renewal with a selected end date, optional photo on printed member cards, a staff-contact Forgot password popup in OPAC, and persistent admin dashboard notifications for new OPAC holds.
- Other library type in setup and Library Settings, with editable general borrowing defaults.
- Library-wide online ISBN cover lookup switch in Library Settings, shared by desktop, browser staff and OPAC; saved covers and manual uploads remain available when disabled.
- Public catalogue (OPAC) browse categories: members browse by names such as Malayalam Fiction, Physics or Management instead of DDC numbers. 31 default categories are filled in automatically from DDC numbers; staff manage them under Classification & Authorities → Browse Categories and adjust any book from its record form. OPAC results no longer show class numbers; book details show where to find the book.
- Daily backups keep the last 7 days in a folder chosen in the library setup wizard (Backups step, with a folder dialog; another drive or USB suggested), changeable on the Database Backups page. If the folder is unreachable, that day's backup goes to the data folder and the page shows a warning.
- The Windows installer installs for all users and offers `C:\Program Files (x86)\Pusthakam` as the default folder.
- Pusthakam starts with Windows in the system tray by default (turn off under Library Settings). A second launch opens the running copy instead of starting another one.
- Rebuilt public website (`website/`): Home, Features, Get Pusthakam, Status, FAQ and About pages with real screenshots from synthetic sample data, self-hosted fonts and no tracking. Old pages with unsupported claims removed.
- Explicit same-Wi-Fi host IP/OPAC URLs, separate local-only addresses, copy/refresh and network binding controls, with native Windows adapter discovery.
- Cover thumbnails in the desktop catalogue and public OPAC: saved-image reuse, automatic ISBN fallback, visible missing-cover/retry states and permission-aware public image access.
- Standalone debug and Windows installer build commands using Tauri frontend embedding.
- Swiss Stacks public catalogue with responsive holdings, real server pagination, classification/availability filters, keyboard book details and connection retry; embedded fonts/branding, Malayalam-aware search and safe catalogue text rendering.
- Reservations supports book-name and copy selection, including on-loan copies; Renew and Return offer searchable, paginated current-loan lists with existing review/confirmation.
- Title-and-copy lookup in Circulation Issue, a functional Barcode & Printing page with spine-label style, member cards and current-loan slip reprints, and native Windows Save As for PDF/XLSX reports.
- 100 bundled splash quotations with author/character credits and per-entry source, edition and review notes; stable per-launch selection avoids an immediate repeat. Remaining original-source image checks are recorded in `docs/SPLASH_QUOTE_SOURCES.md`.
- Read-only member fine accounts with currency-separated balances, assessed fine history and permission-scoped payment/waiver history for active and archived members.
- Live member-name suggestions in Circulation and Reservations, maximized startup, and close-to-tray with explicit Open/Quit actions.
- Library calendar settings for audited holiday dates and recurring closed weekdays, shared by issue and renewal due-date calculation.
- Windows Save As destination selection for catalogue exports, with cancellation, overwrite confirmation and saved-path feedback.
- Selected-title catalogue and holdings export in JSON, CSV, XLSX, MARC and MARCXML, with format warnings, permission checks and supported-field round-trip tests.
- Classification scheme codes in JSON/tabular imports, UDC/LC MARC mapping and Koha 952 inventory/accession-number import.
- Phase 1 foundation: Tauri 2 shell, Rust backend (SQLite WAL, migrations, settings, errors, logging), React UI shell, 17 Rust and 21 frontend tests.
- Visual world "Spine Label": ink rail and top bar, call-number label component, light/dark themes, Ctrl+K navigation, bundled fonts.
- `PRODUCT.md`, `DESIGN.md`, `.impeccable/` design records.
- Phase 2: first-launch setup wizard, local staff sign-in (argon2id, lockout, roles and permissions enforced in Rust), Library Settings page (library, member/item categories, loan rules, collections, locations, shelves), audit entries for changes, command-layer IPC tests.
- Phase 3: catalogue (records, contributors, subjects, ISBN, duplicates, archive), copies with accession numbers/barcodes/statuses and history, Malayalam-aware full-text search with scanner shortcuts, Accession Register, accession number format setting, printable barcode labels.
- Import: MARC (ISO 2709) with a Koha profile and CSV with column mapping; preview-then-confirm wizard, duplicate policies, one transaction, full report.
- Roadmap: LAN mode (several computers, one library) added as Phase 7b.
- "Online Tools" menu (DDC Number List, Library Toolkit) opening approved links in the system browser.
- Roadmap: MARC21/Koha migration moved up to Phase 3.
### Changed
- Audited splash quotation sources; corrected Morley excerpt punctuation and Lang chapter references, replaced 12 blocked links with primary-text editions, and recorded per-entry retrieval/signoff limits.
- Linux package CI now requires a Debian package and verifies installed assets, isolated process startup/restart and database integrity before uninstalling. Native interactive acceptance remains open.
- Setup sidebar fills the available window height. LAN hosting now owns a real listener across startup/settings changes and reports binding failures instead of deriving Active status from a saved flag.
- Removed the permanent "Offline" message from the UI at the owner's request.
- Replaced the original ivory/sage Inter UI (rejected as generic) with Spine Label. Removed the Malayalam word from the UI at the owner's request.
- Phase 0 documentation: product specification, architecture, database design, roadmap, testing strategy, decisions, known issues.
- `CLAUDE.md` persistent project instructions; `PROGRESS.md` status tracking.

### Confirmed loan-history import

- Added administrator-only neutral CSV confirmation for open and closed loans, preserving source history in schema 18.
- Added atomic rollback, source/file repeat protection, stale-preview and date-overlap checks. Open loans require explicit current-policy consent; closed history does not alter stock or assess fines.
- Member loan history identifies imported source and original staff label. Renewals, reservations and financial history remain pending in Phase 4.

### Renewal-history import

- Added administrator-only source-linked renewal CSV preview and atomic confirmed import with schema 19 provenance.
- Validate complete chronological due-date chains, source references, repeat imports and stale previews. Preserve historical event dates/staff labels without changing current due dates, stock or fines.
- Member loan history now shows renewal counts, including imported events; these count toward subsequent normal renewal limits.

### File chooser appearance

- Made native Choose file controls clearly button-shaped using shared light/dark theme colors, with hover, disabled and keyboard-focus behavior retained. Catalogue import now shares the same file-field component as the other upload screens.

### Five-feature history migration batch

- Added one administrator preview/confirmed transaction for reservation history, assessed fines, allocated payments, waivers and currency-separated source/destination reconciliation.
- Preserve source provenance in schema 20; enforce queue order, reference/date/money constraints, duplicates, stale reviews and full rollback. Reread saved records before commit and retain recent reconciliation summaries.
- Imported settlement history shows original source staff labels and recorded timestamps; existing waiver-reason permissions remain enforced. Unsupported charge/queue mappings are explicitly rejected.
