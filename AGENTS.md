# Newspaper writing and design: never list

These rules apply to AI-assisted edits, generated editorial copy, and interface design.

- Never omit the Oxford (serial) comma in a list of three or more items. Write “news, research, and topics.” Do not automatically insert commas into quotations or user-authored notes.
- Never use em dashes (U+2014) in original interface text, descriptions, summaries, labels, or titles. Prefer periods, commas, colons, semicolons, or short separate sentences. Present third-party headlines and summaries with display-only punctuation cleanup; keep original source links and records intact. Do not rewrite exact quotations, code, or personal notes.
- Never add decorative colored strips to the left, right, or top edge of cards, panels, banners, stats, or job listings. Use consistent thin full outlines, restrained hover glow, thoughtful spacing, and color in labels when information needs emphasis. Ordinary dividers, focus indicators, progress bars, and illustrated objects are not decorative edge strips.
- Preserve each newspaper’s existing theme, atmosphere preferences, navigation, and functionality. Check both desktop and mobile layouts for visual changes.


## Competition submissions (Digital Newspapers project)

When the owner supplies a climbing competition flyer, screenshot, URL, or even a rough description for Cameron's newspaper, treat it as a request to research and publish a reviewed public competition listing. Do not require a complete form. This applies to new submissions and corrections to existing events.

1. Identify the event, venue, city, and year. Prefer the gym/organizer's official website and its linked registration portal; compare flyers, public organizer social announcements, and relevant event pages. A flyer can be evidence, but resolve schedule conflicts against the latest organizer information. Use a browser to inspect a public booking portal when search cannot expose ticket options, without signing in or registering.
2. Look for Open and Citizens fees, spectator pricing, check-ins, qualifying rounds, grade/age divisions, finals times, scoring format, prizes, registration deadline and registration links. Check eligibility if stated. Do not invent missing facts or copy raw private screenshots into the public repo. If related past editions or comparable organizer events support a useful estimate, label it `estimated`, include its evidence, and explain the basis; otherwise mark `unknown`. Organizer-announced approximate timings are also estimates. Do not present ordinary day-pass prices or unrelated school league fees as competition ticket prices.
3. Maintain `public/data/climbing-competitions.json` in the existing schema, using a stable event ID, a local ISO date, dateStatus, venue, location, registration status/link, field-level status and source IDs, and checked date. An unknown exact date can be null with a dateHint. Use `confirmed` only for organizer-supported facts, `reported` for a credible but not organizer-confirmed event, and `cancelled` or `postponed` when applicable. Use field-level `confirmed`, `estimated`, or `unknown`. Preserve source URLs and distinctly flag contradictory information. Update the existing ID rather than creating duplicates. Only publish public event details, not user contact information, private notes, or screenshots.
4. Run `node --test tests/climbingCompetitions.test.mjs`, commit the reviewed change to `main` and verify GitHub Pages deployment. The manual competition file is separate from daily RSS collection. Do not register or buy tickets. Give the owner a concise confirmation with any outstanding unknowns.

The newspaper's expandable Submit a competition section prepares a request for ChatGPT. The owner may instead attach a screenshot or paste a lead directly in the Digital Newspapers ChatGPT project; the same workflow applies. The static site cannot itself run AI research or publish repository changes from anonymous browser submissions.
