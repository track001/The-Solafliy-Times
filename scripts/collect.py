import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET, datetime, concurrent.futures, html, re
from pathlib import Path
p=Path('public/data/edition.json')
old=json.loads(p.read_text()) if p.exists() else {}
from zoneinfo import ZoneInfo
today=datetime.datetime.now(ZoneInfo('America/Denver')).date()
def period(value, weekly=False):
    try:
        dt=datetime.datetime.fromisoformat(value.replace('Z','+00:00')).astimezone(ZoneInfo('America/Denver')).date()
        return tuple(dt.isocalendar()[:2]) if weekly else dt
    except (ValueError,TypeError,AttributeError): return None
career_due=period(old.get('careerFeed',{}).get('updated'))!=today
dining_due=period(old.get('diningUpdated'),True)!=tuple(today.isocalendar()[:2])
queries={'Chess':'chess tournament grandmaster chess.com','Quantitative Finance':'Jane Street quantitative finance probability research','Speedcubing':'WCA speedcubing Rubiks cube records algorithms','Digital Signal Processing':'digital signal processing research filters FPGA','Electrical Engineering':'electrical engineering embedded hardware IEEE','Career Opportunities':'entry level electrical engineer signal processing Colorado Seattle jobs','The Human Element':'psychology emotional intelligence communication Greater Good Psyche Substack','Competition Climbing':'competition climbing USA Climbing Colorado events','Restaurant of the Week':'omakase Japanese restaurant Denver Colorado Springs'}
def collect(pair):
    name,q=pair
    url='https://news.google.com/rss/search?'+urllib.parse.urlencode({'q':q+' when:30d','hl':'en-US','gl':'US','ceid':'US:en'})
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'SolafliyTimes/1.0'})
        with urllib.request.urlopen(req,timeout=25) as r: root=ET.fromstring(r.read())
        items=[]
        for item in root.findall('./channel/item')[:25]:
            title=item.findtext('title','')
            link=item.findtext('link','')
            if not link.startswith('https://'): continue
            items.append({'title':title,'url':link,'source':item.findtext('source','Google News'),'date':item.findtext('pubDate',''),'description':item.findtext('description',''),'summary':''})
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
    jobs=list(pool.map(regional,[(region,roles+' '+location+' hiring jobs') for region,location in regions])) if career_due else []
    sections=dict(pool.map(collect,queries.items()))
    dining=list(pool.map(regional,[('Colorado Springs','"Colorado Springs" (Japanese OR Korean OR Vietnamese OR Taiwanese OR omakase) restaurant'),('Denver metro','Denver (omakase OR Japanese OR Korean OR Taiwanese OR Asian) restaurant')])) if dining_due else []
sections={'Career Opportunities':[a for group in jobs for a in group] or old.get('sections',{}).get('Career Opportunities',[]),'Restaurants of the Week':[dict(a,summary='Dining discovery lead; cuisine, menu and standout details require verification.') for group in dining for a in group[:1]] or old.get('sections',{}).get('Restaurants of the Week',[]),**sections}
if not any(sections.values()): raise SystemExit('No feeds available; retaining previous edition')

# Official statewide tournament calendar; retain last successful snapshot on failure.
from html.parser import HTMLParser
class ChessTable(HTMLParser):
    def __init__(self):
        super().__init__(); self.rows=[]; self.row=None; self.cell=None; self.links=[]
    def handle_starttag(self,tag,attrs):
        if tag=='tr': self.row=[]; self.links=[]
        if tag=='td' and self.row is not None: self.cell=[]
        if tag=='a' and self.row is not None:
            href=dict(attrs).get('href','')
            if href: self.links.append(href)
    def handle_data(self,data):
        if self.cell is not None: self.cell.append(data)
    def handle_endtag(self,tag):
        if tag=='td' and self.cell is not None:
            self.row.append(' '.join(' '.join(self.cell).split())); self.cell=None
        if tag=='tr' and self.row is not None:
            self.rows.append((self.row,self.links)); self.row=None
