import tempfile
import unittest
from pathlib import Path
from scripts.jane_street_puzzle import puzzle_assets, refresh, CURRENT, official_asset
from scripts.jane_street_assets import build, LOGO, archive_lab

PDF = "https://www.janestreet.com/static/pdfs/puzzles/dec-2026.pdf"
PHOTO = "https://www.janestreet.com/puzzles/shadowboxing.jpg"
PNG = b"\x89PNG\r\n\x1a\nfixture"
PUZZLE = {"title": "Shadowboxing", "month": "2026-12", "assets": {"pdf": PDF, "images": [PHOTO]}}

def fetch(url, *_args):
    if url == LOGO: return PNG
    if url == PDF: return b"%PDF-1.4"
    if url == PHOTO: return b"jpeg fixture"
    raise AssertionError("Unexpected request")

def render(path, output):
    assert path.read_bytes().startswith(b"%PDF-")
    result = []
    for i in range(1,6):
        filename = f"page-{i}.png"
        (output / filename).write_bytes(PNG)
        result.append({"id": f"page-{i}", "label": f"Sheet {i}", "path": f"jane-street-sheets/{filename}"})
    return result

class AssetsTest(unittest.TestCase):
    def test_only_official_current_puzzle_links(self):
        html = '<a href="/static/pdfs/puzzles/dec-2026.pdf">Paper</a><a href="/puzzles/shadowboxing.jpg">Photo</a><a href="https://example.org/static/pdfs/puzzles/dec-2026.pdf">Untrusted</a><a href="/puzzles/shadowboxing-solution.jpg">No</a>'
        self.assertEqual(puzzle_assets(html), {"pdf":PDF, "images":[PHOTO]})
        self.assertIsNone(official_asset("https://www.janestreet.com.evil.org/static/pdfs/puzzles/dec-2026.pdf", "pdf"))
        self.assertIsNone(official_asset(PDF+"?unexpected=1","pdf"))
    def test_five_sheets_and_photo(self):
        with tempfile.TemporaryDirectory() as tmp:
            data = build(PUZZLE, Path(tmp), fetch, render)
            self.assertEqual(len(data["sheets"]),5)
            self.assertEqual(len(data["photos"]),1)
            self.assertEqual(data["pdf"],PDF)
            for name in ("logo.png","page-1.png","page-5.png","reference-1.jpg"):
                self.assertTrue((Path(tmp)/name).is_file())
    def test_new_month_does_not_reuse_old_assets(self):
        curr = '<h3>New Riddle</h3><img src="/puzzles/new-riddle.png">'
        archive = '<h3>January 2027: New Riddle</h3><a>Puzzle</a>'
        prior = {**PUZZLE, "status":"verified","checkedAt":"2026-12-20"}
        next_puzzle = refresh(prior,lambda url:curr if url==CURRENT else archive,"2027-01-03")
        self.assertEqual(next_puzzle["month"],"2027-01")
        self.assertIsNone(next_puzzle["assets"]["pdf"])
        self.assertEqual(next_puzzle["assets"]["images"],["https://www.janestreet.com/puzzles/new-riddle.png"])
    def test_failed_pdf_retains_original_link(self):
        def failure(url,*args):
            if url==PDF: raise OSError("unavailable")
            return fetch(url,*args)
        with tempfile.TemporaryDirectory() as tmp:
            data=build(PUZZLE,Path(tmp),failure,render)
            self.assertEqual(data["pdf"],PDF)
            self.assertFalse(data["sheets"])
            self.assertEqual(len(data["photos"]),1)
    def test_image_only_puzzle(self):
        with tempfile.TemporaryDirectory() as tmp:
            data=build({**PUZZLE,"assets":{"pdf":None,"images":[PHOTO]}},Path(tmp),fetch,render)
            self.assertEqual(len(data["sheets"]),1)
            self.assertFalse(data["photos"])

    def test_archive_lab_keeps_month_scoped_assets_and_rejects_solution(self):
        item = {"month":"2025-12","title":"Example","puzzleUrl":"https://www.janestreet.com/puzzles/example-index/"}
        with tempfile.TemporaryDirectory() as tmp:
            def fake_build(puzzle, path):
                return build(puzzle,path,fetch,render)
            html = '<h3>Example</h3><a href="'+PDF+'">PDF</a><img src="'+PHOTO+'">'
            result = archive_lab(item,Path(tmp),lambda _:html,fake_build)
            self.assertEqual(result["sheets"][0]["path"],"jane-street-sheets/2025-12/page-1.png")
            self.assertTrue((Path(tmp)/"2025-12"/"page-1.png").exists())
            self.assertIsNone(archive_lab({**item,"puzzleUrl":"https://www.janestreet.com/puzzles/example-solution/"},Path(tmp),lambda _:html,fake_build))

    def test_archive_combined_title_in_single_heading(self):
        item = {"month":"2026-07","title":"‘Pent-Up’ Frustration 3 / Knight Moves 7","puzzleUrl":"https://www.janestreet.com/puzzles/pent-up-frustration-3-knight-moves-7-index/"}
        html = "<h3>‘Pent-Up’ Frustration 3 / Knight Moves 7</h3>"
        with tempfile.TemporaryDirectory() as tmp:
            result = archive_lab(item,Path(tmp),lambda _:html,lambda puzzle,path:build(puzzle,path,fetch,render))
            self.assertIsNotNone(result)
            self.assertEqual(result["title"],item["title"])
