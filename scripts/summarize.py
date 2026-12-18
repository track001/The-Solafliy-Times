"""Source-grounded article enrichment. No API key is written to disk."""
import os, json, re, html, urllib.request, urllib.parse, concurrent.futures, xml.etree.ElementTree as ET
from html.parser import HTMLParser
try:
    from trafilatura import extract
except ImportError:
    extract = None

import threading
_model = None
_model_failed = False
_model_lock = threading.Lock()

def local_bullets(body):
    global _model, _model_failed
    with _model_lock:
        if _model_failed: return []
        try:
            if _model is None:
                from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
                import torch
                torch.set_num_threads(2)
                model_id = 'google/flan-t5-base'
                _model = (AutoTokenizer.from_pretrained(model_id), AutoModelForSeq2SeqLM.from_pretrained(model_id).eval())
            tokenizer, model = _model
            import torch
            bullets=[]
            for question in ('What is the main development?', 'What specific detail or result is reported?', 'What significance or limitation does the text explicitly report?'):
                prompt='Answer in one concise sentence using only the passage. If not stated, answer Not stated. Paraphrase without adding facts. Use the Oxford comma. Avoid em dashes. '+question+' Passage: '+body
                inputs=tokenizer(prompt,return_tensors='pt',max_length=512,truncation=True)
                with torch.inference_mode():
                    output=model.generate(**inputs,max_new_tokens=48,num_beams=3,do_sample=False)
                answer=tokenizer.decode(output[0],skip_special_tokens=True).strip()
                if len(answer.split())>=5 and 'not stated' not in answer.lower() and answer.lower() not in [b.lower() for b in bullets]:
                    bullets.append(answer)
            return bullets
        except Exception as e:
            print('Local model unavailable:',type(e).__name__)
            _model_failed=True
            return []

class ArticleText(HTMLParser):
    def __init__(self):
        super().__init__(); self.parts=[]; self.paragraph=None; self.skip=0
    def handle_starttag(self, tag, attrs):
        if tag in ('script','style','nav','footer','aside'): self.skip+=1
        if tag=='p' and not self.skip: self.paragraph=[]
    def handle_data(self,data):
        if self.paragraph is not None and not self.skip: self.paragraph.append(data)
    def handle_endtag(self,tag):
        if tag in ('script','style','nav','footer','aside'): self.skip=max(0,self.skip-1)
        if tag=='p' and self.paragraph is not None:
            s=' '.join(' '.join(self.paragraph).split())
            if len(s)>70: self.parts.append(s)
            self.paragraph=None

def source_text(a):
    url=a.get('url','')
    if not url.startswith('https://'): return ''
    if urllib.parse.urlsplit(url).hostname == 'news.google.com':
        try:
            from googlenewsdecoder import gnewsdecoder
            decoded=gnewsdecoder(url)
            if decoded.get('status') and decoded.get('decoded_url','').startswith('https://'): url=decoded['decoded_url']
        except Exception: pass
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (compatible; SolafliyTimes/1.0)'})
        with urllib.request.urlopen(req,timeout=12) as response:
            if 'news.google.com' in urllib.parse.urlsplit(response.geturl()).netloc: return ''
            raw=response.read(1500000).decode('utf-8','replace')
            if extract:
                cleaned=extract(raw,include_comments=False,include_tables=False,favor_precision=True)
                if cleaned and len(cleaned)>=300: return cleaned[:14000]
            parser=ArticleText(); parser.feed(raw)
        text='\n'.join(dict.fromkeys(parser.parts))
        if len(text)>=300: return text[:14000]
    except Exception: pass
    return ''

def clean(value):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', value or '')).split())

def terms(value):
    return set(re.findall(r'[a-z0-9]{3,}',clean(value).lower()))-{'the','and','for','with','from','that','this','into','new','article'}

def useful(value,a):
    value=clean(value)
    headline=terms(a.get('title','')) | terms(a.get('source',''))
    words=terms(value)
    return len(value.split())>=9 and len(words-headline)>=5 and not re.search(r'cookie policy|subscribe to|sign up|all rights reserved|read the original|open the original',value,re.I)

def publisher_excerpt(value,a):
    value=clean(value)
    if not useful(value,a): return ''
    words=value.split()
    return ' '.join(words[:25])+('…' if len(words)>25 else '')

