# Pusthakam logo

Approved by the owner on 23 November 2026: the latest teal book-shaped P, used throughout Pusthakam.

`pusthakam-logo.png` is the exact approved transparent artwork, preserved as the raster master. SHA-256: `346294bd76501e598273de1ff60114b43133632eaa5c891befe89d46278e34ba`. No redraw, recoloring or vector substitute has been applied.

Run `./tools/generate-brand-icons.ps1` from PowerShell after installing project dependencies to regenerate desktop PNG/ICO/ICNS/Windows tile assets, the app mark, and website mark/favicons. Tauri uses contain sizing to pad this non-square master transparently, preserving its proportions and the complete silhouette. Only desktop outputs are copied into the repository.

The shared React BrandMark supplies the app navigation, sign-in/setup and startup splash. The tray uses the configured default window icon. LAN staff/OPAC pages embed the same app logo and favicon as bundled PNG data URIs, including disabled browser access; no external image service or new public file route is used. The local progress monitor reuses the app logo and favicon through explicit local routes. All seven website pages use the same mark and favicons through relative paths, including nested blog pages. Icon changes appear in newly built desktop executables/installers; an already running or previously packaged app will retain its embedded icon. Website changes remain local until published.

The approved master is a raster asset; it is not a vector file or a guarantee of exact uniform color. Preserve it as the reference for any future vector production work.

## Verification checkpoint

23 November 2026: 24 app tests, 4 monitor checks and 7 Rust LAN tests passed; formatting, lint, TypeScript, frontend and Windows native builds passed. Website links and image formats/transparency checked; actual splash reviewed on dark/light samples. Final executable SHA-256: `718d535642f07c01636f80c2a0da0ccb9ba193f8b413980432a9309d77b85991` (26575872 bytes). No installer or website publication in this checkpoint.

Latest splash presentation build: all 213 frontend tests and frontend/native builds passed. Current Windows executable SHA-256: `9348c89dba47fd9df62acc4273b18b055ff0cf6af08323e6a512f947e6b467e8` (26575872 bytes). The approved master is unchanged; only splash sizing/layout/motion changed.


Windows NSIS branding (30 November 2026): installerIcon and uninstallerIcon explicitly use `src-tauri/icons/icon.ico`, derived from the approved master. This controls the setup/uninstall executable icons independently of the app bundle icon. Rebuild the package to apply it.


### Branded Windows build completion (recorded 2026-11-30T23:34:45.680Z)

Reconnected and saved previously interrupted final build record. The 30 November Windows installer build passed TypeScript/Vite, optimized Rust (5m04s) and NSIS packaging. Installer and uninstaller explicitly use the approved teal P icon. Rechecked actual installer PE resources: all six approved ICO frames match exactly; generated NSIS script confirms both icon paths. Installer is 8473467 bytes (8.08 MiB), SHA256 b7f2cdfc150506fb4e02b995785416d6dc440d92b1e05c731b842669ac8025f4. It includes the shared Language-only label, English/Malayalam options, reviewed translations and migration startup repair. Earlier source-only label and build-pending notes are superseded. Owner confirmed startup of the earlier repaired package; interactive acceptance of this latest branded installer remains pending. No installation, library data, commit or push changes.

Installer: `D:/Pusthakam/src-tauri/target/release/bundle/nsis/Pusthakam_0.1.0_x64-setup.exe`

Owner acceptance recorded 2026-11-30T23:38:50.329Z: tried the latest branded installer and reported it is good. Sign-in/data and wider installer acceptance remain separate.

## Featured images for sharing

- **pusthakam-featured-library-desk.png** is a wide social card with the Pusthakam name, the established tagline and a Kerala library circulation desk.
- **pusthakam-featured-library-shelf.png** is a square social card with the Pusthakam name, the website headline and library books with colour-coded spine labels.

Both illustrations were generated with built-in ImageGen using the approved teal book-shaped mark as a reference. Use the standalone logo file for exact brand-mark reproduction.

Additional ImageGen sharing cards use the same approved mark reference.

