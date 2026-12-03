# GitHub Pages website plan

Owner request, 20 November 2026. **Deferred: document the work now; build and publish later.** No website or deployment workflow has been implemented. This public website is separate from the library application's OPAC and desktop interface.

## Four source-backed books and reading posts added

2026-12-03T14:56:45.168Z

Added four original posts in a Books and reading group: Shetland adult print fiction loans in 2025, the 2025 U.S. print BookScan chart, the 2024 UK LibScan print author chart, and five novels adapted for the screen more than once. Each post identifies its scope and links the source. Used the owner decision to keep the website focused on the app and library reading topics without republishing story texts. The local blog now has 152 articles with matching index, RSS, sitemap and structured data. All four new pages passed canonical and related-link checks and rendered at 390px and 1366px in Edge with JavaScript disabled. Publication remains pending.

## One hundred concise library guides added

2026-12-03T14:36:50.900Z

Added 100 original short-form guides, bringing the local blog to 148 articles. Grouped the index around reader services, collection work, circulation, systems, programmes, and earlier guides. Each added guide gives a direct answer, two grounded sections and a related link. Verified 148 unique titles and descriptions, complete index/RSS/sitemap/schema parity, canonical URLs and local links, and no verbatim reuse among the 200 new body paragraphs. The new articles run 89 to 112 words including headings and the opening answer. Edge rendered the grouped index and 15 representative new guides at 390px and 1366px with JavaScript disabled. The changes remain local. Live indexing, rankings, AI citations and host-level crawler configuration remain unverified.

## Twenty answer-first library guides added

2026-12-03T14:21:47.113Z

Added 20 original static blog articles, bringing the local total to 48. The new guides use question-led titles, direct opening answers, practical scenarios, related links, and official references where applicable. The blog index, RSS, sitemap, and BlogPosting metadata list all 48. Checked unique titles, descriptions, canonical URLs, author/date schema and local links across all article pages. Edge loaded each new article at 390px and 1366px with JavaScript disabled and no horizontal overflow. The local site remains unpublished, and live indexing and host-root crawler configuration remain unverified.

## Five reader questions answered on the blog

2026-12-03T14:16:37.859Z

Added five original library guides prompted by indexed Quora questions: fiction shelving, collection selection, college visitor access, missing-book requests, and moving beyond a spreadsheet. Linked official library sources where they support factual claims. The local blog now has 28 articles with matching index, RSS, sitemap and structured data. The five new pages passed canonical and internal link checks and loaded in Edge at 390px and 1366px with JavaScript disabled. Publication remains pending.

## Blog update (3 December 2026)

Added ten static articles covering backup and restore drills, migration, stock checks, offline desk operation, membership records, holds, donations, weeding, monthly reports and periodicals. The local blog now has 23 articles. Updated the blog index, structured data, RSS feed and sitemap. Local checks matched all 23 URLs across those surfaces and verified the new pages’ canonical URLs and local links. Edge loaded all ten article URLs at 390px and 1366px with JavaScript disabled and without horizontal overflow. Publishing remains a separate step.

## Purpose and audience

Create an attractive, credible public site for librarians evaluating Pusthakam. Explain practical library workflows, benefits, development/release status and how to try an appropriate build. Make it convincing through clear examples and useful information, without invented testimonials, adoption figures or unverified feature/platform claims. Reflect the existing Pusthakam identity. Relevant installed design and writing skills are available; no additional skill is currently needed to plan the work.

## Required pages and content

- Homepage: clear explanation of Pusthakam, librarian-focused benefits, workflow/feature overview, relevant product visuals, honest release status and a clear route to trying the app.
- Blog tab: populated with original, useful articles for librarians. Each post must have its own static, crawlable URL, for example /Pusthakam/blog/library-software-evaluation/. Include article title, excerpt, author/project identity, real publication/update dates, headings and relevant internal links. Do not create a hash-only blog or pad the sitemap with thin keyword pages.
- FAQ tab: populated with practical answers about availability, price, platforms, offline operation, library data ownership, circulation, importing records, backups, local-network access and support, reflecting actual verified functionality at publication time.
- Getting started/try page: explain who can test the current version, where to obtain available releases or source instructions, requirements, and remaining release limitations. Do not invent an installer or download link.
- Useful footer links: project repository, releases, documentation and issue reporting; accurately describe website privacy behavior if a privacy page is included.

Suggested initial editorial topics: evaluating library management software; offline library workflows; accession numbers versus ISBNs and barcodes; planning migration from an existing system; school-library circulation policies; and a practical backup/restore drill. Confirm technical facts from the current application before writing or publishing.

## Search, AI search and generative discovery

