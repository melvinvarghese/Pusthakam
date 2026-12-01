# Report presentation work plan

Owner requirement recorded 20 November 2026. Linked to REQ-RPT and Phase 5 report-format work (RPT-FORMATS). **Planned only: no report renderer or checkbox has been changed by this documentation update.** Existing export implementation does not imply this design requirement is complete.

## Default: polished reports

Reports produced by Pusthakam should be aesthetically beautiful, professionally composed and suitable to present or share. A plain table dumped onto a page is not the intended default.

Design a consistent report family that fits Pusthakam's visual identity. Use deliberate typography, spacing, hierarchy, alignment, restrained color and readable tables. Include the configured library identity, report title, reporting period/filters and appropriate generation information. Use clear summary figures and meaningful charts where they help the particular report; avoid decorative charts or clutter. Give long tables repeated headings, appropriate page breaks, page numbers and readable totals. Check long titles, empty results and large/multipage reports.

Apply this to the report preview and designed output formats: PDF, printing and styled XLSX exports. XLSX should remain useful for analysis, including readable column widths, correct number/date/currency formats and sensible header treatment. CSV is a data format and retains the same plain data; it has no visual design mode.

## Optional: simple report design

Provide a clearly labeled **Use simple report design** checkbox in the report preview/export flow.

- Unchecked by default: the polished design is shown and used for output.
- Checked: show a conventional, restrained library-management report layout, with straightforward headings and tables, minimal decoration and economical printing.
- The selection must apply consistently to preview and the applicable PDF/print/XLSX outputs.
- Both designs contain the same selected records, filters, counts, calculations, currencies and totals. Choosing simple design changes presentation only.
- Retain readable typography, useful headings, pagination and clear errors in the simple mode; it must remain accessible and usable.

## Implementation approach

Before designing, review the existing report screens, export generators, current design tokens and representative outputs. Consult the relevant installed design, PDF, spreadsheet, document and visualization skills for the formats being changed. Use their layout, rendering and visual-quality workflows as appropriate; do not treat skill availability as a reason to add unnecessary graphics. These are development resources, not application runtime dependencies. Bundle required fonts/assets locally and preserve offline report generation.

Create representative polished and simple templates, then apply the same standards across report types. Keep one underlying report dataset/calculation path for both designs. The current development checkpoint remains BAK-RESTORE; this request is added to the report work plan, without reordering unrelated phases or claiming implementation credit.

## Acceptance checklist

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

Rebuild the Windows installer. Check both report designs with a Malayalam library name or book title and English report labels. Confirm Save as PDF, native export saving, and physical printing on Windows. Edge verified Malayalam rendering in both designs. Exact text extraction remains limited. See the [session handoff](SESSION_HANDOFF.md).
