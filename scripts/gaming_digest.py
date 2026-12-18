"""Dated gaming updates are ranked separately from general technical headlines."""
import datetime as dt
import html
import re
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

GAMES=('Fortnite','Roblox','Deadlock','Counter-Strike 2','Rocket League','Geometry Dash')
TRACKING={'utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'}

def stamp(record):
    raw=record.get('date') or record.get('published') or ''
    try: value=dt.datetime.fromisoformat(raw.replace('Z','+00:00'))
    except (ValueError,AttributeError):
        try: value=parsedate_to_datetime(raw)
        except (ValueError,TypeError,OverflowError): return None
    if not value:return None
    return value if value.tzinfo else value.replace(tzinfo=dt.timezone.utc)

def canonical(url):
    try:
        p=urlsplit(url)
        if p.scheme!='https' or not p.hostname or p.username or p.password:return ''
        return urlunsplit((p.scheme,p.netloc.lower(),p.path.rstrip('/'),urlencode([(k,v) for k,v in parse_qsl(p.query,keep_blank_values=True) if k.lower() not in TRACKING]),''))
    except (TypeError,ValueError):return ''

def clean(value):
    value=re.sub(r'<[^>]+>|\[/?(?:h[1-6]|b|i|u|list|\*|url(?:=[^\]]+)?|img|quote)[^\]]*\]',' ',str(value or ''),flags=re.I)
    return ' '.join(html.unescape(value).split())

def gaming_excerpt(record):
    # Publisher-provided text only; avoid a second copy of the headline.
    title=clean(record.get('title')).lower()
    for value in (record.get('summary'),record.get('description')):
        phrase=clean(value)
        if len(phrase.split())<7 or phrase.lower()==title or re.match(r'^(open|read|view) (the )?(official|original|full)',phrase,re.I): continue
        if title and phrase.lower().startswith(title):phrase=phrase[len(title):].lstrip(' :.-')
        from summarize import useful
        if not useful(phrase,record):continue
        words=phrase.split()
        return ' '.join(words[:25])+('…' if len(words)>25 else '')
    return ''

def select_gaming_updates(fresh,previous=(),now=None,per_game=6):
    now=now or dt.datetime.now(dt.timezone.utc)
    entries={}
    for row in [*previous,*fresh]:
        if row.get('game') not in GAMES or not clean(row.get('title')):continue
        url=canonical(row.get('url'))
        when=stamp(row)
        if not url or not when or when>now+dt.timedelta(days=1):continue
        summary=gaming_excerpt(row)
        entry={k:row[k] for k in ('title','url','source','game') if k in row}
        entry['date']=when.isoformat()
        if summary:
            entry['summary']=summary
            if row.get('summaryType')=='Reviewed official announcement':entry['summaryType']=row['summaryType']
            else:entry['summaryType']='Publisher description'
        if url not in entries or summary or not entries[url].get('summary'):entries[url]=entry
    by_game={game:[] for game in GAMES}
    seen=set()
    for row in sorted(entries.values(),key=lambda a:(bool(a.get("summary")),stamp(a)),reverse=True):
        key=(row['game'],re.sub(r'\W+',' ',clean(row['title']).lower()).strip(),stamp(row).date())
        if key in seen:continue
        seen.add(key);by_game[row['game']].append(row)
    selected=[]
    for rows in by_game.values():
        recent=[a for a in rows if now-stamp(a)<=dt.timedelta(days=90)]
        # Infrequently updated titles may have older official posts; keep dates visible.
        selected.extend((recent[:per_game] if recent else rows[:2]))
    return sorted(selected,key=lambda a:stamp(a),reverse=True)
