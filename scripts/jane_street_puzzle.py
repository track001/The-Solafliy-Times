"""Check only the official current and archive pages; never ingest solutions."""
from datetime import datetime, timezone
from html.parser import HTMLParser
from http.client import HTTPException
import json
from pathlib import Path
import re
import unicodedata
from urllib.request import Request, urlopen
from urllib.parse import urlparse, urljoin

CURRENT = "https://www.janestreet.com/puzzles/current-puzzle/"
ARCHIVE = "https://www.janestreet.com/puzzles/archive/"
TARGET = Path(__file__).resolve().parents[1] / "public/data/jane-street-puzzle.json"
MONTHS = "January February March April May June July August September October November December".split()
ROW = re.compile(r"\b(" + "|".join(MONTHS) + r")\s+(20\d{2})\s*:\s*(.{1,180}?)\s+Puzzle\b", re.I)

class Page(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.parts, self.headings, self.links = [], [], []
        self.skip = 0
        self.heading = None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.skip += 1
        if not self.skip and tag in ("a", "img"):
            href = dict(attrs).get("href" if tag == "a" else "src")
            if href:
                self.links.append(href)
        if not self.skip and tag in ("h1", "h2", "h3", "h4"):
            self.heading = []

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript"):
            self.skip = max(0, self.skip - 1)
        if tag in ("h1", "h2", "h3", "h4") and self.heading is not None:
            self.headings.append(" ".join(self.heading).strip())
            self.heading = None

    def handle_data(self, data):
        value = data.strip()
        if not self.skip and value:
            self.parts.append(value)
            if self.heading is not None:
                self.heading.append(value)

def normalize(value):
    value = unicodedata.normalize("NFKC", value).replace("’", "'").replace("‘", "'").replace("–", "-").replace("—", "-")
    return " ".join(value.casefold().split())

def identify(current_html, archive_html):
    headings = {normalize(h) for h in Page(current_html).headings if h}
    archive_text = " ".join(Page(archive_html).parts)
    rows = []
    for match in ROW.finditer(archive_text):
        month, year, title = match.groups()
        month = next(m for m in MONTHS if m.lower() == month.lower())
        title = " ".join(title.split())
        rows.append((f"{year}-{MONTHS.index(month)+1:02d}", title))
    if not rows:
        raise ValueError("No dated archive entries")
    # Both official pages must agree on the latest archive month. Retain the
    # previous verified record if Jane Street is in the middle of updating.
    latest = max(row[0] for row in rows)
    candidates = {(month, title) for month, title in rows if month == latest and (
        normalize(title) in headings or any(normalize(part) in headings for part in title.split(" / "))
    )}
    if len(candidates) != 1:
        raise ValueError("Current heading and latest archive entry do not agree")
    return next(iter(candidates))

def official_asset(value, kind):
    """Accept only publisher-hosted puzzle assets, not solution or arbitrary URLs."""
    if not isinstance(value, str):
        return None
    url = urljoin(CURRENT, value)
    parts = urlparse(url)
    if parts.scheme != "https" or parts.netloc != "www.janestreet.com" or parts.query or parts.fragment:
        return None
    path = parts.path
    if "solution" in path.casefold():
        return None
    pattern = (r"/static/pdfs/puzzles/[A-Za-z0-9_-]+\.pdf" if kind == "pdf" else
               r"/(?:puzzles|static/img/puzzles)/[A-Za-z0-9_-]+\.(?:png|jpg|jpeg|webp)")
    return url if re.fullmatch(pattern, path, flags=re.I) else None

def puzzle_assets(html):
    links = Page(html).links
    pdfs = list(dict.fromkeys(asset for link in links if (asset := official_asset(link, "pdf"))))
    images = list(dict.fromkeys(asset for link in links if (asset := official_asset(link, "image"))))[:12]
    # Multiple unrelated PDFs are ambiguous; offer the originals on Jane Street instead.
    return {"pdf": pdfs[0] if len(pdfs) == 1 else None, "images": images}

def read_page(url):
    request = Request(url, headers={"User-Agent": "Solafliy Times puzzle index (+https://track001.github.io/The-Solafliy-Times/)", "Accept": "text/html"})
    with urlopen(request, timeout=15) as response:
        if urlparse(response.geturl()).hostname != "www.janestreet.com":
            raise ValueError("Unexpected redirect")
        data = response.read(2_000_001)
        if len(data) > 2_000_000:
            raise ValueError("Puzzle page exceeded size limit")
        return data.decode("utf-8", errors="replace")

def refresh(previous, fetch=read_page, now=None):
    now = now or datetime.now(timezone.utc).isoformat(timespec="seconds")
    try:
        current_html = fetch(CURRENT)
        month, title = identify(current_html, fetch(ARCHIVE))
        if previous.get("month") and month < previous["month"]:
            raise ValueError("Archive moved backwards")
        changed = bool(previous.get("title")) and (month, normalize(title)) != (previous.get("month"), normalize(previous["title"]))
        return {"schema": 1, "title": title, "month": month, "checkedAt": now,
                "status": "verified", "detectedAt": now if changed else previous.get("detectedAt"),
                "assets": puzzle_assets(current_html)}
    except (OSError, ValueError, HTTPException) as error:
        # Keep verified dates and titles, but mark this attempt as unavailable.
        print(f"Jane Street check unavailable: {type(error).__name__}")
        return {**previous, "status": "retained"}

def main():
    previous = json.loads(TARGET.read_text(encoding="utf-8"))
    updated = refresh(previous)
    if updated != previous:
        TARGET.write_text(json.dumps(updated, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Jane Street: {updated['title']} ({updated['month']}); {updated['status']}")

if __name__ == "__main__":
    main()
