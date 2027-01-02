import unittest
from datetime import datetime, timezone
from scripts import perspectives as p


class Perspectives(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 22, tzinfo=timezone.utc)
        self.xml = b"""<rss><channel><item><title>Who pays for AI agents?</title>
        <link>https://www.oneusefulthing.org/p/agents</link>
        <description>&lt;b&gt;Software economics&lt;/b&gt;</description>
        <pubDate>Mon, 21 Dec 2026 14:00:00 GMT</pubDate></item></channel></rss>"""

    def read(self, xml):
        return p.parse("One Useful Thing", xml, self.now)

    def test_exclude_suspect_syndicated_record_only(self):
        marker = b"sk-" + b"x" * 40
        for field in (b"agents?", b"/p/agents", b"Software economics"):
            unsafe = self.xml.replace(field, marker if field != b"/p/agents" else b"/p/" + marker)
            mixed = self.xml.replace(b"</channel>", unsafe[unsafe.index(b"<item>"):unsafe.index(b"</channel>")] + b"</channel>")
            self.assertEqual(self.read(mixed), self.read(self.xml))
            self.assertEqual(self.read(unsafe), [])

    def test_rss(self):
        post, = self.read(self.xml)
        self.assertEqual(post["subtitle"], "Software economics")
        post["topics"] = p.features(post["title"], post["intro"])
        story = dict(title="Security oversight of AI agents", url="https://example.org/a")
        self.assertEqual(len(p.match(story, [post, post])), 1)
        for title in ("New AI tools", "Who pays for AI agents?", "Art and music"):
            self.assertFalse(p.match(dict(story, title=title), [post]))
        self.assertFalse(p.match(dict(story, url=post["url"]), [post]))

    def test_invalid_posts(self):
        for old, new in [(b"Dec", b"Oct"), (b"2026", b"2027"), (b"https:", b"http:"),
                         (b"org/p", b"org.bad/p"), (b"pubDate", b"missing")]:
            self.assertFalse(self.read(self.xml.replace(old, new)))
        with self.assertRaises(ValueError):
            self.read(b"<!DOCTYPE rss>" + self.xml)

    def test_atom(self):
        xml = b"""<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Essay</title>
        <published>2026-12-20T00:00:00Z</published><author><name>A Writer</name></author>
        <link rel="self" href="https://example.org/feed"/>
        <link href="https://www.oneusefulthing.org/p/essay"/></entry></feed>"""
        self.assertEqual(self.read(xml)[0]["author"], "A Writer")

    def test_specialist_matches(self):
        for title, related, unrelated in [
            ("Sindarov vs Firouzja", "Gukesh and Sindarov on game one", "Chess finals"),
            ("62 cubes blindfolded", "3×3 blindfolded world record", "Blindfolded chess"),
            ("New mixed route in Slovakia", "Mixed climbing in the Alps", "Mixed results"),
            ("ADC resolution and noise", "Companding in PCM", "Photo resolution"),
            ("When a signal aliases", "Understanding Nyquist", "Street aliases"),
            ("Avoid look-ahead bias", "Building a backtesting pipeline", "Looking ahead"),
            ("Measuring generalization", "Preventing overfitting", "Generalization of Fermat’s theorem"),
        ]:
            with self.subTest(title=title):
                base = p.features(title, "")
                self.assertTrue(base.keys() & p.features(related, "").keys())
                self.assertFalse(base.keys() & p.features(unrelated, "").keys())

    def test_dublin_core_date(self):
        xml = self.xml.replace(b"<rss>", b'<rss xmlns:dc="http://purl.org/dc/elements/1.1/">')
        xml = xml.replace(b"pubDate", b"dc:date")
        self.assertEqual(len(self.read(xml)), 1)