def chess_calendar():
    url='https://coloradochess.com/tournaments/view-upcoming/'
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 SolafliyTimes'})
        with urllib.request.urlopen(req,timeout=30) as response: raw=response.read().decode('utf-8','replace')
        parser=ChessTable(); parser.feed(raw)
        events=[]
        for cells,links in parser.rows:
            if len(cells)<4: continue
            title,kind,dates,city=cells[:4]
            match=re.fullmatch(r'([A-Za-z]+)\s+(\d{1,2})(?:\s*[-–—]\s*(?:([A-Za-z]+)\s+)?(\d{1,2}))?,\s*(\d{4})',dates)
            if not match: continue
            month,day,endmonth,endday,year=match.groups()
            start=datetime.datetime.strptime(f'{month} {day} {year}','%B %d %Y').date()
            end=datetime.datetime.strptime(f'{endmonth or month} {endday or day} {year}','%B %d %Y').date()
            recurring=bool(re.search(r'Quick Quad Mondays|Balanced Rook Blitz|DCC .*Tuesdays|Thursday Casual',title,re.I)) and end>start
            link=next((urllib.parse.urljoin(url,h) for h in links if re.search(r'[?&]id=\d+',h)),url)
            events.append(dict(title=title,city=city,start=start.isoformat(),end=end.isoformat(),recurring=recurring,url=link))
        if not events: raise ValueError('No tournament rows parsed')
        return dict(events=events,updated=datetime.datetime.now(datetime.timezone.utc).isoformat(),stale=False)
    except Exception as e:
        print('Chess calendar:',e)
        return dict(old.get('chessCalendar',{}),stale=True)


