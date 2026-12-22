import datetime as dt
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from speedcubing_news import parse_digest_feed, select_cubing_updates

NOW=dt.datetime(2026,12,18,tzinfo=dt.timezone.utc)

def row(title, date='2026-12-17', url=None, source='Publisher'):
    return dict(title=title,date=date,url=url or 'https://example.com/'+title.replace(' ','-'),source=source)

class SpeedcubingNewsTests(unittest.TestCase):
    def test_publisher_feed_retains_news_not_member_or_podcast_posts(self):
        xml=b'<rss><channel><item><title>Weekend Preview</title><link>https://example.com/preview</link><pubDate>Thu, 17 Dec 2026 12:00:00 GMT</pubDate><description>Competition news</description></item><item><title>[Member Exclusive] Plus Three Podcast</title></item></channel></rss>'
        articles=parse_digest_feed(xml)
        self.assertEqual([a['title'] for a in articles],['Weekend Preview'])
        self.assertEqual(articles[0]['summary'],'Competition news')

    def test_bounded_newest_deduplicated_fallback_and_date_validation(self):
        fresh=[row('Current', '2026-12-18'),row('Weekend', '2026-12-17'),row('Weekend', '2026-12-17',url='https://other.example.com/story'),row('Future','2027-01-01'),row('Missing','oops'),row('Podcast episode 5')]
        previous=[row('Prior','2026-12-16'),row('Old','2026-11-01')]
        result=select_cubing_updates(fresh,previous,now=NOW)
        self.assertEqual([a['title'] for a in result],['Current','Weekend','Prior'])
        self.assertEqual(len(select_cubing_updates([],previous,now=NOW)),2)

    def test_additional_recent_publisher_gets_a_slot(self):
        first=[row('First','2026-12-18',source='Digest'),row('Second','2026-12-17',source='Digest'),row('Third','2026-12-16',source='Digest')]
        result=select_cubing_updates(first+[row('Official competition','2026-12-12',source='WCA')],now=NOW)
        self.assertEqual(len(result),3)
        self.assertIn('WCA',{a['source'] for a in result})

if __name__=='__main__': unittest.main()