def summarize(a):
    body=source_text(a)
    candidates=[]
    for i,s in enumerate(re.split(r'(?<=[.!?])\s+|\n+',body or '')):
        if not useful(s,a): continue
        technical=bool(re.search(r'\b(?:measured|achieved|implemented|architecture|algorithm|latency|throughput|accuracy|power|voltage|frequency|sampling|bandwidth|risk|simulation|experiment|compared|results|method|prototype|limitation)\b',s,re.I))
        numeric=bool(re.search(r'\d+(?:\.\d+)?\s*(?:%|GHz|MHz|kHz|Hz|ms|ns|mW|W|V|dB|nm|bits?)\b',s,re.I))
        score=4*technical+3*numeric+min(4,len(terms(s)&terms(a.get('title',''))))-.035*i
        candidates.append((score,s))
    for _,s in sorted(candidates,reverse=True):
        excerpt=publisher_excerpt(s,a)
        if excerpt: return dict(a,summary=excerpt,summaryType='Technical source excerpt',bullets=[],excerptVersion=2)
    if 'news.google.com' not in a.get('url',''):
        excerpt=publisher_excerpt(a.get('description',''),a)
        if excerpt: return dict(a,summary=excerpt,summaryType='Publisher description',bullets=[],excerptVersion=2)
    return None

def publisher_candidates(name):
    feeds={
        'AI & Emerging Technology':[('OpenAI','https://openai.com/news/rss.xml'),('Google DeepMind','https://deepmind.google/blog/rss.xml'),('Hugging Face','https://huggingface.co/blog/feed.xml')],
        'Chess':[('ChessBase','https://en.chessbase.com/rss')],
        'Quantitative Finance':[('QuantStart','https://www.quantstart.com/feed/')],
        'Competition Climbing':[('Gripped','https://gripped.com/feed/'),('Climbing Business Journal','https://climbingbusinessjournal.com/feed/'),('UKClimbing','https://www.ukclimbing.com/news/rss.php')],
        'Electrical Engineering':[('All About Circuits','https://www.allaboutcircuits.com/rss/news/'),('Embedded','https://www.embedded.com/feed/')],
        'Digital Signal Processing':[('DSPRelated','https://www.dsprelated.com/blogs_rss.php')],
    }
    out=[]
    for publisher,url in feeds.get(name,[]):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'SolafliyTimes/1.0'})
            with urllib.request.urlopen(req,timeout=12) as response:
                root=ET.fromstring(response.read(2000000))
            for item in root.findall('.//item')[:15]:
                title=(item.findtext('title') or '').strip()
                link=(item.findtext('link') or '').strip()
                if not title or not link.startswith('https://'): continue
                if name=='Digital Signal Processing' and not re.search(r'filter|signal|fft|dsp|sampling|spectr|fourier|audio|radar',title,re.I): continue
                out.append(dict(title=title,url=link,source=publisher,date=item.findtext('pubDate') or '',lane='Culture & industry' if name=='Competition Climbing' else 'Applied DSP' if name=='Digital Signal Processing' else '',description=item.findtext('description') or '',summary='Open the original article for details.'))
        except Exception as e: print('Publisher feed unavailable:',publisher,type(e).__name__)
    return out

def enrich_sections(sections,old):
    from learning_digest import TOPICS, build_learning_digest, paper_candidates
    print('Free extractive summaries enabled')
    for name,items in sections.items():
        if name in ('Career Opportunities','Restaurants of the Week','Gaming','Speedcubing'): continue
        direct=publisher_candidates(name)
        items=direct+items
        if name in TOPICS:
            sections[name]=build_learning_digest(name,paper_candidates(name)+items,old,source_text)
            continue
        def relevant(a):
            return name!='Competition Climbing' or not re.search(r'\b(job board|job posting|job listing|now hiring|we are hiring|is hiring|hiring alert|help wanted|apply now|career opportunity|employment opportunity)\b|/jobs?/|/job-listings?/|/classifieds/',a.get('title','')+' '+a.get('url',''),re.I)
        items=[a for a in items if relevant(a)]
        previous={a['url']:a for a in old.get('sections',{}).get(name,[]) if relevant(a) and a.get('excerptVersion')==2 and useful(a.get('summary',''),a)}
        candidates=list({a['url']:a for a in items if a.get('url')}.values())
        candidates.sort(key=lambda a: ('news.google.com' in a.get('url',''), not bool(a.get('bullets'))))
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
            enriched=list(pool.map(lambda a: previous.get(a['url']) or summarize(a),[a for a in candidates if a.get('url','').startswith('https://')]))
        selected={a['url']:a for a in enriched if a}
        for url,a in previous.items(): selected.setdefault(url,a)
        for a in candidates:
            selected.setdefault(a['url'],dict(a,summary='',bullets=[],summaryType='') if not useful(a.get('summary',''),a) or a.get('excerptVersion')!=2 else a)
        for a in selected.values():
            if not a.get('summary') and not a.get('bullets'):
                a['summaryStatus']='Source text unavailable'
            else:
                a['summaryStatus']='Source text retrieved'
        sections[name]=list(selected.values())[:100]
        print(name,':',sum(a.get('summaryType') in ('AI summary of retrieved source text','Extractive publisher highlights','Extractive abstract highlights') for a in sections[name]),'source highlights /',len(sections[name]),'stories;',len(direct),'direct publisher candidates')
    return sections
