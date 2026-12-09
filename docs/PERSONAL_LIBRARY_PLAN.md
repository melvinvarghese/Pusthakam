# Personal library release plan

The owner wants one implementation batch and one release that includes the Personal library workflows and the features previously proposed for a follow-up. Personal library is for readers worldwide. A single collection can contain books and contact names in multiple languages and scripts.

## What people can do

- Choose **Personal library** in setup. Use the description “For your own books or a collection you share with family and friends.” Keep setup focused on the library name, administrator and backups. Reuse the Private collection profile identity so existing installations retain their records.
- Open **My books** and add a book with its title. Author, publisher, ISBN, cover, shelf location and price paid are optional. Provide **Fill from ISBN** as a convenience and allow manual entry without internet. Show shelf and price per physical copy. Search by title, author and ISBN, and filter by shelf, reading status and lending status.
- Add someone to **Family & friends** using their name. From a book, select **Lend a book** and choose the person. A return date is optional. Show who has the copy and provide **Mark as returned** and lending history. Show local reminders for dated loans coming due or late while using the app. Keep fines and formal member categories out of the personal workflow.
- Download an Excel template with **Serial No.**, **Book title**, **Author**, **Publisher** and **Price paid**. Paste an existing list, save the file, and upload it. Require a title per book row. Treat the serial number as a spreadsheet row reference. Use the library's configured currency and preserve blank prices and Unicode text. Preview valid rows, errors and possible duplicates before importing. Offer compatible Excel export. An optional shelf column can preserve copy locations in a round trip.
- Review duplicates during manual entry and import. Use ISBN where available and title plus author as a possible match. Offer **Add another copy** for intentional duplicates and preserve separate editions.
- Set **To read**, **Reading** or **Finished**, and save private notes. Reading status and lending status can coexist. Keep a **Wish list** for books people want to acquire, with an action to move a purchase into My books.

## Connected features in the same release

- **Cloud sync.** Add optional sign-in and device linking. Sync books, copies, family contacts, lending, reading status, notes and wish-list records privately. Preserve local use when offline and queue edits for reconnect. Use one authoritative cloud service for linked devices, with local copies and versioned changes. Plan stable IDs, retry-safe writes, explicit conflict handling, a sync status, and device unlinking. Backups remain independently restorable. Hosting provider, accounts and sync protocol remain design choices.
- **Public sharing.** Extend the existing web catalogue with an owner-controlled read-only link, off by default. Publish only selected books and approved bibliographic fields. Keep contacts, borrower names, lending history, shelf locations, price, reading status and private notes private. Support revocation and enforce the published field set on the server.
- **Phone camera scanning.** Scan an ISBN from the authenticated phone browser over HTTPS. Match against the library first, then open the existing record or review a new book before saving. Use optional ISBN autofill and provide manual ISBN entry when access is denied or scanning fails. No automatic creation from a raw scan.

### Cloud sync implementation contract

1. Link a device through an authenticated, expiring enrollment grant. Bind the device to one library on the server. Keep credentials in the OS credential store and support revocation. For the initial upload, show which existing local collection will be linked and preserve a local backup.
2. Commit each local change and its outgoing operation together. Give syncable books, copies and people stable identifiers distinct from their local numeric database keys. Store outgoing operations durably until acknowledged.
3. Apply changes through the existing Rust services. The server commits the edit and a receipt together, keyed by library, authenticated device and operation ID. A retry returns the previous result. Reusing an ID with a different payload fails. Download committed changes using a per-library cursor and advance it only after applying a page locally.
4. Compare the last known revision when editing existing data. Return a visible conflict when an update cannot be safely combined. A rejected second loan stays visible until the user resolves it. Keep backups independent and exclude all private data from public sharing.
5. The first test uses two disposable local device stores and the existing authoritative Pusthakam database. The test receipt and outbox simulate delivery and reconnect while real circulation commands recheck copy availability. Hosted authentication, production outbox and pull delivery, device linking, and real network interruptions require separate acceptance.

## Implementation order within the batch

1. Audit the existing setup, catalogue, holdings, XLSX, lending, backup and ISBN paths. Map existing required fields and defaults, especially accession IDs and due dates. Reuse copy shelf and price fields. Confirm migration behavior for existing private collections and permissions for private notes.
2. Implement profile-specific setup and navigation, simplified book and contact forms, and lending and return. Add reading, notes, wish list and reminder behavior under the same profile. Store any new persistent fields through Rust services and migrations.
3. Wire Excel template, preview, duplicates, commit and export through existing import/export services. Verify transactional imports and deliberate repeat imports.
4. Implement and verify the sync service and linked-device workflow, then add sharing controls and browser scanning through the existing web entry points where practical.
5. Verify the combined experience in an installed Windows build before including it in the release candidate. Run the existing release checks alongside personal-mode acceptance.

