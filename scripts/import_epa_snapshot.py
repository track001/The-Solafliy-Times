"""Build a limited offline fallback from the 2026-11-24 DOE/EPA public-data mirror.
The archive and checksum are recorded in the output. This is not a live EPA feed.
"""
import csv, hashlib, io, json, pathlib, sys, zipfile
from garage_bulk import parse_rows, key
archive=pathlib.Path(sys.argv[1])
with zipfile.ZipFile(archive) as z:
    groups=parse_rows('epa',csv.DictReader(io.TextIOWrapper(z.open('fuel_economy.csv'),encoding='utf-8-sig')))
date='2026-11-24'
mirror='https://www.kaggle.com/datasets/edudev-commons-org/vehicle-fuel-economy'
aliases={'ford|f-150':'ford|f150','chevrolet|silverado 1500':'chevrolet|silverado'}
keys={key(*r[:3]) for r in json.loads(pathlib.Path('tests/garage-matrix.json').read_text())}
# Also preserve the Tesla models commonly used in the garage, not just acceptance vehicles.
keys.update(k for k in groups if '|tesla|' in k and k.split('|')[-1] in ('model 3','model y','model s','model x','cybertruck'))
out={}
for k in sorted(keys):
    year,rest=k.split('|',1)
    match=groups.get(k) or groups.get(year+'|'+aliases.get(rest,''))
    if match:
        out[k]={**match,'date':date,'source':'Archived EPA data (public mirror)','sourceURL':mirror}
# The manufacturer’s 2023 brochure specifies these EPA estimates; no EPA ID is invented.
brochure='https://cdn.dealereprocess.org/cdn/brochures/hyundai/2023-ioniq5.pdf#page=6'
out['2023|hyundai|ioniq 5']={'date':'2023','source':'Hyundai 2023 model brochure (EPA estimates)','sourceURL':brochure,'options':[]}
for name,drive,city,hwy,combined,rng,motor in [('Standard Range RWD','RWD',127,94,110,220,'125 kW'),('Long Range RWD','RWD',132,98,114,303,'168 kW'),('Long Range AWD','AWD',113,90,101,266,'74 kW + 165 kW')]:
    out['2023|hyundai|ioniq 5']['options'].append({'value':'brochure:'+name,'text':'Ioniq 5 '+name,'spec':{'fuelType':'Electricity','fuelType1':'Electricity','atvType':'EV','city08':city,'highway08':hwy,'comb08':combined,'range':rng,'evMotor':motor,'drive':drive,'sourceURL':brochure,'sourceLabel':'Hyundai model brochure'}})
# EPA explicitly lists these heavy-duty series as examples of exempt pickups.
for k in ('2019|ram|2500','2020|gmc|sierra 2500 hd'):
    assert k not in groups
    out[k]={'date':date,'source':'EPA vehicle testing coverage','sourceURL':'https://www.fueleconomy.gov/FeG/which_tested.shtml','notRated':True,'options':[]}
pathlib.Path('public/data/garage-epa-snapshot.json').write_text(json.dumps({'source':mirror,'archiveSha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'date':date,'vehicles':out},separators=(',',':'))+'\n')
assert keys & out.keys()
for row in json.loads(pathlib.Path('tests/garage-matrix.json').read_text()):
    assert key(*row[:3]) in out, row
print(len(out),'vehicle groups')