- **pusthakam-featured-circulation.png** is a wide photo of a librarian scanning a book, captioned “Scan. Issue. Return.”
- **pusthakam-featured-catalogue.png** is a square overhead still life of three books and a catalogue card, captioned “A place for every book.”
- **pusthakam-featured-local-library.png** is a square view of a desktop at a library desk, captioned “Your library. On your computer.”

- **pusthakam-featured-reports.png** is a wide illustration of a printed report, captioned “See your library at a glance.”
- **pusthakam-featured-members.png** is a square library card handoff, captioned “Every reader belongs.”
- **pusthakam-featured-public-catalogue.png** is a portrait of a reader holding a phone in the stacks, captioned “Browse the library from your phone.”

### Illustrated print series

- **pusthakam-featured-print-bookplate.png** is a square linocut bookplate with an open book that doubles as library doors.
- **pusthakam-featured-print-card-index.png** is a portrait cobalt-and-orange risograph-style card index, captioned “Find the right book.”
- **pusthakam-featured-print-books-in-motion.png** is a wide screenprint-style graphic of books in motion, captioned “Keep books moving.”

The three ImageGen prompts used warm ivory paper, limited print inks, and the approved teal mark as a reference.

### Cut paper, blueprint and typography

- **pusthakam-featured-paper-library.png** is a square cut-paper library shaped like an open book, captioned “Room for every reader.”
- **pusthakam-featured-library-plan.png** is a portrait blueprint-style Kerala library, captioned “Built for libraries.”
- **pusthakam-featured-shelf-to-search.png** is a wide lilac-and-orange typographic poster, captioned “From shelf to search.”

The three ImageGen prompts used the approved teal book mark as a reference.

### Library slips, stamps and spines

- **pusthakam-featured-due-slip.png** is a wide due-date slip resting on violet book cloth, captioned “Good books come back.”
- **pusthakam-featured-lending-stamp.png** is a square vermilion lending-stamp poster, captioned “Borrow. Read. Return.”
- **pusthakam-featured-spine-wall.png** is a portrait geometric poster inspired by library book spines, captioned “Order on every shelf.”

The standalone PNGs were made with ImageGen using the approved teal book mark as a reference.

### Three library viewpoints

- **pusthakam-featured-readers-view.png** is a square gouache-style illustration from a reader’s perspective, captioned “The next chapter is yours.”
- **pusthakam-featured-library-dusk.png** is a wide street-level view of a Kerala library at dusk, captioned “For the libraries we love.”
- **pusthakam-featured-library-cutaway.png** is a portrait clay-style miniature cutaway showing library life, captioned “One library. Many stories.”

The images were generated with ImageGen using the approved teal book mark as a reference.

### Surreal library posters

- **pusthakam-featured-keyhole-library.png** is a square brass keyhole framing a hidden library, captioned “Open to possibility.”
- **pusthakam-featured-story-river.png** is a wide handmade-paper illustration of a book becoming a river, captioned “Let stories travel.”
- **pusthakam-featured-orbiting-books.png** is a portrait retro sci-fi bookshelf in orbit, captioned “A world within reach.”

The three standalone PNGs were generated with ImageGen using the approved teal book mark as a reference.

- **pusthakam-featured-book-island.png** is a wide floating book island topped by a library and a banyan, captioned “A place for stories to land.”
- **pusthakam-featured-library-hourglass.png** is a square hourglass with books falling into a reading room, captioned “Make time for stories.”
- **pusthakam-featured-book-staircase.png** is a portrait staircase of books climbing toward the sky, captioned “Take the next step into a story.”

### Minimal surreal studies

- **pusthakam-featured-book-shadow.png** is a square study of a single book casting a library-shaped shadow.
- **pusthakam-featured-book-iris.png** is a portrait composition in which book pages form an optical iris.
- **pusthakam-featured-folded-aisle.png** is a wide fold of cobalt paper that reveals library shelves underneath.

The ImageGen prompts use one visual idea per card and retain the Pusthakam name and mark.
