"""Small, dated news digest for the speedcubing practice lab."""
import datetime as dt
import re
import urllib.request
import xml.etree.ElementTree as ET

from gaming_digest import canonical, clean, stamp

FEED = 'https://www.speedcubersdigest.com/feed'
PUBLISHER = "Speedcuber's Digest"
NON_NEWS = re.compile(r'\b(?:podcast|member exclusive|spotlight ep\.?|episode \d+)\b', re.I)

def parse_digest_feed(raw):
    rows = []
    for item in ET.fromstring(raw).findall('./channel/item'):
        title = clean(item.findtext('title'))
        if not title or NON_NEWS.search(title):
            continue
        rows.append(dict(title=title, url=item.findtext('link'), source=PUBLISHER,
                         date=item.findtext('pubDate'), summary=clean(item.findtext('description'))))
    return rows

def direct_cubing_news():
    try:
        request = urllib.request.Request(FEED, headers={'User-Agent': 'Mozilla/5.0 SolafliyTimes'})
        with urllib.request.urlopen(request, timeout=12) as response:
            return parse_digest_feed(response.read(2_000_000))
    except Exception as exc:
        print('Speedcuber\'s Digest:', type(exc).__name__)
        return []

def select_cubing_updates(fresh, previous=(), reviewed=(), now=None):
    now = now or dt.datetime.now(dt.timezone.utc)
    rows = {}
    for article in [*reviewed, *previous, *fresh]:
        title = clean(article.get('title'))
        url, when = canonical(article.get('url')), stamp(article)
        if not title or NON_NEWS.search(title) or not url or not when:
            continue
        if when > now + dt.timedelta(hours=12) or now - when > dt.timedelta(days=60):
            continue
        summary = clean(article.get('summary') or article.get('description'))
        if summary.lower().startswith(('open the original','read the original')) or summary == title:
            summary = ''
        words = summary.split()
        summary = ' '.join(words[:25]) + ('…' if len(words) > 25 else '')
        row = dict(title=title, url=article['url'], source=article.get('source') or 'Publisher',
                   date=when.isoformat(), summary=summary)
        if url not in rows or summary or not rows[url]['summary']:
            rows[url] = row
    # Keep the most recent distinct reports, including reviewed/previous items
    # if the publisher feeds are temporarily unavailable.
    seen, result = set(), []
    for row in sorted(rows.values(), key=stamp, reverse=True):
        key = re.sub(r'[^a-z0-9]', '', row['title'].lower().removesuffix(' - '+row['source'].lower()))
        if key in seen:
            continue
        seen.add(key)
        result.append(row)
        if len(result) == 3:
            break
    # Where a similarly recent independent source exists, reserve one slot for it.
    if len(result)==3 and len({r['source'] for r in result})==1:
        source=result[0]['source']
        for row in sorted(rows.values(),key=stamp,reverse=True):
            if row['source']!=source and now-stamp(row)<=dt.timedelta(days=14) and re.sub(r'[^a-z0-9]', '', row['title'].lower().removesuffix(' - '+row['source'].lower())) not in seen:
                result[-1]=row
                break
    return sorted(result,key=stamp,reverse=True)
