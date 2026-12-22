# Pusthakam — End-User Operations Manual & System Guide

_Version 1.0 · Desktop Library Management System_

---

## Table of Contents

1. [Introduction & System Principles](#1-introduction--system-principles)
2. [Installation & Platform Setup](#2-installation--platform-setup)
   - [Windows (x64)](#windows-x64)
   - [Linux (Debian / Ubuntu / Fedora)](#linux-debian--ubuntu--fedora)
3. [Quick-Start Guide (5-Minute Onboarding)](#3-quick-start-guide-5-minute-onboarding)
4. [First-Run Setup Wizard](#4-first-run-setup-wizard)
5. [Catalogue & Accession Register](#5-catalogue--accession-register)
   - [Bibliographic Records](#bibliographic-records)
   - [Physical Copy Accessioning](#physical-copy-accessioning)
   - [Classification & Authority Control](#classification--authority-control)
   - [Bulk Operations & Cover Management](#bulk-operations--cover-management)
6. [Circulation Desk](#6-circulation-desk)
   - [Issuing Items](#issuing-items)
   - [Returning Items & Condition Assessment](#returning-items--condition-assessment)
   - [Renewals & Hold Reservations](#renewals--hold-reservations)
   - [Library Calendar & Closures](#library-calendar--closures)
   - [Fines Ledger & Payment/Waiver Settlement](#fines-ledger--paymentwaiver-settlement)
7. [Patron & Member Management](#7-patron--member-management)
8. [Periodicals & Serials Management](#8-periodicals--serials-management)
9. [Acquisitions & Purchase Orders](#9-acquisitions--purchase-orders)
10. [Reports & Exports](#10-reports--exports)
11. [Data Migration (Koha, MARC, CSV, XLSX)](#11-data-migration-koha-marc-csv-xlsx)
12. [Backup, Restore & Disaster Recovery](#12-backup-restore--disaster-recovery)
13. [Local Network (LAN) Multi-Device Mode](#13-local-network-lan-multi-device-mode)
14. [Code Signing & Application Upgrades](#14-code-signing--application-upgrades)
15. [Troubleshooting & Frequently Asked Questions](#15-troubleshooting--frequently-asked-questions)

---

## 1. Introduction & System Principles

Pusthakam is an offline-first desktop library management system engineered for school, college, community, and public libraries. Built on Tauri 2, Rust, SQLite, and React 19, Pusthakam delivers professional library administration without cloud dependencies, subscriptions, or telemetry.

```
+-----------------------------------------------------------------------+
|                         Pusthakam Desktop App                         |
|                                                                       |
|  +--------------------+                     +----------------------+  |
|  |  React 19 Frontend | <--- IPC Events --  | Tauri 2 Rust Backend |  |
|  |  (Accessible UI,   | --- IPC Commands -> | (Argon2id, Actix LAN,|  |
|  |   Keyboard Nav,    |                     |  PDF/XLSX Exporters, |  |
|  |   Live Announcer)  |                     |  FTS5 Search Engine) |  |
|  +--------------------+                     +----------------------+  |
|                                                         |             |
|                                                Local SQLite (WAL)     |
|                                                +--------------------+ |
|                                                | pusthakam.sqlite3  | |
|                                                | Zero Cloud Telemetry |
|                                                +--------------------+ |
+-----------------------------------------------------------------------+
```

### Core Architecture Highlights

- **Zero Remote Dependencies:** All catalogue searches, circulation rules, PDF/XLSX generation, and barcode rendering execute locally on your computer. An internet disconnection will never halt desk operations.
- **ACID-Compliant Storage:** Library data resides in a local SQLite database utilizing Write-Ahead Logging (WAL) and synchronous file locking for complete crash resilience.
- **Local Network Support (Phase 7b):** One designated desktop acts as the local library server. Staff on other laptops, tablets, or phones on the same Wi-Fi or LAN can access a browser circulation portal (`/staff`) or public OPAC (`/opac`) without touching the internet.
- **Accessible & Screen-Reader Ready:** Built-in ARIA live regions (`LiveAnnouncer`) announce loan status, issue confirmations, and catalogue search results for Windows Narrator and NVDA users.

---

## 2. Installation & Platform Setup

### Windows (x64)
- **Minimum Requirements:** Windows 10 (version 1809 or higher) or Windows 11; 4 GB RAM; 250 MB disk space.
- **Runtime Dependency:** Microsoft Edge WebView2 Evergreen Runtime (pre-installed on Windows 10/11; automatically verified on launch).
- **Installation Procedure:**
  1. Download `Pusthakam_1.0.0_x64-setup.exe`.
  2. Match the installer's SHA-256 checksum against the one supplied with the download, then run the installer. Windows may request administrator approval for the all-users installation.
  3. The installer creates a desktop shortcut and registers Start Menu entries.
  4. Application data is stored securely in `%APPDATA%\app.pusthakam.desktop\`.

  To read the checksum, open PowerShell in the download folder and run:

  ```powershell
  Get-FileHash -Algorithm SHA256 -LiteralPath .\Pusthakam_1.0.0_x64-setup.exe
  ```

### Linux (Debian / Ubuntu / Fedora)
- **System Dependencies:** `libwebkit2gtk-4.1`, `libssl`, `libayatana-appindicator3`.
- **Installation via `.deb`:**
  ```bash
  sudo apt-get update
  sudo apt-get install -y libwebkit2gtk-4.1-0
  sudo dpkg -i pusthakam_amd64.deb
  ```
- **Execution via AppImage:**
  ```bash
  chmod +x Pusthakam-x86_64.AppImage
  ./Pusthakam-x86_64.AppImage
  ```
- Application data is located in `~/.local/share/app.pusthakam.desktop/`.

---

## 3. Quick-Start Guide (5-Minute Onboarding)

1. Start Pusthakam and follow the [setup wizard](#4-first-run-setup-wizard).
2. In **Catalogue**, choose **Add record** for one title or **Import** for a list. Add a physical copy to a title before lending it.
3. Open **Members** to register a borrower.
4. In **Circulation**, choose **Issue**. Select the borrower and the copy, then confirm the loan. Use **Return** to check the copy back in.
5. Open **Database Backups** to make and verify your first backup.

![Catalogue with book records and copy counts](../website/assets/screens/catalogue.webp)

### Personal library

Choose **Personal library** at setup for your own books or a collection you lend to family and friends.

- Open **My books → Add a book** for a single title, or use **Scan ISBN** to read a barcode.
- To bring an existing spreadsheet, open **My books → Import books → Download Excel template**. Paste your values into the template, save it, choose the file, and review the import before confirming. Only **Book title** is required.
- Add borrowers under **Family & friends**. Open **Borrowed books → Lend a book** when someone borrows a copy. Use the return action when you get it back.
- Use **Wish list** to keep track of books you want to add later.

## 4. First-Run Setup Wizard

1. In **Your library**, enter the library name and choose its type and currency.
2. In **Loan rules**, review the defaults for the library type you selected.
3. In **Backups**, choose where scheduled snapshots should go. Leave the folder blank to use Pusthakam’s data folder.
4. In **Administrator**, create your account with a password of at least 10 characters. Use **Show password** to check your entry if needed.
5. Choose **Create library**. In the desktop app, download or copy the one-use recovery code, then choose **I saved the code**. Keep your username, password and recovery code in a password manager or another private place. If you choose **Continue without recovery**, the app asks you to confirm.
6. School and public libraries can add a second administrator during desktop setup. Give this role to someone you trust with full library access. If you work alone, choose **Skip for now**.

### Recover access or start a separate library

Reinstalling Pusthakam keeps your library and its existing sign-in. On the desktop sign-in screen, choose **Use a recovery code**, enter the saved administrator code and choose a new password. Pusthakam fills in the recovered username so you can sign in. Browser staff recovery also asks for the username. After signing in, generate a replacement code in **Staff & Permissions → Recovery code**.

If you no longer have your password or code, check your password manager or ask another administrator for your username and a password reset. An administrator recovery code has to be saved while you have access to the library.

To start an empty library, choose **Create or switch library → Create new library** on the desktop sign-in screen. Pusthakam restarts into setup. Give the new library its own name and sign-in. To reopen the original library, sign out and select it under **Create or switch library**. Each library keeps its own records, files and backups. An additional library uses a separate subfolder if you choose an external daily backup location.

---

## 5. Catalogue & Accession Register

### Bibliographic Records
- **Search & Filter:** Find records instantly by title, author, subject, ISBN, or classification number using full-text search (FTS5).
- **Adding / Editing Records:** Navigate to **Catalogue** &rarr; **Add record**. Enter mandatory title, optional subtitle, edition, publication year, publisher, ISBN-10 or ISBN-13, and Dewey or Colon classification call numbers.
- **Contributors & Subjects:** Tag multiple contributors (Author, Editor, Translator, Illustrator) and controlled subject headings.

### Physical Copy Accessioning
In Pusthakam, one bibliographic record can hold multiple physical copies:
- Click **Add Copies** on any title details view.
- Specify quantity to batch-create copies.
- For each copy, assign an **Accession Number** (sequential inventory number), a **Barcode** (for laser or CCD optical scanners), a **Shelving Location**, and an **Item Category**.
- Track physical item condition: `Available`, `On Loan`, `Reserved`, `Damaged`, `Lost`, or `Withdrawn`.

### Classification & Authority Control
- **Schedules Browser:** Browse hierarchical DDC (Dewey Decimal), UDC, LCC, and Colon Classification schedules under **Classification**.
- **Managed Authorities:** Centralized authority registries for Authors, Publishers, and Subject headings. When an author's name or subject term is updated or merged, all linked bibliographic records and search indexes update synchronously.
- **MARC Authority Mappings:** Standard 100/700 (Authors), 260/264 (Publishers), and 650 (Subjects) tag parsers ensure seamless interoperability.

### Bulk Operations & Cover Management
- **Local Cover Art:** Attach PNG or JPEG cover images (up to 2 MB) securely stored in the application data repository with path traversal protection.
- **Batch Archiving:** Select multiple records in the catalogue table to batch-archive or batch-restore with mandatory confirmation and audit logs.
- **Bulk edit copy placement:** In **Accession Register**, select up to 100 copies and choose **Bulk edit selected**. Choose a collection, a shelf, or both. A shelf sets its location automatically. Select **Preview changes** to compare the current and proposed placement for each affected copy, then **Save changes**. Staff need permission to edit the catalogue. Pusthakam saves the batch together and records it in the **Audit Log**.
- **Duplicate Detection:** Automated detection flags duplicate ISBNs, titles, or accession numbers before saving.

---

## 6. Circulation Desk

The circulation desk handles everyday patron interactions with optical barcode scanner integration.

```
+-----------------------------------------------------------------------------+
|                          CIRCULATION DESK WORKFLOW                          |
|                                                                             |
|  +--------------------+      +--------------------+      +----------------+ |
|  | 1. Scan/Enter      | ---> | 2. Eligibility &   | ---> | 3. Scan Copy   | |
|  |    Member Number   |      |    Block Checks    |      |    Barcode     | |
|  +--------------------+      +--------------------+      +----------------+ |
|                                       |                          |          |
|                              Checks: Expiry,             Checks: On shelf,  |
|                              Loan limits, Fines          Hold reservation   |
|                                                                  |          |
|  +--------------------+      +--------------------+      +----------------+ |
|  | 6. Print Due Slip  | <--- | 5. Issue Confirmed | <--- | 4. Due Date    | |
|  |    (Optional)      |      |    (Status: Loan)  |      |    Calculated  | |
|  +--------------------+      +--------------------+      +----------------+ |
|                                                          Considers Weekly   |
|                                                          Closures & Holidays|
+-----------------------------------------------------------------------------+
```

### Issuing Items
1. Navigate to **Circulation** &rarr; **Issue**.
2. Scan or enter the **Member Number** (or type patron name for live auto-complete suggestions).
3. Scan or enter the copy **Barcode** (or Accession Number).
4. Pusthakam verifies member eligibility:
   - Membership expiry date is checked.
   - Active loan count versus category loan limits is verified.
   - Outstanding unpaid fines are evaluated against blocking thresholds.
   - Existing holds/reservations by other patrons are enforced.
5. The system calculates the due date considering library operating days and calendar holidays.
6. Click **Confirm Issue** (or press Enter). The copy status changes to `On Loan`.
7. An accessible ARIA live alert announces: *"Loan issued to [Member Name]. Due date: [Date]."*

### Returning Items & Condition Assessment
1. Navigate to **Circulation** &rarr; **Return**.
2. Scan the copy **Barcode**.
3. Pusthakam displays the active loan, borrower name, and due date.
4. Select the return condition:
   - **Normal / Available:** Returns item to shelf.
   - **Damaged:** Prompts for damage assessment notes and fine levy.
   - **Lost:** Closes loan, updates inventory status to `Lost`, and bills replacement cost.
5. If overdue, the system calculates fines according to the policy in effect when the item was borrowed.
6. An accessible ARIA live alert announces: *"Copy returned. Condition: Normal."*

### Renewals & Hold Reservations
- **Renewals:** Extend loans if renewals remain under the policy limit and no other patron has placed a reservation on that title.
- **Hold Queue (Reservations):** When an item is on loan, other members can place a hold. When the item is returned, Pusthakam alerts staff, marks the reservation `Ready for Pickup`, and reserves the copy exclusively for that member for 7 days.

### Library Calendar & Closures
- Configure regular weekly closures (e.g., Sundays) and public holidays in **Settings** &rarr; **Calendar**.
- If a loan due date lands on a scheduled closure, Pusthakam automatically rolls the due date forward to the next open business day.

### Fines Ledger & Payment/Waiver Settlement
- Accessible from **Circulation** &rarr; **Fines** or the member's profile.
- Displays assessed date, overdue days, initial amount, paid amount, and outstanding balance.
- **Settlement:** Record partial or full payments via cash, card, or UPI.
- **Waivers:** Authorized staff can waive fines with required explanatory notes logged in the audit trail.

---

### Overdue notices

In **Circulation → Overdue**, select up to 50 borrowers and choose **Preview notices**. The preview includes all current overdue loans for each selected borrower, including loans on other pages.

Use **Email**, **WhatsApp**, or **Copy notice** to prepare the message. Send it through your chosen app, then choose **Mark as sent** in Pusthakam. This records who confirmed it and when in the Audit Log. The overdue list shows the last confirmation for each borrower. If the borrower’s overdue loans change, refresh the preview before recording the notice. This workflow requires permission to issue loans.

### Course reserves

In **Circulation → Course reserves**, staff with catalogue edit permission can create a course, set a loan period from 1 to 30 days, and add copies by barcode or accession number. Checkout uses the shorter of the regular loan period and the course period, with the usual closed-day adjustment. If a copy is on several active courses, the shortest period applies. Course reserve copies cannot be renewed. Archive a course to stop applying its rules while keeping its reading list available for reuse. Existing due dates stay in place.

### Advance bookings

In **Circulation → Advance bookings**, enter a copy barcode or accession number, the member number, and the first and last day of the booking. Both dates are included and must be open days. Staff can review and cancel current and upcoming bookings.

Checkout and renewal check for conflicts. Before a booking starts, the copy can circulate if it is due back before the start date. During a booking, the copy can go to its booked member and is due by the end of the booking. An overlapping ordinary hold stays in the queue until it can safely be made ready. A booking made while a copy is on loan depends on the current borrower returning it by its due date.

## 7. Patron & Member Management

- **Directory:** Search members by name, member number, email, phone, or category.
- **Categories:** Configure student, faculty, staff, or general public categories with independent loan limits (e.g., 5 books for students, 15 for faculty) and loan duration rules.
- **Member Cards:** View and print patron library cards featuring library branding, photo, barcode, and expiration date (ISO 7810 format).
- **History:** Complete ledger of active loans, borrowing history, reservations, and fine transactions.

---

## 8. Periodicals & Serials Management

Located under **Periodicals**:
- **Subscriptions:** Track active magazine and journal subscriptions with frequency (`Daily`, `Weekly`, `Monthly`, `Quarterly`, `Annual`), vendor details, and subscription date ranges.
- **Automated Issue Schedules:** Pusthakam automatically calculates expected issue dates across the calendar year.
- **Issue Check-In:** When an issue arrives, one-click check-in assigns an accession number and creates a searchable bibliographic copy.
- **Claims for Missing Issues:** Identify overdue or missing issues and generate vendor claim notices.
- **Expenditure Reconciliation:** Track yearly serials budget allocation against actual subscription and renewal expenditure.

---

## 9. Acquisitions & Purchase Orders

Located under **Acquisitions**:
- **Vendors:** Maintain a directory of book vendors, terms, and contact information.
- **Budgets:** Set annual acquisition budgets by department or subject fund.
- **Purchase Orders:** Create draft purchase orders, add line items with estimated unit prices, and advance through `Draft` &rarr; `Ordered` &rarr; `Received`.
- **Transactional Receiving:** When physical shipments arrive, receive items directly into the catalogue and accession register, allocating barcodes and accession numbers in one atomic operation.

---

## 10. Reports & Exports

Pusthakam includes built-in reporting and vector document generation:
- **Dashboard:** Real-time metrics for total catalogue records, physical copies, active loans, overdue items, and recent circulation trends.
- **Standard Reports:**
  - Overdue loans with patron contact details.
  - Accession register with purchase date, vendor, price, and location.
  - Fine assessment and collection reconciliation.
  - Monthly catalogue growth and acquisition expenditure.
  - Lost and damaged stock audit.
- **Visual Presentation & "Simple Report Design" Mode:**
  - By default, reports display with rich typography, shaded headers, alternating zebra striping, and accented totals.
  - Preview, printing, PDF and XLSX use the default report design.
- **Export Formats:**
  - **Vector PDF 1.4:** Multi-page formatted tables with page numbering and headers (no third-party PDF tools needed).
  - **OpenXML XLSX:** Clean spreadsheet tables with formatted columns compatible with Microsoft Excel and LibreOffice Calc.
  - **CSV:** Raw comma-separated data for custom scripting.

### Custom reports

Open **Reports → Custom reports**. Choose a source such as **Copy inventory**, pick the columns to display, and optionally filter by text or sort by a column. Choose **Run custom report** to preview live library data. CSV and XLSX exports include every matching row.

Enter a name and choose **Save report** to reuse the definition. Find it under **Saved reports** when you next sign in. Each staff account can save up to 20 definitions per library. Saving stores the source, columns, filter, and sort. Run the report again to get current results.

Use **Add filter** to add up to four more conditions. Rows must match every condition with text entered. Choose **Group by** to see one count per value, such as the number of copies per collection or shelf. Saved definitions and exports include the chosen filters or grouped results respectively.

---

## 11. Data Migration (Koha, MARC, CSV, XLSX)

Import into a test library first. Use the sections below in order because loan and financial history refer to the existing member numbers and copy barcodes.

1. In **Catalogue → Import**, select the catalogue file. Supported formats include CSV, Excel (.xlsx), JSON, MARC and MARCXML. Choose the Koha format if the export includes holdings in MARC field 952. For CSV and Excel, review the column mapping. Check the preview and confirm the record and copy counts after importing.
2. In **Members → Import Koha patrons**, select the patron CSV. Preview it and map each source category code to an active member category before importing.
3. In **Circulation → Import loans**, preview the loan-history CSV and enter a source name. For open loans, confirm which fine policy applies by accepting the current library policies. Review and confirm the batch.
4. In **Circulation → Import renewal history**, enter the same source name before previewing the renewal CSV. Confirm after checking the valid and invalid counts.
5. In **Circulation → Import reservations and fines**, preview the history JSON file. Verify reservation, fine, payment and waiver counts and currency totals before confirming.

After each step, compare the saved counts against the source. Resolve rejected rows before moving to files that reference them. See the [loan and renewal formats](CIRCULATION_MIGRATION.md) and [reservation and fine format](FIVE_FEATURE_MIGRATION.md).

---

## 12. Backup, Restore & Disaster Recovery

Open **Database Backups** in the sidebar. A restore is queued and applied when the host app restarts.

```
+-----------------------------------------------------------------------------+
|                    SAFETY-FIRST RESTORE CYCLE                               |
|                                                                             |
|  [ Select Backup File ] ----------------------------------------->          |
|           |                                                      |          |
|  [ Acquire Exclusive Lock ]                                      |          |
|           |                                                      |          |
|  [ Checkpoint WAL & Terminate Active Tasks ]                     |          |
|           |                                                      |          |
|  [ Restart App and Create Pre-Restore Snapshot ]                |          |
|           |                                                      |          |
|  [ Overwrite Database with Backup ]                              |          |
|           |                                                      |          |
|    Verification Check                                            |          |
|    /              \                                              |          |
|  Success        Failure                                          |          |
|    |               |                                             |          |
| [ Reopen DB ]   [ Automatic Rollback to Pre-Restore Snapshot ]   |          |
+-----------------------------------------------------------------------------+
```

- **Daily Backups:** the first time Pusthakam opens each day (or when the date changes while it is running) it saves a checked backup named with the date, for example `pusthakam-20261127-daily.sqlite3`. The last 7 daily backups are kept; when the 8th is made, the oldest is deleted. Manual backups are never deleted automatically.
- **Daily Backup Folder:** Choose the folder in the **Backups** step of first-run setup. Choose a different drive or a USB drive if you can, so a disk failure does not take your backups with it. You can change the folder later on the **Database Backups** page. If the folder cannot be reached (for example the USB drive is unplugged), that day's backup is saved in Pusthakam's own data folder instead and the Database Backups page shows a warning. Without a chosen folder, daily backups go to `%APPDATA%\app.pusthakam.desktop\backups\` (Windows), or `~/.local/share/app.pusthakam.desktop/backups/` (Linux).
- **Start with Windows:** after installation Pusthakam starts when you sign in to Windows and waits in the system tray (the taskbar's hidden icons, under the ^ arrow), so the daily backup happens even on days nobody opens it. Click the icon to open Pusthakam. Closing the window keeps it running in the tray; right-click the icon and choose **Quit** to close it. Turn this off under **Library Settings** &rarr; **Start with Windows**.
- **Manual Backups:** Click **Create backup** to produce a timestamped SQLite snapshot. Use **Copy to folder** to save a copy to a USB flash drive or external backup drive.
- **Restore on next launch:** Select a saved backup, click **Restore…**, and choose **Queue restore**. Quit every running copy of Pusthakam, including from the Windows tray, then reopen it. Pusthakam snapshots the current database before applying the backup. If validation fails, it keeps or restores the previous database. From browser staff, ask the host operator to restart the app.

---

## 13. Local Network (LAN) Multi-Device Mode

When multiple staff members need to work simultaneously from different computers, or when you want to provide a public catalogue for visitors:

```
+-----------------------------------------------------------------------------+
|                      LOCAL NETWORK (LAN) TOPOLOGY                           |
|                                                                             |
|                      +------------------------+                             |
|                      |   Host Library PC      |                             |
|                      |  Pusthakam Desktop     |                             |
|                      |  Embedded Server :4318 |                             |
|                      +------------------------+                             |
|                                  |                                          |
|                       Local Wi-Fi or Ethernet                               |
|                     (No Internet Access Needed)                             |
|                                  |                                          |
|        +-------------------------+-------------------------+                |
|        |                                                   |                |
|  +-------------------+                               +-------------------+  |
|  |  Staff Terminal   |                               |  Public OPAC      |  |
|  |  (Tablet/Laptop)  |                               |  (Kiosk/Phone)    |  |
|  |  http://ip:4318   |                               |  http://ip:4318   |  |
|  |  /staff (Sign in) |                               |  /opac (Read-only)|  |
|  +-------------------+                               +-------------------+  |
+-----------------------------------------------------------------------------+
```

### Setting Up the Host PC
1. Select one computer with a reliable network connection as the **Library Host**.
2. Open **Library Settings → Browser access** and select **Enable Wi-Fi / LAN Hosting**.
3. Wait for the listener to start, then copy the **Staff** or **OPAC** address shown under **Browser addresses**.
4. Select **Enable Browser Staff Access** if staff should sign in from phones or tablets.

### Staff Sign-in From a Phone or Computer
- To connect a mobile or secondary computer:
  1. Connect the phone or other computer to the same network as the host and open the **Staff** address in its browser.
  2. Sign in with your staff username and password. Use **Show password** to check what you typed.
  3. In a Personal library, open **My books → Scan ISBN → Take or choose a barcode photo** on the phone. Check the detected ISBN and review the book before saving. Live camera scanning from a browser requires HTTPS.
- **Concurrent Conflict Protection:** If two staff terminals attempt to issue the same physical copy simultaneously, Pusthakam's transactional locking immediately rejects the second request with `409 Conflict: This copy is unavailable for issue`, preventing double lending.
- **Public OPAC:** When public sharing is enabled, visitors can use the **OPAC** address to search titles and check availability. Personal libraries start with the public catalogue disabled.

---

## 14. Code Signing & Application Upgrades

### Code Signing Architecture
These procedures describe release signing. The current Windows test installer is unsigned.
- **Windows:** When a signing certificate is available, sign the release installer with Authenticode using `signtool.exe`:
  ```powershell
  signtool sign /fd SHA256 /a /tr http://timestamp.digicert.com /td SHA256 Pusthakam-Setup.exe
  ```
- **Linux:** Distribute release tarballs and `.deb` files accompanied by SHA-256 checksums and GPG detached signatures.

### Upgrade Procedure
1. In **Database Backups**, create a backup and check that it appears in the backup folder.
2. Quit Pusthakam from the system tray, then run the installer for the new version.
3. Open Pusthakam and sign in to the existing library. The app applies any required database migrations at startup.
4. Check a known title and recent loan, and keep the pre-upgrade backup until you have verified your library.

---

## 15. Troubleshooting & Frequently Asked Questions

### Q: Does Pusthakam require an internet connection?
**A:** No. Pusthakam is 100% offline-first. All barcode rendering, PDF/XLSX generation, search indexing, and circulation rules run locally.

### Q: Can other computers reach the server in LAN mode?
**A:** Ensure that:
1. Both devices are connected to the same Wi-Fi router or Ethernet switch.
2. Windows Defender Firewall allows incoming connections on port 4318 (see `docs/LAN_OPERATION_RUNBOOK.md`).
3. Your Wi-Fi router does not have "AP Isolation" or "Client Isolation" turned on in its wireless settings.

### Q: How do I move my library data to a new computer?
**A:**
1. On the old PC, open **Database Backups** and click **Create backup**.
2. Click **Copy to folder** and choose a USB drive.
3. Install Pusthakam on the new PC and complete initial setup.
4. On the new PC, open **Database Backups** and copy the snapshot from USB to the path shown under **Pusthakam data folder**. Reopen the page if needed, choose **Restore…** and **Queue restore**, then quit and reopen Pusthakam.

### Q: What barcode scanner hardware is supported?
**A:** Any standard USB or Bluetooth barcode scanner operating in "Keyboard Wedge" (HID) mode. When scanned, it inputs the barcode characters followed by an Enter key.

---
_Pusthakam — A better way to manage libraries._


## November 2026 workflow updates

- **Circulation > Issue:** enter the member number or use Find member by name. Scan the copy barcode/accession number or choose **Find book by name**, type a title, choose the matching author/edition, then choose the physical copy. Copies on loan or otherwise unavailable cannot be selected. A reserved copy still requires the borrower to satisfy reservation rules. **Review loan** and **Issue copy** remain required; selecting a book does not issue it.
- **Reports:** PDF and XLSX exports open Windows **Save As**. Choose a folder and filename, confirm an overwrite if applicable, or cancel without saving. The report page displays the saved path. Other platforms retain their browser download fallback.
- **Barcode & Printing:** Book labels supports searching/selecting copies and previewing a label sheet. Choose **Barcode and call number** or **Spine label** in the preview. Use **Member cards** to find and preview a member card. Use **Loan due slips** to enter a copy barcode/accession number and reprint the current due slip for its open loan. Slip preview does not return or renew the book. Each tool requires its corresponding catalogue, member or circulation permission. Physical printer alignment must still be checked on the actual label stock.
- **LAN access:** enable hosting in Library Settings. The status reflects listener startup rather than only the saved setting; an occupied port or invalid binding is shown as an error. Copy the **/staff** address for staff access or **/opac** for public catalogue search. On another device, use the host’s network address, not 127.0.0.1, and connect to the same network. If the host can open its address but another device cannot, check Windows firewall access and Wi-Fi client isolation. Recheck with the updated installer; cross-device access is not established merely by an Active status.

### Circulation selection shortcuts

In **Reservations**, choose **Find book by name**, search a title and select the physical copy. Copies currently on loan can be selected for reservations; member and copy eligibility are checked when **Place reservation** is clicked.

**Renew** and **Return** show **Currently issued books**, including overdue loans, ordered by due date. Search by title, member name/number, barcode or accession, and use Previous/Next for all pages. Select **Review renewal** or **Review return** beside a copy, then confirm in the existing dialog. Selecting a loan alone does not change it. Barcode/scanner entry remains available. The list refreshes after successful issue, renewal or return and periodically while open.