## Release acceptance

- Complete setup offline and reach My books. Add ISBN-free titles in several languages and scripts and find them again after restarting. Include accented Latin, right-to-left, East Asian and South Asian text.
- Import a mixed-language XLSX with blank optional fields, malformed prices, repeated rows and deliberate extra copies. Verify preview counts and row feedback. Export and reopen it in Excel to check titles, author names, copies and prices in the configured library currency.
- Lend a specific copy with and without a due date. Verify its borrower, local reminder when applicable, return and history across restarts.
- Change a reading status and add a private note while the copy is lent. Move a wish-list item into My books. Back up and restore to confirm the personal records survive.
- Upgrade an existing private collection and smoke-test school and public setup, catalogue, loans and import. Cover the new rules at the Rust and frontend entry points.

- Link two devices and check an offline edit, reconnect, repeat delivery, concurrent edits, and unlinking. Verify private fields remain accessible only to authorized devices.
- Publish selected books, inspect the link anonymously, confirm private data is absent and revoke the link.
- Scan valid and unreadable barcodes on physical Android and iPhone browsers. Verify permission denial, duplicate match, manual fallback and reviewed save.

Local in-app reminders, reuse of the existing private profile, authenticated optional sync, selected-book sharing, and use of the phone browser are design choices. Provider selection and deployment remain open.

## Implementation checkpoint

2026-12-09T07:22:37.386Z

Setup and Settings now display Personal library with the approved setup description. Personal setup skips loan rules in both directions, seeds the existing private profile defaults and submits zero fines. The stored private profile code stays compatible. Two focused Vitest files passed all 22 tests. The first typecheck was still running at this checkpoint. Existing loans require a due date in SQLite. Next: wire the personal landing and navigation from the saved profile, then implement the simplified book and lending paths. Connected features and installed acceptance are pending.

2026-12-09T07:29:15.887Z

Personal libraries open My books and show Family & friends and Borrowed books in navigation. The personal add-book form supports title-only entry, optional author and publisher, ISBN autofill and existing duplicate review. Add a person uses the existing member save path with generated internal number and the Reader category when available. The add-book action currently creates a catalogue record; creating its first physical copy atomically is the next implementation step. Book-page lending, no-date loans, XLSX round trip, reading features, cloud sync, public sharing, camera scanning and installed-app acceptance are still pending. Seven focused frontend files passed all 64 tests; typecheck and changed-file ESLint passed.

2026-12-09T07:32:29.255Z

Add a book now submits optional shelf and price with the title. The Rust catalogue command creates the initial copy and assigns its accession number within the same transaction as the book, using existing catalogue permission checks. A native IPC regression covers invalid-price rollback and saved copy values. Two focused frontend tests and targeted ESLint passed. Native IPC and final typecheck were running at this checkpoint. Next: collect those checks, then implement personal lending and the Excel template flow. Reading features, connected features and installed acceptance remain pending.

2026-12-09T07:38:23.861Z

Personal Import books now opens on XLSX and can download the five-column template. The template columns are recognized and each book row yields a physical copy even when the price is blank. Book details link an available or loaned copy to the corresponding existing circulation form. Date-free lending, borrower details on the book page, personal export presentation, reading and wish-list features, cloud sync, public sharing, phone scanning and installed acceptance remain open. Next: collect the template IPC and final frontend checks, then implement the no-due-date data path.

2026-12-09T07:39:54.574Z

Native and loopback staff HTTP tests both passed for title and first-copy creation, invalid-price rollback, and XLSX template permissions and headings. The template parser check preserved Malayalam, a paid price and a blank price, creating one copy per row. Final frontend typecheck, changed-file ESLint and the 32-test navigation/circulation rerun passed. The implementation batch remains open. Next: design and implement optional due dates across circulation, fines, reports and member history while retaining dated historical loans. Personal Excel export workflow, reading features, cloud sync, sharing, camera scanning and installed-app acceptance remain pending.

2026-12-09T08:18:21.825Z

Added a nullable loan due date migration, an optional personal return date on the book-to-lending path, and null-safe handling in open loans, member history, reports, fines, renewals and OPAC. Dated institutional confirmation stays policy-based. The first 26 frontend tests and typecheck passed. Added exact payload regression for lending without a date; final frontend and native IPC checks are running. Next: verify the loan migration and personal lend/return end to end before extending the remaining release workflows.

2026-12-09T08:21:17.401Z

