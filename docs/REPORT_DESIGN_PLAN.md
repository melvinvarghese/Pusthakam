# Report presentation work plan

Owner requirement recorded 20 November 2026. Linked to REQ-RPT and Phase 5 report-format work (RPT-FORMATS). The November plan and acceptance notes below are historical. The December update removed the design choice from the Reports screen.

## Default: polished reports

Reports produced by Pusthakam should be aesthetically beautiful, professionally composed and suitable to present or share. A plain table dumped onto a page is not the intended default.

Design a consistent report family that fits Pusthakam's visual identity. Use deliberate typography, spacing, hierarchy, alignment, restrained color and readable tables. Include the configured library identity, report title, reporting period/filters and appropriate generation information. Use clear summary figures and meaningful charts where they help the particular report; avoid decorative charts or clutter. Give long tables repeated headings, appropriate page breaks, page numbers and readable totals. Check long titles, empty results and large/multipage reports.

Apply this to the report preview and designed output formats: PDF, printing and styled XLSX exports. XLSX should remain useful for analysis, including readable column widths, correct number/date/currency formats and sensible header treatment. CSV is a data format and retains the same plain data; it has no visual design mode.

## Original optional design plan

The original plan included a **Use simple report design** checkbox. The owner removed this choice on 8 December 2026. Reports now use the existing default design for preview, print, PDF and XLSX. The export command still accepts the legacy design option.

- Unchecked by default: the polished design is shown and used for output.
- Checked: show a conventional, restrained library-management report layout, with straightforward headings and tables, minimal decoration and economical printing.
- The selection must apply consistently to preview and the applicable PDF/print/XLSX outputs.
- Both designs contain the same selected records, filters, counts, calculations, currencies and totals. Choosing simple design changes presentation only.
- Retain readable typography, useful headings, pagination and clear errors in the simple mode; it must remain accessible and usable.

## Original implementation approach

Before designing, review the existing report screens, export generators, current design tokens and representative outputs. Consult the relevant installed design, PDF, spreadsheet, document and visualization skills for the formats being changed. Use their layout, rendering and visual-quality workflows as appropriate; do not treat skill availability as a reason to add unnecessary graphics. These are development resources, not application runtime dependencies. Bundle required fonts/assets locally and preserve offline report generation.

Create representative polished and simple templates, then apply the same standards across report types. Keep one underlying report dataset/calculation path for both designs. The current development checkpoint remains BAK-RESTORE; this request is added to the report work plan, without reordering unrelated phases or claiming implementation credit.

## Original acceptance checklist

1. Polished mode is the default for a newly opened report, and the simple-design checkbox is visible and keyboard accessible.
2. Toggling the checkbox updates preview and relevant exported/printed presentation consistently.
3. Both modes reconcile exactly on data, row counts, totals, date filters and currency separation.
4. Open PDF and XLSX artifacts in actual readers; visually inspect representative operational, financial, short, empty and multipage reports in both modes. Check typography, spacing, chart usefulness, column widths, repeated headers and page breaks. Automated assertions alone do not establish visual quality.
5. Print checks cover clipping, grayscale legibility and readable page structure. All report types retain their existing permission and export safeguards.

Pending implementation and visual/native acceptance. No new roadmap weight or completion percentage is assigned for recording this plan.

## Implementation checkpoint

Added member payment receipt access and an all-pages fine account statement preview and print path. Reports now include preview identity and generation details, styled typed XLSX in both modes, and shared export metadata. Existing PDF layout and OPAC HTTP coverage are under review. Focused frontend and Rust checks started. Next: finish PDF pagination and exercise the member and report workflows.

## Member statements and designed report outputs implemented

Member Fines reuses the Circulation payment receipt and opens a printable all-pages assessed-fines statement with currency-separated balances and a consistency check between pages. Reports include library identity, filters and generation date in preview and exports. Both modes style XLSX with typed dates/numbers and repeatable headings. PDF wraps long labels and titles and paginates repeating headings. CSV behavior is preserved. Embedded OPAC HTTP coverage now includes session, hold/cancel and logout as well as request/password flows. Initial frontend suite passed 66 of 67 and needed a command-specific report mock after the new library lookup. Initial Rust compile failed because chrono was unavailable. Corrected both. ESLint passed. Native/frontend reruns and visual export sample checks are in progress.

