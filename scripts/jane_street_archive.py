"""Index publisher-provided puzzle and solution links, never fetch solutions."""
from datetime import datetime, timezone, timedelta
from html.parser import HTMLParser
from http.client import HTTPException
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlparse
try:
    from .jane_street_puzzle import ARCHIVE, MONTHS, read_page
except ImportError:
    from jane_street_puzzle import ARCHIVE, MONTHS, read_page

TARGET = Path(__file__).resolve().parents[1] / "public/data/jane-street-archive.json"
ROOT = "https://www.janestreet.com"
PAGE = re.compile(r"/puzzles/archive/page([2-9]|[1-9][0-9])/(?:index\.html)?$")
DATE = re.compile(r"(" + "|".join(MONTHS) + r") (20\d{2}):?$")

def link(value):
    if not value:
        return None
    target = urlparse(urljoin(ARCHIVE, value))
    if target.scheme != "https" or target.netloc != "www.janestreet.com" or target.query or target.fragment:
        return None
    if not re.fullmatch(r"/puzzles/[A-Za-z0-9_\-/]+/?", target.path) and not PAGE.fullmatch(target.path):
        return None
    return target.geturl()

class ArchivePage(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.row_depth = None
        self.row = None
        self.field = None
        self.items, self.pages = [], set()
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = set(attrs.get("class", "").split())
        if tag == "div":
            self.depth += 1
            if "puzzle-row" in classes and "archive-list" in classes:
                self.row_depth = self.depth
                self.row = {"date": "", "title": "", "puzzleUrl": None, "solutionUrl": None}
        if tag == "span" and self.row is not None:
            if "date" in classes: self.field = "date"
            if "name" in classes: self.field = "title"
        if tag == "a":
            href = link(attrs.get("href"))
            if href:
                page = PAGE.fullmatch(urlparse(href).path)
                if page: self.pages.add(int(page.group(1)))
                if self.row is not None:
                    if "puzzle-link" in classes: self.row["puzzleUrl"] = href
                    if "solution-link" in classes: self.row["solutionUrl"] = href

    def handle_data(self, value):
        if self.row is not None and self.field:
            self.row[self.field] += value

    def handle_endtag(self, tag):
        if tag == "span": self.field = None
        if tag == "div":
            if self.row is not None and self.depth == self.row_depth:
                date = DATE.fullmatch(" ".join(self.row.pop("date").split()))
                title = " ".join(self.row["title"].split())
                if date and title and len(title) <= 180 and self.row["puzzleUrl"]:
                    month, year = date.groups()
                    self.items.append({**self.row, "title": title, "month": f"{year}-{MONTHS.index(month)+1:02d}"})
                self.row, self.row_depth, self.field = None, None, None
            self.depth -= 1

def refresh(previous, fetch=read_page, now=None):
    now = now or datetime.now(timezone.utc)
    first = ArchivePage(fetch(ARCHIVE))
    if not first.items:
        raise ValueError("No archive rows")
    latest = max(x["month"] for x in first.items)
    old_latest = max((x["month"] for x in previous.get("items", [])), default="")
    try:
        recent = now - datetime.fromisoformat(previous["fullCheckedAt"]) < timedelta(days=7)
    except (KeyError, ValueError, TypeError):
        recent = False
    full = not previous.get("complete") or latest != old_latest or not recent
    rows = list(first.items)
    if full:
        pending, visited = set(first.pages), {1}
        while pending and len(visited) < 48:
            num = min(pending)
            pending.remove(num)
            if num in visited:
                continue
            page = ArchivePage(fetch(f"{ARCHIVE}page{num}/index.html"))
            if not page.items:
                raise ValueError("Archive pagination did not contain entries")
            visited.add(num)
            rows.extend(page.items)
            pending.update(page.pages - visited)
        if pending:
            raise ValueError("Archive pagination limit exceeded")
    else:
        # Retain older rows, replacing all refreshed months so the old
        # current-puzzle URL never points at the following month's puzzle.
        months = {x["month"] for x in rows}
        rows.extend(x for x in previous["items"] if x["month"] not in months)
    unique = {(x["month"], x["title"]):x for x in rows}
    result = {"schema": 1, "complete": True, "checkedAt": now.isoformat(timespec="seconds"),
              "fullCheckedAt": now.isoformat(timespec="seconds") if full else previous["fullCheckedAt"],
              "items": sorted(unique.values(), key=lambda x: x["month"], reverse=True)}
    return result

def main():
    previous = json.loads(TARGET.read_text(encoding="utf-8"))
    try:
        latest = refresh(previous)
        TARGET.write_text(json.dumps(latest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Jane Street archive: {len(latest['items'])} official links indexed")
    except (OSError, ValueError, HTTPException) as exc:
        print(f"Jane Street archive retained: {type(exc).__name__}")

if __name__ == "__main__":
    main()
