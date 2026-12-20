import unittest
from datetime import datetime, timezone
from scripts.jane_street_archive import ArchivePage, refresh, ARCHIVE

def row(date, title, url, solution=None):
    end = f'<a class="solution-link" href="{solution}">Solution</a>' if solution else '<span class="solution-link">Solution</span>'
    return f'<div class="row puzzle-row archive-list"><div><span class="date">{date}:</span><span class="name">{title}</span></div><div><a class="puzzle-link" href="{url}">Puzzle</a>{end}</div></div>'

class ArchiveTest(unittest.TestCase):
    def test_only_official_published_links(self):
        html = row("December 2026", "Shadowboxing", "/puzzles/current-puzzle/") + row("November 2026", "Pressure Points", "/puzzles/pressure-points-index/", "/puzzles/pressure-points-solution") + row("October 2026", "Other", "https://bad.example/puzzles/other", "/puzzles/other-solution")
        result = ArchivePage(html).items
        self.assertEqual(len(result), 2)
        self.assertIsNone(result[0]["solutionUrl"])
        self.assertTrue(result[1]["solutionUrl"].endswith("pressure-points-solution"))
    def test_pagination_and_month_update(self):
        first = row("January 2027", "January", "/puzzles/current-puzzle/") + row("December 2026", "Shadowboxing", "/puzzles/shadowboxing-index/", "/puzzles/shadowboxing-solution") + '<a href="/puzzles/archive/page2/index.html">2</a>'
        second = row("November 2026", "Pressure Points", "/puzzles/pressure-points-index/", "/puzzles/pressure-points-solution")
        urls = {ARCHIVE:first, ARCHIVE+"page2/index.html":second}
        out = refresh({"items":[]}, urls.__getitem__, datetime(2027,1,1,tzinfo=timezone.utc))
        self.assertTrue(out["complete"])
        self.assertEqual(len(out["items"]), 3)
        self.assertTrue(out["items"][1]["solutionUrl"].endswith("shadowboxing-solution"))
        self.assertEqual(out["items"][0]["month"], "2027-01")
    def test_no_unsafe_link(self):
        result = ArchivePage(row("December 2026", "Puzzle", "/puzzles/current-puzzle/", "https://bad.example/puzzles/solution"))
        self.assertIsNone(result.items[0]["solutionUrl"])
