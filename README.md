# ☾ the solafliy times

*a collection of things that remind me why i love you, and a little something to make life more manageable.*

[Read the Newspaper](https://track001.github.io/The-Solafliy-Times/) · [GitHub Actions](https://github.com/track001/The-Solafliy-Times/actions) · [The Ti Times](https://track001.github.io/The-Ti-Times/)

![The Solafliy Times, public desktop edition](docs/readme/newspaper.jpg)

*The newspaper before signing in.*

## Why I Built This

I made this newspaper for Cameron because I thought it would be fun to have a little corner of the internet for the things he likes to learn about. It started with electrical engineering, climbing, speedcubing, and chess, and gradually grew to include some of the things we enjoy doing together.

As someone who likes learning by actually working through a problem, I wanted to include more than articles. There's a chess lab, an algorithm trainer, little engineering simulations, and a place to collect things to come back to later.

## What's in His Newspaper?

| Section | What I Included |
| --- | --- |
| Engineering & Learning | Electrical engineering, signal processing, engineering career paths, course resources, and interactive practice. |
| Chess & Speedcubing | Game review, chess news, and cube algorithm practice. |
| Climbing & Weather | Competition calendars, climbing news, and outdoor crag forecasts. |
| Career & Quant Finance | Early-career engineering opportunities, finance concepts, and puzzles. |
| My Desk & Everyday Tools | Saved articles, study plans, a whiteboard, piano, games, recipes, and a shared grocery list for permitted accounts. |
| Current Events & The Human Element | News in context, reading exercises, and reflections on communication and relationships. |

## Some of My Favorite Little Details

These previews were captured from the public newspaper without signing in.

### The Newspaper Tour

![The public illustrated newspaper tour](docs/readme/newspaper-tour.jpg)

I wanted opening his newspaper to feel a bit like opening a present. The illustrated tour takes you through seven stops, from customizing the navigation to using the chess lab. I also made a separate Christmas 2026 slideshow with little animated scenes for the occasion. The public tour can be replayed from Help; the personal slideshow is account-restricted.

### The Maltese Puppy Meadow

![The animated puppy meadow on a winter evening](docs/readme/puppies.gif)

Open The Human Element to find the puppies. Their little world changes with the selected city's weather and time of day. They play with their squishy duck, watch the fish, skate on the pond when it freezes, and fall asleep together. I love changing the activities and adding little details over time.

![The puppies having a snack together](docs/readme/puppy-snack.gif)

*A winter snack break with Howie nearby.*

### A Good Day to Climb

We can compare outdoor climbing conditions across six states in Weather, then Climbing. The forecasts consider rock type, recent rain, humidity, and other conditions, with suggested climbing windows and access links. It's a helpful way to plan a session, not a guarantee that the rock is dry or an area is open.

### Learning by Doing

I especially enjoyed building practice tools that connect what Cameron studies to things he likes doing. The cube trainer, chess lab, and engineering exercises are some of my favorite examples. There's also a private desk for study material, saved opportunities, and personal notes.

![A chess endgame exercise in the newspaper's chess lab](docs/readme/chess-board.jpg)

*An endgame to work through with the move analysis tools.*

![The speedcubing algorithm trainer stepping through a case](docs/readme/cube-motion.gif)

*The cube's stickers change as you work through the turns.*

## How It Works

The newspaper is built with React, Vite, Python, GitHub Actions, and Supabase. Public news and research are collected on a schedule, organized by subject, and published on GitHub Pages. Readers can browse the public sections without signing in; account features have their own access controls.

For people interested in the engineering behind the project, the details below cover the collection schedule, database permissions, maintenance, and the individual tools.

<details>
<summary>More About the Newspaper's Features</summary>

### Reading the Newspaper

- **Feed:** Start with the daily briefing rather than scrolling through every subject. A compact Current Events panel brings recent, consequential developments to the front when they qualify. Expand the other priority stories, or visit the complete section for more coverage.
- **Follow a story:** Look at publication dates, earlier developments, and related sources to understand how a story changed over time. Original links stay with the reporting. Older background is not presented as a new event.
- **Learning as you read:** Why It Matters, Think It Through, and Plain-Language Terms are off by default. Open them for a single article or change the default. The idea is to offer more depth when you want it, without making every headline into an assignment.
- **Reading history:** Mark a story as read or not interested to clear it from the regular feed. Show read and dismissed items to revisit or restore them. Signed-in choices are saved to the account, while guest choices stay in the browser. Saving a story is a separate action.
- **Appearance:** Choose which tabs you want close at hand, and adjust desktop reading density to 80%, 85%, 90%, or 100%. The default is 85%. Density stays in the browser, with mobile layouts and interactive controls retaining their normal sizing. Appearance choices are separate from account data.

### My Desk

I tend to find things I want to come back to throughout the day. My Desk is where I keep them, whether it's an interesting article, a job to look into later, or something I want to practice.

- Save stories, job opportunities, and study material, organize sections, and search saved items.
- Connect Google Calendar or Tasks if you want them in the same workspace. Sign-in alone does not grant access to either service.
- Keep personal notes and permitted shared collections separate. Shared recipes, meal planning, groceries, and competition watch items use explicit household permissions.
- In the private recommendations inbox, approved partners can send an article or job link with a note. The recipient can save it to My Desk or archive it without cluttering the regular briefing.
- Open the whiteboard, piano practice tools, and daily puzzle shelf. Publisher-hosted games open at their original sites, and the newspaper tracks completion rather than hosting copies of those games.

#### Recipes Together

I love having our recipes somewhere I can find them again without scrolling through a dozen open tabs. Look through them by ingredient, date added, or time, then send the ingredients you need straight to the shared grocery list. Matching entries are checked so we don't end up with the same thing twice.

Choose **Open Printer Friendly** to read the saved recipe in a simple, in-newspaper view. When a private PDF archive is available, **Open PDF in New Tab** opens that copy through the browser's PDF viewer. The archive is requested from Supabase only for an authorized account and is not a public repository asset. Publisher print links remain available where recognized; a publisher's framing restrictions are respected. Missing PDF copies do not prevent you from reading the saved recipe.

#### Career and Job Watch

I would rather find a few jobs worth applying to than a list of twenty variations of the same role. Career separates locations, specialties, and relevant experience, with links back to the original employer. Save roles to track your applications, adjust the search preferences, or limit recommendations from a company you are not interested in. Job Preferences lets you undo that choice at any time.

The collector tries to vary employers across ranked results. A red **NEW** label appears for the first seven days after a vacancy is newly discovered by the newspaper. A 30-day discovery history helps distinguish a new listing from a routine refresh. NEW is not a guarantee that an employer posted the vacancy that day. Verify the posting, deadline, qualifications, and pay before applying.

Job Watch is optional. You can choose multiple title phrases, locations, excluded terms, and a notification interval independently of the browsing search. Background checks run on a 15-minute schedule through Supabase, subject to provider availability. The first check establishes a quiet baseline instead of sending a flood of old vacancies. Notifications can be tested or disabled per device. On iPhone and iPad, add the newspaper to the Home Screen and open it as a web app before subscribing.

#### Notes on Career, Competitions, and Puzzles

Career prioritizes student-compatible internships, co-ops, and early-career roles, with Colorado Springs, Denver Metro, Seattle/Bellevue, and Chicago Metro as geographic groups. Each region, engineering specialty, and career-stage pool retains up to twelve leads; the interface displays up to ten per group. Graduation windows, experience, clearance, and explicit deadlines are considered. Résumé parsing runs locally. Recent reviewed leads may be retained for up to 14 days during an outage.

The upcoming competition calendar is maintained separately in `public/data/climbing-competitions.json`. Listings have organizer sources, dates, divisions, registration information, and labeled estimates or unknowns. They leave the upcoming list after their event date. A saved event belongs in My Desk; watch alerts use household permissions. For new events, the expandable submission section prepares a research request for review. The workflow in [AGENTS.md](AGENTS.md) supports a link, flyer, or rough description through the Digital Newspapers project; it requires review and a repository commit rather than automatically publishing anonymous submissions.

Jane Street uses the official puzzle and archive pages, with a historical browse view and reviewed spoiler-free practice for selected recent puzzles. The current puzzle and last successful check are dated. A changed-puzzle indicator lasts seven days from detection. When sources disagree or are unavailable, the previous verified record is retained. Publisher-provided printable sheets are rasterized during the build with source attribution; the local workspace supports manual positioning, rotation, scaling, opacity, blending, and export. It does not automatically solve puzzles or submit answers. If a preview is unavailable, the direct source PDF remains available.

Human Element separates evergreen readings from dated reporting, keeping private reflections separate from the public selection. Speedcubing likewise draws on multiple sources. Publisher outages may leave a dated or empty digest.

#### Toolbelt

I kept the quick tools for the little tasks that interrupt studying or working: editing PDFs, filling forms, comparing documents, converting files, OCR, cropping photos, creating transparent PNGs, generating QR codes, writing Markdown or LaTeX, formatting JSON, generating passwords, and converting units. There are also source lookup tools, recipe import, Job Watch, and public television links.

The Craft suite provides larger open-source editors for photo, vector, film, PDF, document, presentation, spreadsheet, design, sound, and CAD work. The quick editors remain available, particularly on smaller screens. Local file editors do not upload documents by default. An explicit share, external editor, or connected service has its own access rules. PDF conversions and OCR have limitations, so review exported files before relying on them.

</details>

<details>
<summary>Technical Overview, Security, and Maintenance</summary>

### Architecture and Collection

When I build a tool, I like to understand what happens between clicking a button and seeing the result. Open Technical Overview to follow an ordinary action through the system, from saving an article to publishing an edition.

| Part of the System | What It Does |
| --- | --- |
| React, Vite, CSS, and Lucide | Build the interface and package it into files the browser can load. |
| Python, RSS, public APIs, and JSON | Collect, organize, rank, and deduplicate public content while keeping original source links and dates. |
| GitHub Actions | Schedule collection, run checks, build the application, and publish updates. |
| GitHub Pages | Serve the public newspaper and its dated edition files over HTTPS. |
| Supabase Auth and Google OAuth | Verify identity using authorization-code exchange with PKCE. |
| PostgreSQL and PostgREST | Store private account records; the data API and row-level security check who can read or change them. |
| Supabase Edge Functions and Cron | Handle authorized lookups, recipe retrieval, private sharing services, and background Job Watch. |
| Canvas, WebAssembly, and browser APIs | Run local drawing, file processing, and interactive exercises. |
| Google Calendar, Tasks, and Docs | Provide optional connections with their own consent and access rules. |
| Public weather and aviation services | Supply forecasts, airport notices, and flight information when available. |

### The Edition Schedule

Full collection is scheduled at **01:00 and 13:00 UTC**, or 6 AM and 6 PM Mountain Standard Time (7 AM and 7 PM during daylight saving time). Current Events also has an independent collection scheduled every two hours at minute 17 UTC. Collection and publishing are separate steps; the GitHub runner queue, source availability, and release checks can affect when the next edition appears.

The front-page priority filter looks for dated, consequential developments from the last 48 hours, rather than elevating every opinion piece or trending headline. The complete Current Events section is separate. This is a scheduled newspaper, not an emergency notification service or live newswire. When a source cannot be refreshed, the last dated records may be retained, and unavailable data should be marked as such rather than invented.

### Account Access and Privacy

Anyone can browse the public reading sections. Personal features require an approved sign-in; some have narrower household or owner permissions. Google confirms who signed in, but that is only the first step. Supabase and database policies separately check which records the account can access. Browser tokens are kept in tab session storage, with renewal and a 12-hour application session limit. Optional Google permissions can expire independently.

- Private account records, authorized recipe archives, and personal travel documents do not belong in public Git or published Pages assets.
- Row-level security (RLS) means the database checks access to individual rows, even if someone tries to make a request outside the normal interface. Household membership is checked separately for shared features.
- Encrypted vault records use browser-side AES-GCM with passphrase-derived keys. That protects stored ciphertext, not an unlocked screen or a compromised device. Password Bank opens Bitwarden without reading or syncing its vault.
- Help accepts feedback from signed-in readers. Replies are private to the relevant account, and public Development Notes cover significant updates. Admin/Dev and sign-in audit records are restricted; anonymous public-section visit totals are separate from the audit log.
- Browser permissions, external providers, and infrastructure logging have their own boundaries. GitHub Pages projects share an origin, and browser-accessible sessions are not the same as an HTTP-only server-managed session design.

For the fuller account and release policies, see [Security & Privacy](public/privacy.html) and [Security Documentation](SECURITY.md). A passing automated check is useful evidence, but it is not a security certification or a guarantee that every possible attack has been covered.

### Development and Maintenance

The current application banner is **v1.1.1 · Feature Freeze**. I am prioritizing reliability, usability, and security while scheduled editions continue. This README describes the current repository implementation as of December 30, 2026; check [Actions](https://github.com/track001/The-Solafliy-Times/actions) for the actual deployment result.

The project uses Node.js 22 in its deployment workflow and Python 3 for collection and build helpers.

```bash
npm ci
npm run dev
node --test tests/*.test.mjs
python3 -m unittest discover -s tests
npm run build
```

The build includes Python postbuild helpers and verified Craft release installation. Use `requirements.lock` and the workflow configuration for a repeatable build; optional external services need their own credentials.

Release checks include Node and Python tests, dependency auditing, public-bound source scanning, production asset checks, and responsive Chromium tests. GitHub CodeQL checks JavaScript and Python separately. Responsive tests use fictional accounts and viewports; I still need real authorized-account tests, third-party service checks, and native mobile testing to establish that those paths work. Do not consume someone else's first-login experience to test it.

### Implementation Notes for Maintenance

<details>
<summary>Career Sources and Optional Credentials</summary>

The collector reads public employer ATS feeds, including Greenhouse, Lever, Ashby, and Workday, as well as supported direct employer listings. LinkedIn, Indeed, Glassdoor, Handshake, ClearanceJobs, and ZipRecruiter have separate targeted search links rather than automated scraping of restricted pages. Optional documented integrations use repository secrets `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, `USAJOBS_EMAIL`, and `USAJOBS_API_KEY`. Leave them unset if the relevant provider access is unavailable. Do not publish credentials or résumé data.

Job Watch keeps subscription storage and VAPID/cron secrets on the server. The matching rules applied in local previews and the background scheduler are shared. A changed preference establishes a new matching baseline, and outages do not silently turn existing matches into new alerts. The service worker handles notifications and does not cache private pages. Free-tier availability and notification delivery are not guaranteed.

</details>

<details>
<summary>Browser Tools, Files, and External Services</summary>

Local PDF and Word conversions reflow or overlay existing content; they do not guarantee perfect layout reproduction. OCR uses an English model. Color-based background removal works best on solid backgrounds. PDF sharing is an explicit upload to an owner-scoped private bucket with a 5 MB file limit, up to ten files per approved account, and expiring links (one hour, one day, or seven days). Expiration does not delete the file. Delete the file to invalidate links.

The authenticated recipe import Edge Function has request limits and an allowlist of trusted publishers. It rejects redirects outside that list and is not a general-purpose proxy. Unsupported recipes can be entered manually. Private saved recipe archives are separate from temporary PDF sharing.

Datamuse, Europe PMC, and Greenhouse use public read-only endpoints. Selected IPTV streams use the [IPTV-org collection](https://github.com/iptv-org/iptv) and broadcaster sources, not unauthorized mirrors. Provider restrictions are respected. Overleaf receives the current TeX when explicitly opened, and handles compilation itself.

The ten Craft releases are PhotoCraft, VectorCraft, FilmCraft, PdfCraft, WordCraft, DeckCraft, GridCraft, FigCraft, SoundCraft, and CADCraft. Versions, byte lengths, and SHA-256 hashes are pinned in `src/toolbelt/craftReleases.json`, and the installer preserves licenses and attribution. Editors load only when opened. Their frames permit scripts and downloads without same-origin permission or access to the newspaper session. Public Craft program files are not private data. Export before closing; browser support may limit autosave, clipboard, audio, or file formats. For repeat builds, `CRAFT_CACHE_DIR` can point to the exact pinned ZIPs, which are verified again. See the [Craft documentation](https://craft.wiki/).

</details>

<details>
<summary>Release Notes and Editorial Standards</summary>

Reader-facing notices live in `src/developmentNotes.js`. Major changes receive a dated note; routine fixes and private feedback stay in their appropriate channels. Follow [AGENTS.md](AGENTS.md) for editorial voice, source attribution, accessibility, and design rules. Source titles, personal entries, and technical identifiers are preserved. Explain what a tool or story means in practical terms, without inventing evidence or unnecessary formal language.

</details>

</details>
