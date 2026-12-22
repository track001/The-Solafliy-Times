import datetime as dt
import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from human_element_news import parse_feed, select_readings
class HumanElementTests(unittest.TestCase):
    def test_rss_and_atom_validate_publisher_urls(self):
        rss=b'<rss><channel><item><title>Practicing empathy</title><link>https://greatergood.berkeley.edu/article/empathy</link><pubDate>Tue, 22 Dec 2026 09:00:00 GMT</pubDate></item><item><title>Fake</title><link>https://elsewhere.example/fake</link></item></channel></rss>'
        atom=b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Building trust</title><link href="https://psyche.co/ideas/trust"/><published>2026-12-21T09:00:00Z</published></entry></feed>'
        self.assertEqual(len(parse_feed(rss,'GG','greatergood.berkeley.edu')),1)
        self.assertEqual(parse_feed(atom,'Psyche','psyche.co')[0]['url'],'https://psyche.co/ideas/trust')
    def test_freshness_topic_diversity_dedup_and_outage(self):
        now=dt.datetime(2026,12,22,12,tzinfo=dt.timezone.utc)
        def story(title,path,source='GG',date='2026-12-21T12:00:00Z'):
            return dict(title=title,url='https://example.org/'+path,source=source,date=date,description='empathy and relationships')
        good=[story('Practicing empathy','one'),story('Building trust','two','Psyche')]
        bad=[story('Practicing empathy','one?utm_source=x'),story('Old relationships','old',date='2025-01-01T00:00:00Z'),dict(story('Hardware sale','sale'),description='bargain')]
        rows=select_readings(good+bad,now=now)
        self.assertEqual(len(rows),2)
        self.assertEqual({x['source'] for x in rows},{'GG','Psyche'})
        self.assertEqual(select_readings([],rows,now=now),rows)