def career_feed():
    boards=[('Greenhouse','andurilindustries','Anduril'),('Greenhouse','spacex','SpaceX'),('Greenhouse','rocketlab','Rocket Lab'),('Greenhouse','vast','Vast'),('Greenhouse','astranis','Astranis'),('Greenhouse','sierraware','Sierra Space'),('Greenhouse','palantir','Palantir'),('Lever','ispace','ispace'),('Lever','orbitfab','Orbit Fab'),('Lever','cesiumastro','CesiumAstro'),('Lever','shieldai','Shield AI'),('Lever','capellaspace','Capella Space'),('Greenhouse','impulsespace','Impulse Space'),('Greenhouse','blueorigin','Blue Origin'),('Greenhouse','redwire','Redwire'),('Greenhouse','trueanomaly','True Anomaly'),('Greenhouse','k2space','K2 Space')]

    boards += [('Ashby','apex-technology-inc','Apex'),('Ashby','crusoe','Crusoe'),('Ashby','katalyst-space-technologies','Katalyst Space Technologies'),('Ashby','leolabs','LeoLabs'),('Greenhouse','formenergy','Form Energy'),('Greenhouse','ionq','IonQ'),('Greenhouse','nuro','Nuro'),('Greenhouse','agilityrobotics','Agility Robotics'),('Greenhouse','boom','Boom Supersonic'),('Greenhouse','lunaroutpost','Lunar Outpost'),('Lever','lunaroutpost','Lunar Outpost'),('Lever','ursa-major','Ursa Major'),('Greenhouse','ursamajor','Ursa Major'),('Greenhouse','flightsafety','FlightSafety'),('Ashby','helion','Helion'),('Greenhouse','helionenergy','Helion'),('Ashby','stoke-space','Stoke Space'),('Greenhouse','stokespace','Stoke Space'),('Greenhouse','impossiblemetals','Impossible Metals'),('Greenhouse','quantinuum','Quantinuum'),('Lever','quantinuum','Quantinuum'),('Greenhouse','crusoe','Crusoe')]
    profiles={'Anduril':'Defense technology and autonomous systems.','SpaceX':'Launch vehicles, spacecraft and satellite communications.','Rocket Lab':'Launch services and spacecraft systems.','Vast':'Commercial space stations and spacecraft.','Astranis':'Communications satellites.','Sierra Space':'Space transportation and infrastructure.','Palantir':'Data integration and analytics software.','ispace':'Lunar transportation and exploration.','Orbit Fab':'In-space refueling infrastructure.','CesiumAstro':'Space communications and phased-array systems.','Shield AI':'Autonomous aircraft and defense software.','Capella Space':'Radar satellite imagery.','Impulse Space':'In-space transportation.','Blue Origin':'Launch vehicles and space systems.','Redwire':'Space infrastructure and components.','True Anomaly':'Space security and spacecraft systems.','K2 Space':'Satellite platforms.'}
    def requirements(raw,j):
        blocks=re.split(r'</(?:li|p|h[1-6])>|<br\s*/?>|\n',html.unescape(raw),flags=re.I)
        blocks += [html.unescape(x.get('content','')) for x in j.get('lists',[]) if re.search(r'qualifications|requirements|what you',x.get('text',''),re.I)]
        result=[]
        rules=[(r'\b(bachelor|BS|B\.S\.|master|MS|M\.S\.)\b','Degree background'),(r'\b(\d+\+?\s*(?:[-–]\s*\d+)?\s+years?)\b','Experience'),(r'\b(Python|MATLAB|C\+\+|Verilog|VHDL|SystemVerilog|FPGA|Altium|KiCad|SPICE|LabVIEW|Simulink|PCB|RF|DSP|embedded|oscilloscope|soldering)\b','Technical skills'),(r'\b(clearance|ITAR|U\.S\. citizen|US citizenship)\b','Eligibility')]
        for pattern,label in rules:
            vals=[]
            for block in blocks:
                clean=re.sub(r'<[^>]+>',' ',block)
                if label=='Degree background' and not re.search(r'degree|engineering|science',clean,re.I): continue
                if label=='Experience' and not re.search(r'experience',clean,re.I): continue
                for m in re.finditer(pattern,clean,re.I):
                    v=m.group(0)
                    if v.lower() not in [x.lower() for x in vals]: vals.append(v)
            if vals: result.append(label+': '+', '.join(vals[:6]))
        return result
    def fetch(url):
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SolafliyTimes/1.0'}),timeout=15) as response: return json.load(response)
    def board(spec):
        site,slug,company=spec
        try:
            data=fetch(f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true' if site=='Greenhouse' else f'https://api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true' if site=='Ashby' else f'https://api.lever.co/v0/postings/{slug}?mode=json')
            rows=data.get('jobs',[]) if isinstance(data,dict) else data
            out=[]
            for j in rows:
                if j.get('isListed') is False: continue
                title=j.get('title') or j.get('text','')
                loc=(j.get('location') or {}).get('name','') if site=='Greenhouse' else j.get('location','') if site=='Ashby' else j.get('categories',{}).get('location','')
                url=j.get('absolute_url') or j.get('hostedUrl') or j.get('jobUrl','')
                if not url.startswith('https://'): continue
                if not re.search(r'electrical|signal processing|\bDSP\b|\bFPGA\b|embedded|hardware|radio frequency|\bRF\b|avionics|electronics|controls|instrumentation|test engineer|systems engineer|firmware|integration engineer|power engineer',title,re.I): continue
                if re.search(r'\b(senior|sr\.?|staff|principal|lead|manager|director|chief|III|IV|intern)\b',title,re.I): continue
                desc=html.unescape(re.sub(r'<[^>]+>',' ',html.unescape(j.get('content') or j.get('descriptionPlain') or j.get('descriptionHtml') or '')))
                early=bool(re.search(r'new grad|entry.level|early career|associate|engineer I\b|junior|2027|0\s*[-–]\s*2 years|1\s*[-–]\s*3 years',title+' '+desc,re.I))
                if not early:
                    if re.search(r'\b(?:[4-9]|[1-9][0-9])\+?\s+years?\b',desc,re.I): continue
                    if not re.search(r'\b(?:engineer I|engineer II|associate|junior|graduate)\b|\b[0-3]\+?\s+years?\b',title+' '+desc,re.I): continue
                co=bool(re.search(r'Colorado|\bCO\b|Denver|Boulder|Broomfield|Longmont|Centennial|Littleton|Aurora|Lafayette|Louisville|Westminster|Fort Collins',loc,re.I))
                wa=bool(re.search(r'Washington|\bWA\b|Seattle|Redmond|Bellevue|Kent|Everett|Renton|Bothell|Tacoma',loc,re.I))
                if not (co or wa): continue
                mode=j.get('workplaceType') or next((m for m in ['Hybrid','Remote','On-site'] if re.search(r'\b'+m+r'\b',loc,re.I)),None)
                mode={'onsite':'On-site','hybrid':'Hybrid','remote':'Remote'}.get(str(mode).lower(),mode or 'Not specified')
                pay=j.get('salaryRange') or {}
                salary='Not shared'
                if pay.get('min') is not None and pay.get('max') is not None: salary=f"{pay.get('currency','USD')} {pay['min']:,}–{pay['max']:,} ({pay.get('interval','period not specified')})"
                else:
                    match=re.search(r'\$\s*\d[\d,]*(?:\.\d+)?\s*(?:[-–—]|to)\s*\$\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:per year|annually|/year|per hour|/hr))?',desc,re.I)
                    if match: salary=match.group(0)
                score=(100 if co else 0)+(30 if re.search('Colorado Springs',loc,re.I) else 0)+(20 if re.search(r'DSP|signal processing|FPGA|electrical',title,re.I) else 10)
                out.append(dict(title=title,company=company,location=loc,workplace=mode,salary=re.sub(r'\s*[–—]\s*',' to ',salary),source=site,url=url,score=score,state='Colorado' if co else 'Washington',requirements=requirements(j.get('content') or j.get('descriptionPlain') or j.get('descriptionHtml') or '',j),companyDescription=profiles.get(company,''),glassdoor=None))
            return True,out
        except Exception as e:
            print('Career board',company,str(e)); return False,[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: results=list(pool.map(board,boards))
    jobs={j['url']:j for ok,items in results for j in items}
    def diverse(state):
        ranked=sorted((x for x in jobs.values() if x['state']==state),key=lambda j:(-j['score'],j['company'],j['title']))
        selected=[]; seen=set()
        for j in ranked:
            if j['company'] not in seen:
                selected.append(j); seen.add(j['company'])
            if len(selected)==5: return selected
        for j in ranked:
            if j not in selected and sum(x['company']==j['company'] for x in selected)<2: selected.append(j)
            if len(selected)==5: break
        return selected
    return dict(jobs=[j for state in ['Colorado','Washington'] for j in diverse(state)],checked=sum(ok for ok,_ in results),total=len(boards),updated=datetime.datetime.now(datetime.timezone.utc).isoformat())

def cubing_news():
    from email.utils import parsedate_to_datetime
    topics=['speedcubing OR speedcubers OR "Rubik\'s Cube"','"World Cube Association" OR "cubing world record"','"speedcubing" (competition OR algorithm OR tutorial)']
    found={}
    for q in topics:
        try:
            url='https://news.google.com/rss/search?'+urllib.parse.urlencode({'q':q+' when:60d','hl':'en-US','gl':'US','ceid':'US:en'})
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=15) as response: root=ET.fromstring(response.read())
            for item in root.findall('./channel/item')[:15]:
                title=item.findtext('title',''); link=item.findtext('link',''); source=item.findtext('source','Google News')
                if not link.startswith('https://') or not re.search(r'cubing|cuber|rubik|cube association|cube world record',title,re.I): continue
                key=re.sub(r'[^a-z0-9]','',title.lower().removesuffix(' - '+source.lower()))
                found[key]=dict(title=title,url=link,source=source,date=item.findtext('pubDate',''),summary='Open the original article for details.')
        except Exception as e: print('Cubing news:',e)
    def stamp(a):
        try: return parsedate_to_datetime(a['date']).timestamp()
        except Exception: return 0
    return sorted(found.values(),key=stamp,reverse=True)[:5] or old.get('sections',{}).get('Speedcubing',[])[:5]
sections['Speedcubing']=cubing_news()

def quant_news():
    from email.utils import parsedate_to_datetime
    topics=['"quantitative trading" OR "systematic investing" OR "market microstructure"','"quantitative finance" OR "algorithmic trading" OR "statistical arbitrage"','"Jane Street" OR "Optiver" OR "quantitative research"']
    found={}
    for q in topics:
        _,items=collect(('Quantitative Finance',q))
        for a in items:
            if re.search(r'quant|trading|market microstructure|Jane Street|Optiver|systematic invest|arbitrage',a['title'],re.I):
                found[a['title'].lower()]=a
    def stamp(a):
        try: return parsedate_to_datetime(a['date']).timestamp()
        except Exception: return 0
    return sorted(found.values(),key=stamp,reverse=True)[:5]
sections['Quantitative Finance']=quant_news()

def dsp_news():
    # Prefer source abstracts over headlines; retain previous readable stories on empty days.
    found={}
    try:
        with urllib.request.urlopen('https://rss.arxiv.org/rss/eess.SP',timeout=20) as response: root=ET.fromstring(response.read())
        for item in root.findall('./channel/item')[:60]:
            title=item.findtext('title',''); link=item.findtext('link','')
            if not link.startswith('https://arxiv.org/abs/'): continue
            raw=html.unescape(re.sub(r'<[^>]+>',' ',item.findtext('description','')))
            if 'Abstract:' not in raw: continue
            abstract=' '.join(raw.split('Abstract:',1)[1].split())
            sentences=re.split(r'(?<=[.!?])\s+(?=[A-Z])',abstract)
            if len(sentences)<3 or len(abstract)<250: continue
            method=next((s for s in sentences if re.search(r'\b(propose|introduce|develop|method|framework|algorithm|approach)\b',s,re.I)),sentences[1])
            result=next((s for s in reversed(sentences) if re.search(r'\b(results|show|demonstrate|achieve|outperform|improve|reduce)\b',s,re.I) and s!=method),None)
            if not result: continue
            context=next((s for s in sentences if s not in (method,result)),None)
            if not context: continue
            # Extract short source passages, not generated claims.
            def short(s): return ' '.join(s.split()[:22])+('…' if len(s.split())>22 else '')
            found[link]=dict(title=title,url=link,source='arXiv · Preprint',date=item.findtext('pubDate',''),summary='Abstract-based highlights; findings are author-reported, not independently validated.',bullets=['Problem / context: '+short(context),'Method: '+short(method),'Reported result: '+short(result)],summaryType='Extractive abstract highlights')
    except Exception as e: print('DSP research feed:',e)
    for a in old.get('sections',{}).get('Digital Signal Processing',[]):
        if len(a.get('bullets',[]))>=3 and a.get('summaryType')=='Extractive abstract highlights': found.setdefault(a['url'],a)
    return list(found.values())[:5]
dsp_lanes={
 'Research':'(site:signalprocessingsociety.org OR site:ieeexplore.ieee.org OR site:arxiv.org) ("signal processing" OR "digital filters" OR "spectral estimation")',
 'Applied DSP':'(site:dsprelated.com OR site:mathworks.com OR site:allaboutcircuits.com OR site:pythonspeed.com) ("signal processing" OR FFT OR "digital filter" OR "sample rate")',
 'Hardware & FPGA':'(site:analog.com OR site:ti.com OR site:amd.com OR site:embedded.com) ("signal processing" OR "DSP" OR "FPGA filter" OR "software defined radio")',
 'Industry developments':'(site:spectrum.ieee.org OR site:microwavejournal.com OR site:signalprocessingsociety.org OR site:gnuradio.org) ("signal processing" OR radar OR "software defined radio" OR beamforming)'
}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    dsp_groups=list(pool.map(collect,[(lane,q) for lane,q in dsp_lanes.items()]))
dsp_combined={}
for a in dsp_news(): dsp_combined[a['url']]=dict(a,lane='Research')
for lane,articles in dsp_groups:
    for a in articles[:12]: dsp_combined.setdefault(a['url'],dict(a,lane=lane))
for a in old.get('sections',{}).get('Digital Signal Processing',[]):
    if a.get('lane'): dsp_combined.setdefault(a['url'],a)
sections['Digital Signal Processing']=list(dsp_combined.values())[:60]

game_queries={'Fortnite':'Fortnite (update OR patch OR event OR season)','Roblox':'Roblox (update OR event OR platform)','Rocket League':'"Rocket League" (season OR update OR event)'}
def steam_game_news(name,appid):
    out=[]
    try:
        url='https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?'+urllib.parse.urlencode({'appid':appid,'count':20,'maxlength':0,'feeds':'steam_community_announcements'})
        req=urllib.request.Request(url,headers={'User-Agent':'SolafliyTimes/1.0'})
        with urllib.request.urlopen(req,timeout=15) as response:
            data=json.load(response)
        for item in data.get('appnews',{}).get('newsitems',[]):
            if item.get('feedname')!='steam_community_announcements': continue
            link=item.get('url','')
            if not link.startswith('https://'): continue
            out.append(dict(title=item['title'],url=link,source='Steam · Official announcements',date=datetime.datetime.fromtimestamp(item['date'],datetime.timezone.utc).isoformat(),game=name,summary='Open official announcement for details.'))
    except Exception as e: print(name,'Steam feed unavailable:',type(e).__name__)
    # Retain only previously collected official entries, not unrelated publisher news.
    for item in old.get('sections',{}).get('Gaming',[]):
        if item.get('game')==name and item.get('source')=='Steam · Official announcements': out.append(item)
    return list({a['url']:a for a in reversed(out)}.values())[::-1][:15]
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    gaming=dict(pool.map(collect,game_queries.items()))
sections['Gaming']=[dict(a,game=name) for name,articles in gaming.items() for a in articles]
for name,appid in [('Deadlock',1422450),('Geometry Dash',322170)]:
    sections['Gaming'].extend(steam_game_news(name,appid))
    print(name,'official announcements:',sum(a.get('game')==name for a in sections['Gaming']))
# Climbing editorial lanes: elite performance, culture and local community.
climb_queries={
 'Elite ascents':'(site:8a.nu OR site:climbing.com OR site:ukclimbing.com OR site:gripped.com) (V18 OR V17 OR V16 OR "9A" OR "8C+" OR "9c" OR "9b+" OR "first ascent" OR flash)',
 'Competition highlights':'(site:8a.nu OR site:usaclimbing.org OR site:worldclimbing.com OR site:climbing.com) (world cup OR championship OR finals OR record)',
 'Culture & industry':'(site:climbingbusinessjournal.com OR site:climbing.com OR site:8a.nu OR ClimbingNoise OR "Impact Driver podcast") (climbing OR bouldering)',
 'Colorado community':'(climbing OR bouldering) ("South Platte" OR "Front Range" OR "Colorado Springs" OR Boulder OR Denver) (festival OR cleanup OR stewardship OR screening OR competition OR closure)',
 'Films & podcasts':'("Reel Rock" OR "Impact Driver" OR ClimbingNoise) (climbing OR bouldering)'
}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    lanes=dict(pool.map(collect,climb_queries.items()))
climb={}
for lane,articles in lanes.items():
    for a in articles:
        climb.setdefault(a['url'],dict(a,lane=lane))
for a in old.get('sections',{}).get('Competition Climbing',[]):
    if a.get('lane'): climb.setdefault(a['url'],a)
sections['Competition Climbing']=list(climb.values())[:100]
ee_queries=['(site:spectrum.ieee.org OR site:allaboutcircuits.com OR site:embedded.com) (FPGA OR embedded OR electronics OR semiconductor)','(site:analog.com OR site:ti.com OR site:amd.com) (signal processing OR power electronics OR FPGA)','(electrical engineering OR electronics) (hardware design OR RF OR microcontroller OR instrumentation OR PCB)']
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    ee_groups=list(pool.map(collect,[('Electrical Engineering',q) for q in ee_queries]))
ee={}
for _,articles in ee_groups:
    for a in articles: ee.setdefault(a['title'].lower(),a)
for a in sections.get('Electrical Engineering',[]): ee.setdefault(a['title'].lower(),a)
sections['Electrical Engineering']=list(ee.values())[:50]
ai_queries={"Breakthroughs":"(site:openai.com OR site:anthropic.com OR site:deepmind.google OR site:ai.meta.com OR site:mistral.ai OR site:arxiv.org) (AI OR model OR reasoning OR multimodal) (release OR research OR benchmark OR capability)","Risks & alerts":"(site:cisa.gov OR site:nist.gov OR site:owasp.org OR site:aisi.gov.uk OR site:anthropic.com) (AI OR LLM) (vulnerability OR prompt injection OR safety OR advisory OR evaluation)","Leadership & benchmarks":"(site:artificialanalysis.ai OR site:lmarena.ai OR site:epoch.ai OR site:metr.org) (model OR benchmark OR evaluation OR ranking)","Barriers & priorities":"(AI OR LLM) (inference cost OR compute OR hallucination OR energy OR reliability OR regulation OR data center) (site:ieee.org OR site:arxiv.org OR site:epoch.ai OR site:reuters.com)"}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    ai_groups=dict(pool.map(collect,ai_queries.items()))
ai_stories={}
for lane,articles in ai_groups.items():
    for a in articles:
        ai_stories.setdefault(a['url'],dict(a,lane=lane))
for a in old.get('sections',{}).get('AI & Emerging Technology',[]):
    if a.get('lane'): ai_stories.setdefault(a['url'],a)
sections['AI & Emerging Technology']=list(ai_stories.values())[:100]

def briefing_pick(items, category, limit=5):
    import re
    from datetime import datetime, timezone
    from email.utils import parsedate_to_datetime
    routine = r'\b(patch notes|changelog|release notes|hotfix|bug fixes|maintenance update|weekly update|minor update|driver update)\b'
    impact = r'\b(exploited|zero.day|breach|ransomware|critical|emergency|outage|recall|contract award|awarded|launch|mission|breakthrough|first ascent|world record|championship|major release|regulation|sanction|deadline|vulnerability|exploit|acquisition|benchmark|research|study|demonstrat\w*|architecture|prototype)\b'
    topics = r'\b(fpga|asic|dsp|signal processing|embedded|radar|rf|semiconductor|hardware|market microstructure|quantitative|low.latency|electrical engineering|chess|speedcubing|climbing|bouldering|artificial intelligence|llm)\b'
    ranked=[]
    seen=[]
    for a in items:
        title=a.get('title','')
        if not title: continue
        body=title+' '+str(a.get('summary',''))[:500]
        if re.search(routine,title,re.I) and not re.search(r'\b(exploited|zero.day|critical|security advisory|emergency)\b',title,re.I): continue
        raw=a.get('published') or a.get('date') or ''
        try:
            stamp=datetime.fromisoformat(raw.replace('Z','+00:00'))
        except Exception:
            try: stamp=parsedate_to_datetime(raw)
            except Exception: continue
        if stamp.tzinfo is None: stamp=stamp.replace(tzinfo=timezone.utc)
        age=(datetime.now(timezone.utc)-stamp).total_seconds()/86400
        if age>14 or age < -1: continue
        hits=len(re.findall(impact,title,re.I))
        relevance=len(re.findall(topics,title,re.I))
        research='arxiv' in str(a.get('source','')).lower()
        score=hits*4+relevance*3+min(2,len(re.findall(topics,body,re.I)))+ (2 if research else 0)
        if score<5: continue
        ranked.append((score,stamp,a,research))
    out=[]
    papers=0
    for score,stamp,a,research in sorted(ranked,key=lambda x:(x[0],x[1]),reverse=True):
        words=set(re.findall(r'[a-z0-9]{3,}',a['title'].lower()))
        if any(len(words & prior)/max(1,len(words | prior))>=.55 for prior in seen): continue
        if research and papers>=2: continue
        seen.append(words);out.append(a);papers+=int(research)
        if len(out)>=limit: break
    return out


sections={k:briefing_pick(v,k) if k not in ('Restaurants of the Week','The Human Element','Daily Games') and isinstance(v,list) else v for k,v in sections.items()}
from summarize import enrich_sections
sections=enrich_sections(sections,old)
p.parent.mkdir(parents=True,exist_ok=True)
career=old.get('careerFeed',{})
if career_due:
    fresh=career_feed()
    if fresh.get('checked',0)>0 and fresh.get('jobs'):
        career=fresh
    elif not career:
        career=fresh
dining_updated=old.get('diningUpdated')
if dining_due and any(dining):
    dining_updated=datetime.datetime.now(datetime.timezone.utc).isoformat()
p.write_text(json.dumps({'diningUpdated':dining_updated,'updated':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sections':sections,'chessCalendar':chess_calendar(),'careerFeed':career},indent=2,ensure_ascii=False))