Personal library can lend the selected copy with a specific return date or no date. Undated loans remain visible in current loans and member history, can be returned, and are excluded from overdue and fine calculations. The personal lending flow records no fine terms. Desktop IPC passed all 45 tests; loopback staff HTTP passed all 3 focused Personal library tests; 27 frontend tests passed. An in-memory v31 to v32 upgrade preserved dated loans and links to renewals and fine terms with no foreign key violations. The full Personal library release is still in progress. Next: show the current borrower directly on the book page, then finish personal Excel export, reading features and connected workflows. Installed-app and physical phone verification are pending.

2026-12-09T08:21:40.687Z

Rust upgrade regression preserved open and closed dated loans and their fine terms. The final frontend typecheck and changed-file ESLint passed. Personal library remains in progress. Next: show the current borrower on the book page, followed by personal Excel export, reading features and connected workflows.

2026-12-09T08:28:25.233Z

The book page now displays the current borrower and optional due date per copy to staff with circulation permission. My books offers the matching Personal library Excel layout for selected titles. A new My reading section stores reading status and private notes separately from lending and export data. The first 16 frontend tests and typecheck passed before the reading changes. Native borrower and mixed-language export checks and final reading verification are pending. Next: collect the desktop and browser checks, then finish the remaining Personal library and release gates.

## Personal book metadata verification in progress

2026-12-09T08:32:20.193Z

The final app frontend passed 17 export and shell tests, typecheck and targeted ESLint. The first native attempt combined an older binary with newer assertions, and the next compile caught a missing Rust macro qualifier. The qualifier is fixed and the final native/HTTP run is in progress. A release preflight confirmed that the production installation is present and Windows Sandbox, Hyper-V, VirtualBox and VMware commands are unavailable here. Clean installer and physical hardware acceptance remain pending.


2026-12-09T08:34:03.110Z

Book detail shows the current borrower and due date to users with circulation permission, and clears the borrower after return. My books exports selected titles in the matching five-column import layout. The workbook reopened in the importer with Japanese, Arabic and accented Latin text and paid, zero and blank prices. My reading saves status and notes separately from lending; the catalogue-only viewer was denied notes and borrower data. Final desktop IPC passed 46 tests, focused staff HTTP passed 4, and frontend passed 17 plus typecheck and targeted ESLint. Remaining release work includes wish list, reminders, catalogue filters, cloud sync, public sharing, phone scanning, clean Windows and device acceptance, and release signing. Next: implement wish-list promotion to a physical copy within a single transaction. A clean Windows acceptance environment is still required.

2026-12-09T08:54:45.583Z

The local two-device protocol trial passed over desktop IPC and loopback staff HTTP. A queued Arabic title survived reopening the device store. The authoritative transaction created one book and copy after a simulated lost acknowledgement and retry, and rejected reuse of the same operation key with a different payload. The first of two prepared loans took effect; the server rejected the second and that device retained the conflicting entry. This verifies the test protocol and existing loan guard, with production cloud sync still pending. Next: implement authenticated device linking, production transactional outbox and receipt storage, and a versioned pull feed. No hosted endpoint or real device account is configured.

2026-12-09T09:01:04.860Z

Added opt-in Personal library device links bound to authenticated staff accounts, link revocation, a durable transactional outbox for new books, authoritative replay receipts, and an ordered pull feed with atomic replica apply. The synchronized fields are title, first author, publisher, ISBN and first-copy price. This is a backend slice with no automatic HTTPS transport or Settings controls. An initial build caught an unsupported usize SQL parameter, corrected to i64. Desktop and loopback staff HTTP tests are running for multiple databases, retry, rollback, cursor progress and revocation. Next: collect the results, then wire authenticated transport and device setup UI before exposing sync.

2026-12-09T09:02:55.956Z

Verified persistent new-book sync through the production commands. An authoritative host and two separate replica databases converged after a duplicate upload; applying a broken feed page rolled back the whole page, acknowledging the original operation cleared its outbox entry, and revocation rejected later requests. All 48 desktop IPC tests and both focused loopback staff HTTP sync tests passed. This backend slice syncs newly added books and the first-copy price. Initial transfer of existing collections, other entities and edits, automatic HTTPS transport, Settings controls and hosted acceptance are pending. Next: implement the authenticated HTTPS client and Settings workflow without exposing a control before transport is working.

2026-12-09T09:31:36.138Z

Added a desktop Personal library Cloud sync panel and an HTTPS client for the existing authenticated staff gateway. Connect links an empty device, remembers only the host and device identity, and pulls new-book changes; Sync now uploads queued books and downloads pages using fresh host credentials. HTTPS origins are validated, redirects disabled, passwords are not persisted, and each applied page commits its cursor atomically. Initial Rust dependency and compilation checks progressed on Windows; all-target offline metadata was missing an Android-only crate. An initial frontend typecheck caught an undefined-status narrowing issue, corrected before the rerun. Targeted Settings tests, final native checks and frontend checks are in progress. A configured HTTPS host, real certificate acceptance, existing-library upload and other entity synchronization remain pending.