## Member Batch 3 and report checks passed, PDF render correction under review

The 68 focused frontend tests, Vite build and ESLint passed. All 174 native tests passed before the final PDF change, including OPAC HTTP and report sample generation. Both XLSX samples reopened with identical 45-row datasets, native dates and amounts, separate currency subtotals, and distinct styles. Poppler visual review exposed nearly invisible polished PDF row text and over-eager line breaks. Fixed the text fill colour and wrapping and started a targeted export rerun with fresh renders. Physical print and new Windows packaging remain open.

## Member Profile Batch 3 and report designs implemented

2026-12-01T13:26:57.185Z

From Members > profile > Fines, staff can print individual payment receipts from settlement history or preview and print the full fine account statement with balances by currency. OPAC loopback HTTP coverage includes session, login, hold, cancellation, logout, book requests and password changes. Reports use the polished design by default and offer simple preview, print, PDF and XLSX with the same report data. CSV behavior is unchanged. All 68 focused frontend tests, production build and lint passed. All 174 native tests passed before the final PDF contrast/wrapping adjustment. Four final export tests passed after it. Both final two-page PDF samples were rendered and inspected. Both workbooks reopened with 45 matching rows and reconciled currencies. Physical print, native Save As and Windows installer rebuild remain open. Native PDF still uses WinAnsi and has limited non-Latin script support. Next: run those native acceptance checks on a rebuilt package if needed.

## Malayalam report PDF print path in progress

RPT-FORMATS follow-up. Export PDF detects report text outside the direct PDF encoding, including Malayalam titles and library names, then opens the existing browser print layout in the selected design. Print uses the bundled font stack in both designs. Direct PDF Save As remains available for supported text. Added two UI regression cases. Next: verify browser PDF generation and inspect font embedding and rendered Malayalam.

## Malayalam report PDF rendering verified in Edge

2026-12-01T16:12:54.326Z

Reports with text outside the direct PDF encoding, including Malayalam titles and library names, open the browser print dialog through Export PDF. The selected report design and current report snapshot are preserved, with the bundled Malayalam font in both print font stacks. The 16 focused report tests, production build and ESLint passed. An isolated Edge run used the production Reports UI with synthetic staff responses to generate polished and simple PDFs. Both pages were rendered and visually inspected. pypdf confirmed self-contained Noto Sans Malayalam Type 3 glyphs in both PDFs. Exact copy/extraction failed for the shaped Malayalam in the sample. A Windows installer rebuild and native WebView2 print dialog check remain open. Next: test Export PDF and Save as PDF from the rebuilt application with a Malayalam library name and title.

## Owner approved English report wording

2026-12-01T16:17:52.176Z

Report documents use English for built-in titles, headings, column labels, and summaries in preview, print, PDF, XLSX, and CSV, regardless of the interface language. Library names, book titles, member names, and other source text retain their entered language. The on-screen Reports controls remain eligible for normal app localization. Keep generated report wording out of the Malayalam review queue. This is a documentation decision. Next: rebuild the Windows installer and verify a PDF report containing Malayalam source text in the desktop print dialog.

### Remaining desktop report acceptance

Rebuild the Windows installer. Check the default report design with a Malayalam library name or book title and English report labels. Confirm Save as PDF, native export saving, and physical printing on Windows. Edge verified Malayalam rendering in both designs. Exact text extraction remains limited. See the [session handoff](SESSION_HANDOFF.md).

## Windows installer rebuild in progress

2026-12-02T01:24:25.219Z

Resumed the recorded Windows package checkpoint for Member Profile Batch 3, report designs, and Malayalam source text in report PDFs. Started npm.cmd run build:windows from commit 71d71ba. The weighted v1 milestone remains macOS and Linux package smoke testing. Next: verify the NSIS artifact and run isolated report and member checks. Native print dialog and physical printer acceptance remain open.

## Windows rebuild passed frontend checks

2026-12-02T01:29:45.735Z

The production frontend build and all 20 focused Reports and Member Fines tests passed. Production assets contain the Malayalam font, print-to-PDF workflow, and member statement. The optimized Windows package and two targeted desktop IPC checks are running. Next: verify the rebuilt NSIS file and capture its checksum and icon resource match. The native print dialog and physical printing remain open.

## Windows installer rebuilt for member statements and reports

