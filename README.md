<p align="center">
  <img src="branding/pusthakam-logo.png" alt="Pusthakam logo" width="96" />
</p>

<h1 align="center">Pusthakam</h1>

<p align="center">
  <strong>A Better Way to Manage Libraries.</strong><br />
  Free to use. Offline-first. Built for the people who run libraries.
</p>

<p align="center">
  <em>Windows · Linux (planned)</em>
</p>

---

**Pusthakam** is a free, offline-first desktop library management system for schools, colleges, and community libraries. It helps librarians catalogue books, manage members, issue and return items, track fines, and run day-to-day library work—all while keeping library records on the library's own computer.

**Pusthakam is free to download and use.** There is no one-time purchase, subscription, or payment required. Contributions to support development are entirely optional and do not unlock features or affect access to the software.

> **Your library. Your data. Free to use. No subscription. No cloud database.**

---

## Why Libraries Choose Pusthakam

- **Works offline** — Catalogue, issue, return, search, manage members, print reports, and make backups without an internet connection.
- **Your data stays with you** — Library records are stored locally on your computer, not uploaded to a cloud database.
- **Saves typing** — Import records from Excel, CSV, MARC21, MARCXML, or Koha exports. Use ISBN lookup when online.
- **Built for the library desk** — Works with standard USB barcode scanners, keyboard shortcuts, and ordinary printers.
- **Share across your local network** — Let readers search your Public Catalogue (OPAC) from their phones, and let staff use a browser on another device over the library's Wi-Fi.
- **No software fee** — No purchase price, subscription, or book/member limits. Optional contributions help support continued development.

---

## What Pusthakam Does

| Area | How it helps your library |
|---|---|
| **Catalogue & ISBN Lookup** | Add and manage titles, authors, subjects, publishers, ISBNs, and book covers; search by title, author, subject, or call number. |
| **Accession & Barcodes** | Track every physical copy with its accession number, barcode, shelf location, and condition. |
| **Circulation & Holds** | Issue, return, renew, and reserve books; manage loan rules, library holidays, overdue items, and fines. |
| **Members & ID Cards** | Register members, manage categories and membership details, upload photos, and print member cards. |
| **Acquisitions & Periodicals** | Manage purchase requests, vendors, orders, subscriptions, and magazine, journal, or newspaper issues. |
| **Inventory** | Scan books on the shelf to identify missing or misplaced copies. |
| **Reports & Printing** | Export circulation, stock, and other reports to PDF, Excel (XLSX), or CSV; print barcode labels, spine labels, cards, and due slips. |
| **Public Catalogue (OPAC)** | Let visitors search books, check availability and shelf locations, and request holds. |
| **Staff, Backups & Audit Log** | Set staff roles, create and restore database backups, and review recorded activity. |
| **Wi-Fi Staff Access** | Allow staff to use the system from other devices on the library's local network. |

See the [full feature list](https://pusthakam.melvinvarghese.in/features/) for details.

---

## Free to Use — Optional Contributions

Pusthakam is free to download and use. There are:

- No one-time purchase fees.
- No monthly or yearly subscriptions.
- No payment required to access features.
- No limits on the number of books or members.

Contributing is entirely optional. When Pusthakam helps your library, you may choose to support its development. Your contribution does not buy a licence or unlock additional features.

[Visit the support page](https://pusthakam.melvinvarghese.in/support/) to see contribution options.

---

## Privacy & Offline Operation

Pusthakam is built around local ownership of your library's records:

- **Local database** — Library records are stored in a SQLite database on the library computer.
- **No cloud database** — Your catalogue, member records, and circulation history are not uploaded to a Pusthakam cloud service.
- **No usage analytics** — Pusthakam does not collect usage or telemetry data.
- **Optional online helpers** — ISBN lookup and external Email/WhatsApp actions use an internet connection when you choose to use them. Online book-cover lookup sends the ISBN to Open Library; it does not send your library database.
- **Backups** — Create and restore database backups. Keep a separate copy on another drive for safety.

---

## Current Status

Pusthakam is currently in pre-release testing. Version 0.1 is being tested, and the first public release is planned as a signed installer for Windows 10 and 11 (64-bit). It is not yet available for public download.

The project is also being tested with real barcode scanners, printers, sample library workflows, and imports from existing systems. macOS and Linux builds are planned.

- [Check the current development status](https://pusthakam.melvinvarghese.in/status/)
- [Read the download and release information](https://pusthakam.melvinvarghese.in/download/)
- [Become a pilot library](https://pusthakam.melvinvarghese.in/about/)

---

## Support & Creator

Pusthakam is created and maintained by **[Melvin Varghese](https://pusthakam.melvinvarghese.in/about/)** and named after the Malayalam word for *book*.

For help, feedback, or questions, email **[pusthakam@melvinvarghese.in](mailto:pusthakam@melvinvarghese.in)** or [open an issue on GitHub](https://github.com/melvinvarghese/pusthakam/issues).

---

<details>
<summary><strong>For Developers: Project Architecture, Builds & Progress Monitor</strong></summary>

### Technology Stack
- **Desktop shell:** Tauri 2 (Rust backend + embedded webview)
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Database:** Local SQLite with FTS5 full-text search
- **Brand assets:** Approved raster master in [branding/pusthakam-logo.png](branding/pusthakam-logo.png) (see [branding/README.md](branding/README.md))

### Standalone Windows Builds
- Build standalone app & NSIS installer: `npm.cmd run build:windows`
- Build and install a Debian test package on Ubuntu using the [Ubuntu installation guide](docs/UBUNTU_INSTALL.md).
- Build standalone debug executable: `npm.cmd run build:standalone-debug`
- *(A plain `cargo build` produces a dev binary expecting Vite on `127.0.0.1:1420`; use Tauri CLI commands above for standalone testing.)*

### Browser Access & Hosting
- The embedded HTTP server serves the public catalogue at `/opac` (plus patron endpoints under `/api/opac/patron/*`) and the staff portal at `/staff`.
- Enable hosting in **Settings → Wi-Fi / LAN**, or run the standalone `pusthakam-server` binary for an always-on host. See [docs/WEB_HOSTING.md](docs/WEB_HOSTING.md) and [docs/STAFF_BROWSER_PARITY.md](docs/STAFF_BROWSER_PARITY.md).

### Local Progress Monitor
- Start the local progress dashboard: `npm run progress:monitor` (opens at `http://127.0.0.1:4317/`)
- Validate progress data: `npm run progress:validate` (use `npm.cmd` in Windows PowerShell if scripts are restricted)

### Key Documentation
- [Development progress](PROGRESS.md)
- [Pending work checklist](docs/PENDING_WORK.md)
- [Product specification](docs/PRODUCT_SPECIFICATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Known issues](docs/KNOWN_ISSUES.md)

</details>
