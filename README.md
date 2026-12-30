# ☾ the solafliy times

*a collection of things that remind me why i love you, and a little something to make life more manageable.*

## Why I Built This

I wanted to make a place for the things Cameron enjoys learning about, the interests we share, and the little tools that make everyday life easier. The idea was to make it just as useful to spend a few minutes catching up as it is to sit down and practice something new.

## Architecture and Features

- Solafliy Times: chess, speedcubing, DSP, electrical engineering, quantitative finance, competition climbing, early-career engineering jobs, restaurant recommendations, and The Human Element.
- Appearance: painted backgrounds, companion, fireflies, rain, cars, and optional game animation.
- Arcade: original caterpillar game with directional pulse, shield and boss mechanics; optional music, score submission via Google sign-in, and an account-backed leaderboard.
- Signed-in collections: saved reading, jobs, competitions, learning progress, drawings, reflections, and other private desk records.
- TRON Telemetry is a separate Rainmeter desktop widget project linked from the newspaper.

Both newspapers offer Current Events with at most three distinct reports, a US policy slot when available, and calm Why it matters context. Flight Tracker supports selected trips and flights, route visualization, official status information, international travel checklists, and a copyable flight summary. The whiteboard has adjustable drawing tools, private dated sketches, and a separate gallery for drawings explicitly posted to signed-in readers. Author notes are editable only by the artist. A collapsible shared grocery panel links to Google Keep and shows a dated, read-only snapshot.

| Component | Implementation |
| --- | --- |
| Interface | React, Vite, CSS, Lucide icons |
| Public content | Python collection, RSS, public APIs, JSON |
| Automation | GitHub Actions, twice daily at 01:00 and 13:00 UTC |
| Hosting | GitHub Pages over HTTPS |
| Identity | Supabase Auth and Google OAuth |
| Session | Tab-scoped session storage, automatic Supabase renewal |
| Account data | PostgreSQL, PostgREST, row-level ownership policies |
| Personal workspace | Optional Calendar read, Tasks, and read-only travel Docs access. Creating an event through an invitation requires separate event write consent. |
| Flight services | Authenticated Supabase Edge Functions, public flight/airport sources |
| Whiteboard | Canvas, owner-scoped private sketches, and explicitly published member-gallery copies |

### Discover and learn

The Feed and Help include a searchable feature directory using stable navigation routes. The seven-stop tour can be replayed without changing first-login completion, and preview mode does not mark the tour as seen. The Garage includes vehicle research, official catalogs and reference links, account-restricted profiles, and interactive automotive learning labs. Jane Street includes its historical archive and reviewed, spoiler-free labs for recent solved months. Career supports local résumé parsing and account-specific preferences. Shared climbing watch alerts keep personal notes separate from public titles and links.

The Human Element keeps evergreen curated readings separate from the dated publisher digest. Public RSS from Greater Good Science Center and Psyche supplements targeted queries; fresh and retained articles are bounded by date and deduplicated. Speedcubing checks additional sources alongside its dedicated publisher rather than stopping at three items from one source. Source failures may leave a dated or empty digest, not invented stories.

## Account privacy

See the [privacy notice](public/privacy.html) and [security notes](SECURITY.md). Password Bank opens Bitwarden in a separate tab. It does not sync vault contents. Recipes Together, meal plans, and shared groceries are visible to the authorized pair. Pantry checks are temporary.

Anyone can read the public newspaper without signing in. Google confirms who you are, but connecting Calendar or Tasks is a separate choice. A canceled connection does not intentionally invalidate an existing newspaper session. Account-owned records are saved through authenticated requests, not public feed files. The approved-account gate and row ownership policies restrict private desk access. Feature-specific roles have narrower access. Never commit private travel data, confidential work, credentials, or personal account records into GitHub Pages assets. Google service access may expire independently of the newspaper session. Supabase keys used in the client are public/publishable, not service-role secrets.

## Build and maintenance

Run `npm install`, `npm run build`, and the repository's Node and Python tests. See GitHub Actions for collection and deployment status. Public data is dated and may be retained when upstream sources are unavailable. The Technical Overview explains how the system works and where its privacy boundaries are. It is not a live status page. Real Google sign-in and third-party permissions still need their own account tests.

### Career desk

The morning edition collects public employer ATS postings, including Greenhouse, Lever, Ashby, Workday and public structured listings. Each region × engineering specialty × career-stage pool retains up to twelve leads; the UI displays at most ten per group. Colorado Springs is prioritized, followed by Denver Metro, Seattle/Bellevue, and Chicago Metro. Remote is not a primary engineering location. Roles are ranked by technical alignment, early-career fit, source confidence and explicit deadlines; graduation windows, clearance, and unknown experience are flagged. LinkedIn, Indeed, Glassdoor, Handshake, ClearanceJobs and ZipRecruiter are targeted search links rather than automated imports. Optional Action secrets enable authorized USAJOBS and Adzuna searches. Recent individually reviewed leads can be retained for up to 14 days when sources fail.


### Competition desk