For the first desktop workflow, configure a trusted Pusthakam staff host behind HTTPS and its matching public origin. On an empty Personal library device, open Library Settings, enter that HTTPS origin and a device name, and sign in with the host administrator account. Use Sync now with host credentials to upload queued new books and download changes. An independent installer and external HTTPS acceptance run remain open.

2026-12-09T09:38:48.581Z

Cloud sync is available in Personal library Settings for desktop administrators. It connects an empty library to a configured HTTPS staff host, queues new books durably, and transfers them on Connect and sync or Sync now. The app stores the host and device link and clears the entered password. The final Windows IPC suite passed 49 tests, all 3 focused sync tests passed under the loopback staff suite, and 12 Settings tests, typecheck and targeted ESLint passed. Hosted certificate, account sign-in and transfer remain unverified without an operator-configured Pusthakam HTTPS host. Existing collections, edits, loans and notes, background transfer, installer packaging and clean Windows acceptance remain pending. Next: run an end-to-end connection and new-book round trip against a configured HTTPS host with a disposable library before distribution.

2026-12-09T12:15:08.672Z

Added wish list with transactional move into My books, seven-day return reminders, shelf/reading/lending filters, revocable public links for selected titles, and in-browser ISBN scanning with manual entry and duplicate lookup. The public page renders only title, author and publisher. ZXing is bundled locally. The initial npm install hit sandbox EACCES; the reviewed retry succeeded and reported zero vulnerabilities. An initial Windows Rust check and frontend typecheck passed before final integration. Native, frontend and browser regression checks are running. Next: collect verification, fix any regressions, and validate real phone scanning and sharing over configured HTTPS before distribution.

2026-12-09T12:21:18.199Z

Wish list acquisition creates its first copy and safely reuses the result after retry. My books filters by shelf, reading status and lending status, and shows dated loans due in the next seven days or overdue. Public links show selected active titles, authors and publishers and revoke immediately. The general public catalogue is disabled for Personal library to protect unselected books. The bundled camera decoder scanned a simulated EAN-13 stream in Edge, checked the ISBN and opened the review form, and released the camera. Desktop IPC passed 51 tests, the focused staff HTTP suite passed 9, and 46 focused frontend tests, targeted ESLint and the Vite production build passed. The Edge scanner smoke test also passed a repeat run with exit code 0. The first run passed and exited after its Vite process was stopped. Clean Windows and physical Android/iPhone acceptance remain pending. Physical Android/iPhone, deployed HTTPS and clean Windows installer acceptance remain pending. Next: run the physical-phone scanner and configured HTTPS share/sync checks with a disposable library.

2026-12-09T12:59:32.369Z

Owner requested an installer for physical phone testing. The existing NSIS bundles were dated 3 December and predated the Personal library changes. Started a current-user Windows x64 preview package with app identifier app.pusthakam.personalpreview, a distinct executable/install name and production installer hooks removed. It uses separate application data and is intended for disposable phone testing. Build and final package checks pending. Next: collect the bundle, verify identity, checksum and signature status, and give the owner the install and browser test paths.

2026-12-09T13:13:16.052Z

Built the unsigned current-user Windows x64 Personal Library Preview installer at src-tauri/target/release/bundle/nsis/Pusthakam Personal Library Preview_0.1.0_x64-setup.exe (10,888,256 bytes, SHA-256 332AB0FCEC271981B149E9CCD474C3FD52DD1BF6C2C9947C07CF6F08D04B3A5B). Checked installer metadata and confirmed app.pusthakam.personalpreview in the executable. The existing production installer hash is unchanged. No installation was performed. Production is listening on 4318; use port 4320 for the preview. Next: owner installs the preview, creates a disposable Personal library, enables browser staff access and opens the displayed /staff address on the same Wi-Fi. Camera checks require a configured trusted HTTPS address.

2026-12-09T14:07:44.824Z

Owner reached the Personal library staff app on a phone over LAN HTTP. Live camera remained blocked by the browser. Added a rear-camera/photo picker in the ISBN dialog that decodes locally and retains manual entry and duplicate checking. Added default-masked Show password checkboxes to the shared staff and desktop input and the separate OPAC sign-in/change forms. Rebuilding the same isolated preview installer so it can update the installed Home Test library. Build, focused regressions and browser photo decoding are running. Next: verify the rebuilt installer and provide its path for the physical phone retest.