Build static/pre-rendered HTML with ordinary crawlable links and readable main content without requiring JavaScript. Generate sitemap.xml containing every canonical public page and individual article URL, with truthful modification dates. Provide robots.txt with crawl access and the correct sitemap location. Add unique page titles/descriptions, canonical URLs, social-preview metadata, useful image descriptions and appropriate structured data matching visible content (website/project, articles and breadcrumbs as applicable).

Use useful question-led answers and explanatory articles to help people searching for library software. Avoid keyword stuffing, unsupported ranking claims, fabricated reviews and special AI-discovery promises. Google states that ordinary search fundamentals also apply to AI features; no special AI markup guarantees inclusion. FAQ content helps readers; do not promise FAQ rich results. Consider AI-search crawler access according to the owner's eventual policy, without silently deciding a training-crawler policy.

GitHub project Pages normally lives under a repository path. robots.txt rules are read at the host root, so /Pusthakam/robots.txt alone does not control host crawling. When publishing, decide between a custom domain/root-level hosting or placing the appropriate robots file on the account-root Pages site. Keep canonical URLs, asset paths and sitemap locations configurable for the final host. Default proposed project URL: https://melvinvarghese.github.io/Pusthakam/ (not claimed to be configured or live).

After publication, verify the domain/site in the relevant webmaster tools, submit the sitemap and inspect representative pages. Indexing, ranking, appearance in AI answers and citations are not guaranteed. No live website/publication/search-console changes are authorized or performed in this planning step.

## Future implementation and acceptance

1. Re-audit application/release status and existing brand assets. Read relevant installed design, writing and website-development guidance before implementation.
2. Design and review desktop/mobile layouts. Keep keyboard navigation, visible focus, readable contrast, fast pages and appropriately licensed local assets/fonts.
3. Implement the static page generator/site separately from the desktop build. Ensure every article is a real URL with its own useful content and metadata; populate both Blog and FAQ before considering the website complete.
4. Check links, canonical/base paths, sitemap coverage, robots deployment location, structured-data validity and 404 handling. Test direct loading of nested article URLs and navigation without JavaScript.
5. Visually inspect desktop/mobile pages and representative articles. Check content claims against the release being advertised. Prepare a GitHub Pages build/deployment workflow when implementation starts.
6. Publish only as a separate owner-directed step after the site is reviewable; then validate the live URLs and indexing setup. Do not claim local files are already online.

No product roadmap weight or completion credit is added for this website plan. Preserve the existing desktop recovery milestone and report-design request. Resume broader website implementation only when the owner asks.

Later narrow exception (20 November 2026): the owner authorized only a responsive overflow fix for long inline code on the FAQ page. The broader website plan remains deferred, with no desktop/v1 product credit.

## Online demo — owner request, 28 November 2026

The live site (redesigned and published 27 November 2026) will get a **Try the demo** route at `/Pusthakam/demo/`: a landing page with the demo staff sign-in and the demo OPAC member sign-in, a button on Home and Get Pusthakam, and a line on Status. The demo app and OPAC pages are `noindex`; the landing page goes in `sitemap.xml`. `pages.yml` will build the demo with Node and publish it next to `website/`. Copy must say it is sample data running in the browser, and must not say "free". Full plan: [WEB_DEMO_PLAN.md](WEB_DEMO_PLAN.md). Not started.

## Initial visual direction, for later review

The preliminary concept is a librarian's desk and classification-spine composition using Pusthakam's shelf-ink blue, white surfaces, classification colors and existing brand assets. Use clear navigation, readable long-form articles and practical product examples rather than a generic repeated-card landing page. This is a starting proposal, not an approved final design.

## References checked during planning

- GitHub Pages custom workflow guidance: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Google Search AI-feature guidance: https://developers.google.com/search/docs/appearance/ai-features
- Google robots.txt guidance: https://developers.google.com/search/docs/crawling-indexing/robots/intro
- OpenAI crawler documentation: https://developers.openai.com/api/docs/bots

Recheck official deployment/indexing guidance when implementation begins. These references inform technical planning, not promises of discoverability.

## Optional creator support

Add a compact link-in-bio style page at `website/support/index.html` on the same GitHub Pages site. Link to it from the website’s **Support the creator** button and the desktop app’s About area. Provide one button per confirmed public Ko-fi, Gumroad, PayPal, Patreon, or UPI option. Display an owner-approved UPI ID or QR where applicable. Keep downloads freely accessible. Use the wording in [Website copy](WEBSITE_COPY.md).

2 December 2026: the local page and website entry points are in place. The owner chose to keep this local. Payment methods and the desktop About link remain pending.