Games & Sport → Competition Climbing shows upcoming, reviewed event listings before climbing news. Records live in `public/data/climbing-competitions.json`, separate from the daily edition collector, and disappear from the upcoming list after their date. Each card shows source-linked prices, schedules, divisions, and verification status; estimates and missing information are identified separately. Star a competition to keep it in My Desk.

For a new event, give ChatGPT a link, flyer screenshot, or rough description in the Digital Newspapers project. The expandable submission section also prepares a research request. See the competition submission procedure in `AGENTS.md`. A ChatGPT review and repository commit are required; this static website does not automatically send raw submissions or screenshots to a server.


### Jane Street puzzles
Quant Finance shows the currently verified Jane Street puzzle, its published month, the last successful check, and the day a changed puzzle was detected. The existing twice-daily collection checks the official current page and archive, retaining the last verified record when they disagree or are unavailable. A new-puzzle indicator lasts seven days from detection, not the publisher's posting time. The optional prompts in `src/janeStreetHints.js` are reviewed specifically for Shadowboxing; later puzzles receive clearly labeled general reasoning prompts until someone reviews and adds tailored guidance. No solutions, leaderboard data, paid model APIs, or submissions are collected.

Puzzle materials are discovered only on the official current puzzle page. The Pages build rasterizes publisher-provided printable PDFs with Poppler, adds source-attributed previews of linked puzzle images, and includes an official small logo. Generated assets are build output, not a growing archive in Git. Each monthly record is matched by title and month; the interface adapts to zero, one, or multiple sheets. The local-only layer canvas permits manual positioning, rotation, scaling, opacity, and blending; printing and PNG exports do not upload user work. The direct source PDF remains available if preview generation fails. No automatic alignment or puzzle solving is performed.

### My Desk Toolbelt

Seventeen quick browser utilities plus the Craft suite for PDFs, Word, conversion, OCR, images, document comparison, QR codes, writing, LaTeX, job monitoring, recipe extraction, and public television. The local editors and converters do not upload files. Overleaf opens a new project by explicitly submitting the current TeX source; full document compilation happens in Overleaf. Owner-scoped PDF sharing and recipe extraction reuse the existing shared Supabase services installed by The Ti Times. Job Watch uses this newspaper's career feed and live employer boards while the tool is open.

### Background Job Watch notifications
Job Watch offers optional, device-specific Web Push alerts every 15 minutes via the shared Supabase Cron and Edge Function. On iPhone/iPad, add the newspaper to the Home Screen and open it as a web app before subscribing. Each user chooses filters, enables notifications, and can send a test or disable the current device. The first check of each source establishes a silent baseline. Job alerts contain match counts rather than search preferences. A service worker handles notification delivery only and does not cache private pages. The shared backend is installed once, with server-only subscription storage and VAPID/cron secrets in Vault. Do not commit or regenerate those secrets during normal deploys. Free-tier availability and push-provider delivery are not guaranteed.

Job Watch alert preferences are now independent from the browsing search. A device can choose multiple job title phrases, multiple geographic targets (including defined metro areas), excluded title phrases, and a digest interval. The scheduler applies the same pure matching module used by the local preview, preserves pending digests across source outages, and silently resets matching baselines when role or location rules change. This uses the additive shared jobwatch-alert-preferences.sql migration, with the existing free scheduler and notification service.

### Craft suite in Toolbelt

Verified newspaper accounts can open ten official open-source Craft WebAssembly releases from the Craft suite category: PhotoCraft, VectorCraft, FilmCraft, PdfCraft, WordCraft, DeckCraft, GridCraft, FigCraft, SoundCraft, and CADCraft. The original quick PDF, Word, and image editors remain available. Each release is pinned by version, byte length, and SHA-256 in `src/toolbelt/craftReleases.json`; the deployment installer preserves upstream license and attribution files. PhotoCraft 0.24.6 needs an unchanged bundled snippet copied into the split loader's expected directory. The apps load only when opened.

The editor is framed with scripts and downloads permitted but no same-origin permission. Its entry point starts only after a handshake from the signed-in Toolbelt. The frame cannot read the newspaper session, account storage, or private desk; no Google token or identity is passed to it. GitHub Pages is public static hosting, so these free program binaries are not server-side access-controlled. Files live on the device; export before closing. Editor preferences, persistent autosave, some clipboard and audio functions, and some file formats may be limited by browser and sandbox support. Phone users can expand the editor or choose the existing touch-friendly quick editors. Neither Craft nor the newspaper is an Adobe product. See [upstream documentation](https://craft.wiki/).

For local repeat builds, set `CRAFT_CACHE_DIR` to a folder containing the exact pinned ZIPs. Cached bytes are verified again before installation.

### Public development notes

The Help bar displays reader-facing announcements from `src/developmentNotes.js`. Add a short, dated entry for major changes only; routine fixes and private feedback stay in Admin/Dev. Keep the two newspapers’ shared announcements consistent. The initial feature-freeze announcement is the only entry. The notes are public, require no sign-in, and never query the private feedback table.