2026-12-02T01:33:58.488Z

The Windows NSIS rebuild succeeded from commit 71d71ba. The installer includes Member Profile Batch 3, polished and simple report designs, and browser-shaped Malayalam source text in report PDFs with English report headings. Installer at src-tauri/target/release/bundle/nsis/Pusthakam_0.1.0_x64-setup.exe, 8550644 bytes, SHA-256 154070112cdd6a70295d6ffa650a7f9f2271917f1316e368638255d8fa974347. All 6 approved icon frames match. The production build, 20 focused frontend tests, and both targeted desktop IPC checks passed. The native print dialog, installed-library walkthrough, and physical printer acceptance remain pending. Next: install on Windows, open the existing library, save a report with a Malayalam title using Export PDF and Save as PDF, and print a fine receipt and the full account statement. The weighted v1 milestone remains macOS and Linux package smoke testing.

## Original report and release-plan gaps corrected in source

2026-12-02T03:17:09.178Z

Added dedicated Department, Catalogue, Available Copies, Issued Loans and Stock Verification reports using the existing English report and export workflows. Added the Phase 1 Playwright smoke tests and CI job, and made missing release packages fail CI. The tracker now leaves broader report-format, physical printer/scanner, hosted CI and large Koha benchmark acceptance open. Scores are recalculated from existing weights. Report and browser tests are running. Next: finish local verification and run the hosted matrix on an authorized CI change.

## Original report coverage verified on desktop and staff HTTP

2026-12-02T03:35:56.499Z

Members by Department, Catalogue, Available Copies, Issued Loans and Stock Verification now appear in Reports with English headings and the shared export controls. Seventeen focused frontend report tests passed. The native data and permission regression passed through desktop IPC and staff HTTP. Workflow YAML checks passed. Both Edge smoke tests passed with exit code 0 on bundled Node 24 using the existing Vite server. An earlier Node 26 run passed both assertions but stalled before its final summary. The production frontend build passed. Physical print and scanner acceptance, full report-format acceptance, the large Koha benchmark, and hosted CI acceptance remain open. The next release milestone is the hosted package matrix, including macOS and Linux smoke tests. The previous Windows installer predates these changes.

## Print barcode parity fix

Exported 30 workbooks, 30 native PDFs and 30 browser print PDFs across all 15 reports and both designs. Workbooks reconciled to their export payloads. PDF inspection found that Overdue Loans print was missing member and item barcodes, and Accession List print was missing the item barcode. Added those preview and print columns and a focused regression. The earlier rebuilt installer predates this fix. A fresh installer and output rerun are in progress. Hosted CI remains pending under the owner's local-only decision.

## Full digital report acceptance and Windows rebuild

Verified the 15 report types in both designs through the production staff UI with synthetic report rows and the real export commands. Reopened 30 XLSX files and reconciled headers, counts, typed values and totals. Opened 30 native PDF exports and 30 browser print PDFs and rasterized and reviewed 110 first and last pages. Both report designs now include the Overdue Loans and Accession List barcode columns in print. Narrow browser-print columns can wrap codes across lines while preserving the values. All 17 focused frontend tests, lint, and frontend production build passed. The replacement NSIS installer includes this fix, is 8,534,088 bytes, and has SHA-256 a8fc19b64a14c63007f4bcebb6dbee81242005df2f20634d08326e82563d98b6. Native Windows Save As, installed-library acceptance, and physical printer and scanner checks remain open. Hosted CI stays pending under the owner's local-only decision. Next release milestone remains the target-platform package smoke tests.

## Final installer for local acceptance

The rebuilt NSIS installer includes all five original-plan reports, the print barcode fix, and the faster catalogue query. It is 8,537,578 bytes, SHA-256 5fe83f5b5823c8478ea3819eed1e091bd8ff612a7f3f146a99abe50ead124045, built 2026-12-02T04:35:19.7655306Z. All 42 desktop IPC and 19 catalogue tests passed. The 10,000-title and 20,000-copy Koha benchmark reconciled, with an 84.17 ms title lookup after the search fix. All 15 report types passed browser print and PDF/XLSX review in both designs. The owner chose to keep changes local. Hosted CI and target macOS/Linux package smokes remain open. The next locally available acceptance step is to run the new installer on a test Windows PC and check native Save As, followed by real printer and USB scanner testing.
