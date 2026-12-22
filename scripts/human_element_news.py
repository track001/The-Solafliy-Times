"""Dated, source-linked public editorial readings; no personal data is collected."""
import concurrent.futures
import datetime as dt
import re
import urllib.request
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
from gaming_digest import canonical, clean, stamp

FEEDS = (
    ('Greater Good Science Center', 'https://greatergood.berkeley.edu/site/rss/articles', 'greatergood.berkeley.edu'),
    ('Psyche', 'https://psyche.co/feed', 'psyche.co'),
)
RELEVANT = re.compile(r'\b(relationships?|couples?|partners?|friendships?|communicat\w*|empath\w*|compassion|kindness|connection|attachment|love|emotions?|feeling[s]?|stress|well.being|resilien\w*|self.worth|attention|ADHD|gratitude|meaningful|mental health|lonel\w*|listen\w*|conflict|trust|forgive\w*|perspective|mindful\w*|psycholog\w*)\b', re.I)
def parse_feed(raw, source, domain):
    root=ET.fromstring(raw)
    rows=[]
    for entry in root.findall('./channel/item')+root.findall('{*}entry'):
        def find(*names):
            for name in names:
                value=entry.findtext(name) or entry.findtext('{*}'+name)
                if value: return value
            return ''
        link=find('link')
        if not link:
            for el in entry.findall('{*}link'):
                if el.get('rel','alternate')=='alternate' and el.get('href'):
                    link=el.get('href');break
        url=canonical(link)
        if not url or urlsplit(url).hostname not in (domain,'www.'+domain):continue
        title=clean(find('title'))
        if not title:continue
        rows.append(dict(title=title,url=url,source=source,date=find('pubDate','published','updated','date'),description=clean(find('description','summary'))))
    return rows

def fetch_feed(feed):
    source,url,domain=feed
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 SolafliyTimes'})
        with urllib.request.urlopen(req,timeout=15) as response:
            rows=parse_feed(response.read(2_000_000),source,domain)
        print('Human Element',source,':',len(rows),'publisher candidates')
        return rows
    except Exception as exc:
        print('Human Element',source,'unavailable:',type(exc).__name__)
        return []

def select_readings(fresh,previous=(),now=None,limit=8):
    now=now or dt.datetime.now(dt.timezone.utc)
    entries={}
    for row in [*previous,*fresh]:
        title=clean(row.get('title'))
        url=canonical(row.get('url'))
        when=stamp(row)
        summary=clean(row.get('description') or row.get('summary'))
        if not title or not url or not when or not RELEVANT.search(title+' '+summary[:400]): continue
        if when>now+dt.timedelta(hours=12) or now-when>dt.timedelta(days=60):continue
        words=summary.split()
        # Do not copy entire articles into public feed assets.
        excerpt=' '.join(words[:24])+('…' if len(words)>24 else '')
        entries[url]=dict(title=title,url=url,source=row.get('source') or 'Publisher',date=when.isoformat(),description=excerpt,summary=excerpt,summaryType='Publisher description' if excerpt else 'Source link')
    ordered=sorted(entries.values(),key=stamp,reverse=True)
    # Prefer breadth of sources, then date. Respect caps without discarding a useful single-publisher feed.
    result=[];seen=set();used=set()
    for unique in (True,False):
        for row in ordered:
            key=re.sub(r'\W+',' ',row['title'].lower()).strip()
            if row['url'] in seen or key in used or (unique and any(r['source']==row['source'] for r in result)):continue
            result.append(row);seen.add(row['url']);used.add(key)
            if len(result)>=limit:return result
    return result

def collect_human(fallback,previous=()):
    with concurrent.futures.ThreadPoolExecutor(max_workers=len(FEEDS)) as pool:
        direct=[row for group in pool.map(fetch_feed,FEEDS) for row in group]
    selected=select_readings([*direct,*[r for r in fallback if re.search(r'greater good|psyche|the conversation|american psychological association',r.get('source',''),re.I)]],previous)
    print('Human Element selected:',len(selected),'dated readings from',len({x['source'] for x in selected}),'sources')
    return selected
