import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET, datetime, concurrent.futures, html, re
from pathlib import Path
p=Path('public/data/edition.json')
old=json.loads(p.read_text()) if p.exists() else {}
queries={'Chess':'chess tournament grandmaster chess.com','Quantitative Finance':'Jane Street quantitative finance probability research','Speedcubing':'WCA speedcubing Rubiks cube records algorithms','Digital Signal Processing':'digital signal processing research filters FPGA','Electrical Engineering':'electrical engineering embedded hardware IEEE','Career Opportunities':'entry level electrical engineer signal processing Colorado Seattle jobs','The Human Element':'psychology emotional intelligence communication Greater Good Psyche Substack','Competition Climbing':'competition climbing USA Climbing Colorado events','Restaurant of the Week':'omakase Japanese restaurant Denver Colorado Springs'}
def collect(pair):
    name,q=pair
    url='https://news.google.com/rss/search?'+urllib.parse.urlencode({'q':q+' when:30d','hl':'en-US','gl':'US','ceid':'US:en'})
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'SolafliyTimes/1.0'})
        with urllib.request.urlopen(req,timeout=25) as r: root=ET.fromstring(r.read())
        items=[]
        for item in root.findall('./channel/item')[:6]:
            title=item.findtext('title','')
            link=item.findtext('link','')
            if not link.startswith('https://'): continue
            items.append({'title':title,'url':link,'source':item.findtext('source','Google News'),'date':item.findtext('pubDate',''),'summary':'Open the original article for details.'})
        return name,items or old.get('sections',{}).get(name,[])
    except Exception as e:
        print(name, str(e))
        return name,old.get('sections',{}).get(name,[])
roles='("DSP engineer" OR "signal processing engineer" OR "electrical engineer" OR "RF engineer" OR "FPGA engineer" OR "embedded systems engineer" OR "hardware engineer" OR "electrical test engineer") ("entry level" OR "new grad" OR "engineer I" OR "associate" OR "early career" OR "2027")'
regions=[('Colorado','(Colorado OR Denver OR Boulder OR "Colorado Springs" OR Centennial OR Littleton OR Aurora OR Broomfield OR Longmont OR "Fort Collins")'),('Seattle / Washington','(Seattle OR Bellevue OR Redmond OR Everett OR Kent OR Renton OR Bothell OR Tacoma OR Washington)')]
def regional(pair):
    region,q=pair
    _,items=collect((region,q))
    return [dict(a,region=region,summary='Discovery lead only; verify employer, posting date, salary, defense affiliation and application on the original site.') for a in items]
queries.pop('Career Opportunities')
queries.pop('Restaurant of the Week')
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    jobs=list(pool.map(regional,[(region,roles+' '+location+' hiring jobs') for region,location in regions]))
    sections=dict(pool.map(collect,queries.items()))
    dining=list(pool.map(regional,[('Colorado Springs','"Colorado Springs" (Japanese OR Korean OR Vietnamese OR Taiwanese OR omakase) restaurant'),('Denver metro','Denver (omakase OR Japanese OR Korean OR Taiwanese OR Asian) restaurant')]))
sections={'Career Opportunities':[a for group in jobs for a in group] or old.get('sections',{}).get('Career Opportunities',[]),'Restaurants of the Week':[dict(a,summary='Dining discovery lead; cuisine, menu and standout details require verification.') for group in dining for a in group[:1]] or old.get('sections',{}).get('Restaurants of the Week',[]),**sections}
if not any(sections.values()): raise SystemExit('No feeds available; retaining previous edition')
p.parent.mkdir(parents=True,exist_ok=True)
p.write_text(json.dumps({'updated':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sections':sections},indent=2,ensure_ascii=False))
