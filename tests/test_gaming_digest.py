import datetime as dt
import unittest
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from gaming_digest import select_gaming_updates

class GamingDigestTests(unittest.TestCase):
    now=dt.datetime(2026,12,17,23,tzinfo=dt.timezone.utc)
    def story(self,game,title,day,url):
        return dict(game=game,title=title,date='2026-12-'+str(day).zfill(2)+'T12:00:00Z',url=url,source='Official')
    def test_preserves_patch_notes_deduplicates_and_sorts(self):
        a=self.story('Rocket League','Patch notes',15,'https://example.com/patch')
        dup={**a,'url':a['url']+'?utm_source=x'}
        b=self.story('Counter-Strike 2','Release notes',16,'https://example.com/cs')
        invalid=self.story('Unrelated','Update',17,'https://example.com/other')
        result=select_gaming_updates([a,dup,b,invalid],now=self.now)
        self.assertEqual([x['game'] for x in result],['Counter-Strike 2','Rocket League'])
    def test_preserves_previous_on_outage_and_caps_each_game(self):
        rows=[self.story('Roblox','Update '+str(i),i,'https://example.com/'+str(i)) for i in range(1,10)]
        result=select_gaming_updates([],rows,now=self.now,per_game=3)
        self.assertEqual(len(result),3)
        self.assertEqual(result[0]['title'],'Update 9')
    def test_older_updates_remain_dated(self):
        row=self.story('Geometry Dash','Patch',1,'https://example.com/patch')
        row['date']='2025-03-01T12:00:00Z'
        self.assertEqual(select_gaming_updates([row],now=self.now)[0]['date'],'2025-03-01T12:00:00+00:00')
if __name__=='__main__':unittest.main()
