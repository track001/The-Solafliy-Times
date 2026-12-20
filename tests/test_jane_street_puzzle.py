import unittest
from scripts.jane_street_puzzle import identify, refresh, CURRENT, ARCHIVE

CURRENT_HTML = '<html><h2>Puzzles</h2><h3>Shadowboxing</h3><h4>Submit Your Answer</h4></html>'
ARCHIVE_HTML = '<html><div><h3>December 2026: <em>Shadowboxing</em></h3><a>Puzzle</a><span>Solution</span></div><h3>November 2026: Pressure Points</h3><a>Puzzle</a><a>Solution</a></html>'
PREVIOUS = {"schema": 1, "title": "Shadowboxing", "month": "2026-12", "checkedAt": "2026-12-20", "status": "verified", "detectedAt": None}
NOW = "2027-01-04T13:00:00+00:00"

class PuzzleTests(unittest.TestCase):
    def test_current(self):
        self.assertEqual(identify(CURRENT_HTML, ARCHIVE_HTML), ("2026-12", "Shadowboxing"))

    def test_mismatch_does_not_publish(self):
        with self.assertRaises(ValueError):
            identify(CURRENT_HTML.replace("Shadowboxing", "Pressure Points"), ARCHIVE_HTML)

    def test_refresh_preserves_first_detection(self):
        updated = refresh(PREVIOUS, lambda url: CURRENT_HTML if url == CURRENT else ARCHIVE_HTML, NOW)
        self.assertEqual(updated["checkedAt"], NOW)
        self.assertIsNone(updated["detectedAt"])

    def test_new_puzzle(self):
        current = CURRENT_HTML.replace("Shadowboxing", "New Riddle")
        archive = ARCHIVE_HTML.replace("December 2026: <em>Shadowboxing", "January 2027: <em>New Riddle")
        updated = refresh(PREVIOUS, lambda url: current if url == CURRENT else archive, NOW)
        self.assertEqual(updated["month"], "2027-01")
        self.assertEqual(updated["title"], "New Riddle")
        self.assertEqual(updated["detectedAt"], NOW)
        again = refresh(updated, lambda url: current if url == CURRENT else archive, "2027-01-05")
        self.assertEqual(again["detectedAt"], NOW)

    def test_failed_check_retains_last_verified(self):
        def fail(_):
            raise OSError("unavailable")
        updated = refresh(PREVIOUS, fail, NOW)
        self.assertEqual(updated["status"], "retained")
        self.assertEqual(updated["checkedAt"], PREVIOUS["checkedAt"])
        self.assertEqual(updated["title"], PREVIOUS["title"])

    def test_older_archive_is_not_a_new_puzzle(self):
        updated = refresh(PREVIOUS, lambda url: CURRENT_HTML.replace("Shadowboxing", "Pressure Points") if url == CURRENT else '<h3>November 2026: Pressure Points</h3><a>Puzzle</a>', NOW)
        self.assertEqual(updated["status"], "retained")
        self.assertEqual(updated["month"], "2026-12")
