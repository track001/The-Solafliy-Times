"""Official flat-file fallback. Store only public recall details and aggregate complaint counts.
Source layouts: NHTSA Import_Instructions_Recalls.pdf and Import_Instructions_Excel_All.pdf.
No complaint narrative, VIN, address, dealer or other personal fields are exported.
"""
import collections, csv, datetime as dt, io, json, pathlib, tempfile, urllib.request, zipfile
ROOT=pathlib.Path('public/data/garage-bulk')
SOURCES={
 'recalls':('https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_POST_2010.zip','FLAT_RCL_POST_2010.txt',100_000_000),
 'complaints':('https://static.nhtsa.gov/odi/ffdd/cmpl/FLAT_CMPL.zip','FLAT_CMPL.txt',650_000_000),
 'epa':('https://www.fueleconomy.gov/feg/epadata/vehicles.csv.zip','vehicles.csv',30_000_000)
}
def key(year,make,model):
    return '|'.join(' '.join(str(x).strip().lower().split()) for x in (year,make,model))
def valid(year,make,model):
    return year.isdigit() and 1984<=int(year)<=dt.date.today().year+2 and bool(make.strip() and model.strip())
def parse_rows(kind,rows):
    groups=collections.defaultdict(dict)
    if kind=='recalls':
        for r in rows:
            if len(r)<23 or not valid(r[4],r[2],r[3]) or r[10].strip()!='V': continue
            k=key(r[4],r[2],r[3]); campaign=r[1].strip()
            if not campaign: continue
            groups[k].setdefault(campaign,{'NHTSACampaignNumber':campaign,'Component':r[6][:256],'Summary':r[19][:1000],'Remedy':r[21][:1000]})
        return {k:{'total':len(v),'rows':list(v.values())[:12]} for k,v in groups.items()}
    if kind=='complaints':
        # Count unique complaint numbers within each component; one report can cover several components.
        for r in rows:
            if len(r)<46 or not valid(r[5],r[3],r[4]) or r[45].strip()!='V':continue
            k=key(r[5],r[3],r[4]); ident=r[1].strip() or r[0].strip()
            if not ident:continue
            groups[k].setdefault(ident,set()).add(r[11][:180].strip() or 'Unspecified')
        result={}
        for k,complaints in groups.items():
            counts=collections.Counter(c for comps in complaints.values() for c in comps)
            result[k]={'total':len(complaints),'rows':[{'components':c,'summary':f'{n} owner reports mention this component. Not confirmed defects.'} for c,n in counts.most_common(12)]}
        return result
    for r in rows:
        y,m,n=r.get('year',''),r.get('make',''),r.get('baseModel') or r.get('model','')
        ident=r.get('id','')
        if not valid(y,m,n) or not ident.isdigit():continue
        # Index exact EPA model as well as base model. Do not combine separate makes or model years.
        for name in {n,r.get('model') or n}:
            k=key(y,m,name)
            group=groups[k]
            group[ident]={'value':ident,'text':f"{r.get('model','')} · {r.get('trany','')} · {r.get('drive','')} · {r.get('fuelType','')}"[:300],
                'spec':{s:r[s] for s in 'atvType fuelType1 fuelType city08 highway08 comb08 range combE evMotor displ cylinders drive trany'.split() if r.get(s)}}
    return {k:{'options':list(v.values())} for k,v in groups.items()}
def download(kind):
    url,name,limit=SOURCES[kind]
    locations=[(url,name)]
    if kind=='recalls':locations.append(('https://static.nhtsa.gov/odi/ffdd/rcl/FLAT_RCL_PRE_2010.zip','FLAT_RCL_PRE_2010.txt'))
    def rows():
        for url,name in locations:
            with tempfile.TemporaryFile() as f:
                with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SolafliyTimes-public-vehicle-data/2.0'}),timeout=45) as response:
                    total=0
                    while block:=response.read(1024*1024):
                        total+=len(block)
                        if total>limit:raise ValueError('archive exceeds limit')
                        f.write(block)
                f.seek(0)
                with zipfile.ZipFile(f) as z:
                    entry=next((i for i in z.infolist() if pathlib.PurePosixPath(i.filename).name.lower()==name.lower()),None)
                    if entry is None and kind=='recalls':
                        entry=next(i for i in z.infolist() if pathlib.PurePosixPath(i.filename).name.lower().startswith('flat_rcl') and i.filename.lower().endswith('.txt'))
                    if entry is None or entry.file_size>4_000_000_000:raise ValueError('invalid member')
                    with z.open(entry) as raw:
                        reader=io.TextIOWrapper(raw,encoding='utf-8-sig' if kind=='epa' else 'latin-1',newline='')
                        yield from csv.DictReader(reader) if kind=='epa' else csv.reader(reader,delimiter='\t',quoting=csv.QUOTE_NONE)
    groups=parse_rows(kind,rows())
    if len(groups)<100:raise ValueError('bulk source unexpectedly small')
    return groups
def refresh(kind):
    folder=ROOT/kind; marker=folder/'metadata.json'
    try:
        meta=json.loads(marker.read_text())
        if (dt.datetime.now(dt.timezone.utc)-dt.datetime.fromisoformat(meta['date'])).days<7:return
    except (OSError,ValueError,KeyError):pass
    try:groups=download(kind)
    except Exception as exc:
        print(f'Bulk {kind} unavailable; previous dataset retained: {type(exc).__name__}',flush=True);return
    date=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    years=collections.defaultdict(dict)
    for k,v in groups.items():years[k.split('|',1)[0]][k]=dict(v,date=date,source='official bulk dataset')
    folder.mkdir(parents=True,exist_ok=True)
    for year,entries in years.items():
        p=folder/(year+'.json'); temp=p.with_suffix('.tmp')
        temp.write_text(json.dumps(entries,ensure_ascii=True,separators=(',',':'),sort_keys=True)+'\n');temp.replace(p)
    marker.write_text(json.dumps({'date':date,'source':SOURCES[kind][0],'groups':len(groups)})+'\n')
    print(f'Bulk {kind}: {len(groups)} vehicle groups',flush=True)
if __name__=='__main__':
    for kind in SOURCES:refresh(kind)
