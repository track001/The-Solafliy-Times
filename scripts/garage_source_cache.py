"""Collect only public vehicle data, retaining last successful source snapshot."""
import concurrent.futures as cf
import datetime as dt
import csv
import io
import zipfile
import json
import pathlib
import urllib.parse
import urllib.request

PATH = pathlib.Path('public/data/garage-source-cache.json')
VEHICLES = [('Tesla', 'Model Y', y) for y in range(2020, 2027)] + [('Tesla', 'Model 3', y) for y in range(2018, 2027)] + [('Tesla', model, y) for model in ('Model S', 'Model X') for y in range(2021, 2025)] + [('Tesla', 'Cybertruck', y) for y in range(2024, 2027)] + [('Toyota', '4Runner', 2008)]
from garage_vehicles import MATRIX
VEHICLES = list(dict.fromkeys(VEHICLES + MATRIX))
STAMP = dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
def get(url):
    req = urllib.request.Request(url, headers={'Accept':'application/json', 'User-Agent':'SolafliyTimes-public-vehicle-data/1.0'})
    with urllib.request.urlopen(req, timeout=10) as response:
        data = response.read(12_000_001)
    if len(data)>12_000_000: raise ValueError('Response too large')
    return json.loads(data)

def collect(task):
    make,model,year,kind=task
    key=f'{year}|{make.lower()}|{model.lower()}'
    q=urllib.parse.urlencode({'make':make,'model':model,'modelYear':year},quote_via=urllib.parse.quote)
    try:
        if kind=='epa':
            q=urllib.parse.urlencode({'year':year,'make':make,'model':model},quote_via=urllib.parse.quote)
            data=get('https://www.fueleconomy.gov/ws/rest/vehicle/menu/options?'+q)
            if not data.get('menuItem'): raise ValueError('No exact configuration response')
            rows=data['menuItem']; rows=rows if isinstance(rows,list) else [rows] if rows else []
            rows=[{'value':str(r['value']),'text':str(r['text'])[:300]} for r in rows if isinstance(r,dict) and str(r.get('value','')).isdigit() and r.get('text')]
            if not rows: raise ValueError('No configurations')
            return key,kind,{'options':rows,'date':STAMP}
        path='recalls/recallsByVehicle' if kind=='recalls' else 'complaints/complaintsByVehicle'
        data=get('https://api.nhtsa.gov/'+path+'?'+q)
        rows=data.get('results',data.get('Results'))
        if not isinstance(rows,list): raise ValueError('Not a vehicle response')
        if kind=='complaints':
            from collections import Counter
            counts=Counter(str(r.get('components') or 'Unspecified')[:180] for r in rows if isinstance(r,dict))
            output=[{'components':k,'summary':f'{n} owner reports in this category. Not confirmed defects.'} for k,n in counts.most_common(12)]
        else:
            output=[{k:str(r[k])[:2000] for k in ('Component','Summary','Remedy','NHTSACampaignNumber') if r.get(k)} for r in rows[:12] if isinstance(r,dict)]
        return key,kind,{'rows':output,'total':len(rows),'date':STAMP}
    except Exception as exc:
        print(f'{key} {kind}: unavailable ({type(exc).__name__})')
        return key,kind,None

def spec(id):
    try:
        data=get('https://www.fueleconomy.gov/ws/rest/vehicle/'+id)
        if not isinstance(data,dict) or not data.get('fuelType'): return id,None
        keys='atvType atvtype fuelType1 fuelType city08 highway08 comb08 range combE evMotor displ cylinders drive trany'.split()
        return id,{k:data[k] for k in keys if isinstance(data.get(k),(str,int,float))}
    except Exception: return id,None

def epa_csv(cache):
    try:
        req=urllib.request.Request('https://www.fueleconomy.gov/feg/epadata/vehicles.csv.zip',headers={'User-Agent':'SolafliyTimes-public-vehicle-data/1.0'})
        with urllib.request.urlopen(req,timeout=25) as response:
            payload=response.read(20_000_001)
        if len(payload)>20_000_000: raise ValueError('Archive too large')
        with zipfile.ZipFile(io.BytesIO(payload)) as archive:
            info=archive.getinfo('vehicles.csv')
            if info.file_size>80_000_000: raise ValueError('CSV too large')
            with archive.open(info) as raw:
                groups={}
                wanted={f'{y}|{m.lower()}|{n.lower()}' for m,n,y in VEHICLES}
                for row in csv.DictReader(io.TextIOWrapper(raw,encoding='utf-8-sig')):
                    key=f"{row.get('year')}|{row.get('make','').lower()}|{row.get('baseModel','').lower()}"
                    id=row.get('id','')
                    if key not in wanted or not id.isdigit(): continue
                    groups.setdefault(key,[]).append({'value':id,'text':f"{row.get('model','')} · {row.get('trany','')} · {row.get('drive','')}"[:300]})
                    cache['specs'][id]={k:row[k] for k in 'atvType fuelType1 fuelType city08 highway08 comb08 range combE evMotor displ cylinders drive trany'.split() if row.get(k)}
                for key,options in groups.items():
                    cache['vehicles'].setdefault(key,{})['epa']={'options':options,'date':STAMP}
        print('EPA CSV vehicle groups:',len(groups))
    except Exception as exc:
        print('EPA CSV unavailable; retaining last valid snapshots:',type(exc).__name__)

def main():
    try: cache=json.loads(PATH.read_text())
    except (OSError, ValueError): cache={'version':1,'vehicles':{},'specs':{}}
    epa_csv(cache)
    tasks=[(*v,k) for v in VEHICLES for k in ('recalls','complaints','epa') if k!='epa' or not cache['vehicles'].get(f'{v[2]}|{v[0].lower()}|{v[1].lower()}',{}).get('epa')]
    with cf.ThreadPoolExecutor(max_workers=8) as pool:
        for key,kind,data in pool.map(collect,tasks):
            if data is not None:
                entry=cache['vehicles'].setdefault(key,{})
                if data.get('total')==0 and entry.get(kind,{}).get('total',0)>0: continue
                entry[kind]=data
        ids=sorted({r['value'] for item in cache['vehicles'].values() for r in item.get('epa',{}).get('options',[])})
        for id,data in pool.map(spec,[i for i in ids if i.isdigit() and i not in cache['specs']]):
            if data: cache['specs'][id]=data
    PATH.parent.mkdir(parents=True,exist_ok=True)
    PATH.write_text(json.dumps(cache,ensure_ascii=True,separators=(',',':'),sort_keys=True)+'\n')
    print('Cached vehicles:',len(cache['vehicles']),'EPA specs:',len(cache['specs']))
if __name__=='__main__': main()
