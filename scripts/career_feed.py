"""Public engineering job board collector for Solafliy Times.
Ranks role fit against the supplied undergraduate graduation timeline and documented
technical skills; never assumes a master’s enrollment, clearance or work authorization.
"""
import concurrent.futures, datetime, html, json, os, re, urllib.parse, urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo
from html.parser import HTMLParser

VERSION=5
GRAD_MONTH=(2027,5)  # Expected undergraduate graduation; not a completed degree.
REGIONS={
 'COS':r'\b(?:Colorado Springs|Manitou Springs|Monument|Fountain|Falcon|Peyton|Black Forest|Woodland Park|Security-Widefield|Fort Carson|Peterson|Schriever|Air Force Academy|USAFA)\b',
 'DEN':r'\b(?:Denver|Boulder|Centennial|Littleton|Aurora|Broomfield|Longmont|Golden|Castle Rock|Englewood|Louisville|Westminster|Lafayette|Brighton|Highlands Ranch|Lakewood|Arvada|Thornton|Parker|Wheat Ridge|Commerce City|Northglenn|Dacono|Erie)\b',
 'WA':r'\b(?:Seattle|Bellevue|Redmond|Everett|Kent|Renton|Tacoma|Kitsap|Keyport|Bremerton|Silverdale|Bothell|Puget Sound|Tukwila|Woodinville|Kirkland|Issaquah|Sammamish|Auburn|Federal Way|Mercer Island|Snohomish)\b',
 'IL':r'\b(?:Chicago|Schaumburg|Rolling Meadows|Arlington Heights|Naperville|Downers Grove|Elk Grove|Des Plaines|Lake Forest|Lombard|Northbrook|Evanston|Skokie|Oak Brook|Aurora|Elgin|Lisle|Rosemont|Bolingbrook|Hoffman Estates|Deerfield|Bannockburn|Buffalo Grove)\b',
}
REGION_STATE={'COS':'CO','DEN':'CO','WA':'WA','IL':'IL'}
NON_ENGINEERING=r'\b(?:recruit(?:er|ing|ment)|sourcer|talent acquisition|talent sourcing|staffing|human resources|hr generalist|people operations|people partner|marketing|sales|business development|business operations|account executive|customer success|procurement|buyer|payroll|finance analyst|financial analyst|administrative|desktop|help[ -]?desk|it support|it technician|electrician|installer|inspector|technician|lab specialist|technologist)\b'
HARDWARE_SIGNAL=r'\b(?:electrical|electronic(?:s)?|fpga|asic|hdl|rtl|verilog|systemverilog|vhdl|dsp|rf|radio frequency|signal processing|firmware|embedded|avionics|pcb|pcba|digital logic|circuit|microcontroller|antenna|microwave|electromagnetic|signal integrity|semiconductor|hardware test|hardware verification|controls engineering|electrical test|radar|instrumentation)\b'
ROLE_WORD=r'\b(?:engineer(?:ing)?|developer|designer|scientist|researcher|intern(?:ship)?|co[ -]?op|rtl design)\b'
TRACKS=[
 ('Quant / Low-latency Engineering',r'quantitative (?:engineer|developer|software)|quant developer|low.latency (?:engineer|developer|systems)|trading systems engineer'),
 ('DSP / RF & Communications',r'\bdsp\b|signal processing|\brf\b|radio frequency|microwave|radar engineer|antenna|communications?(?: systems)? engineer|signal integrity|electromagnetic'),
 ('FPGA / Digital Design',r'\bfpga\b|\bhdl\b|\basic\b|rtl design|digital design|digital logic|physical design|verification engineer'),
 ('Embedded / Firmware',r'embedded|firmware|microcontroller|avionics software|real.time software'),
 ('Electrical / Hardware',r'electrical|electronic(?:s)?|hardware|avionics|\bpcb\b|circuit design|power engineer|instrumentation|controls engineer|automation and controls'),
 ('Systems / Test',r'system(?:s)? engineer|systems integration|integration engineer|test engineer|test and evaluation|validation engineer|systems analyst|mission assurance|integration and test|quality engineer'),
]
SKILLS={'DSP':r'\bdsp\b|signal processing','RF':r'\brf\b|radio frequency','FPGA':r'\bfpga\b','VHDL':r'\bvhdl\b','Verilog':r'\bverilog\b|systemverilog',
 'Vivado':r'\bvivado\b','RTL / testbenches':r'\brtl\b|testbench','Microcontrollers':r'\besp32\b|\bstm32\b|microcontrollers?','Hardware interfaces':r'\bi2c\b|\bi²c\b|\buart\b|\badc\b|\bdac\b','C':r'(?<![\w+])C(?![\w+])(?=\s*(?:language|programming|code|,|/))|embedded c\b','MATLAB':r'\bmatlab\b','Simulink':r'\bsimulink\b','Python':r'\bpython\b','C/C++':r'\bc\+\+|embedded c|\bc programming\b',
 'PCB design':r'\bpcb\b|printed circuit board','Altium / KiCad':r'\baltium\b|\bkicad\b','SPICE':r'\b(?:lt)?spice\b','LabVIEW':r'\blabview\b',
 'Embedded systems':r'embedded systems?|microcontrollers?','Electrical test':r'oscilloscope|electrical test|hardware test|spectrum analy[sz]er|signal generator|digital multimeter',
 'Systems integration':r'systems? integration|integration and test','Linux':r'\blinux\b','Networking':r'networking|ethernet|\budp\b|\btcp\b',
 'Low latency':r'low.latency|high.frequency trading','ASIC':r'\basic\b','Digital logic':r'digital logic|digital design','Control systems':r'control systems?'}
SENIOR=r'\b(senior|sr\.?|principal|staff|lead|manager|director|chief|architect|executive|head of|engineer iii|engineer iv|level [345])\b'
EARLY=r'\b(entry.level|junior|jr\.?|associate|early career|new grad(?:uate)?|graduate engineer|graduate hardware|graduate fpga|engineer i(?!i)|level 1|university graduate|intern(?:ship)?|co.op)\b'
YEAR=r'\b(\d{1,2})(?:\s*(?:[-–—]|to)\s*\d{1,2})?\+?\s*(?:or more\s+)?(?:years?|yrs?)\b'
if __package__:
    from .career_history import track_discoveries, employer_rounds
else:
    from career_history import track_discoveries, employer_rounds

BOARDS=[('andurilindustries','Anduril'),('spacex','SpaceX'),('rocketlab','Rocket Lab'),('vast','Vast'),('astranis','Astranis'),('impulsespace','Impulse Space'),('trueanomalyinc','True Anomaly'),('k2space','K2 Space'),('ursa-major','Ursa Major'),('ursamajor','Ursa Major'),('helionenergy','Helion'),('stokespace','Stoke Space'),('ionq','IonQ'),('quantinuum','Quantinuum'),('boom','Boom Supersonic'),('dlrgroup','DLR Group'),('imc','IMC Trading'),('drweng','DRW'),('hudsonrivertrading','Hudson River Trading'),('agilityrobotics','Agility Robotics')]
BOARDS += [('astronicscorporation','Astronics'),('impinjexternal','Impinj')]
LEVER=[('loftorbital','Loft Orbital'),('cesiumastro','CesiumAstro'),('orbitfab','Orbit Fab'),('ispace','ispace'),('capellaspace','Capella Space'),('quantinuum','Quantinuum')]
LEVER += [('lumotive','Lumotive'),('kapta-space','Kapta Space')]
ASHBY=[('helion','Helion'),('crusoe','Crusoe'),('stoke-space','Stoke Space'),('apex-technology-inc','Apex'),('katalyst-space-technologies','Katalyst Space Technologies'),('leolabs','LeoLabs')]
WORKDAY=[('ngc','wd1','Northrop_Grumman_External_Site','Northrop Grumman'),('boeing','wd1','EXTERNAL_CAREERS','Boeing'),('blueorigin','wd5','BlueOrigin','Blue Origin'),('rtx','wd5','RTX','RTX'),('l3harris','wd5','L3Harris','L3Harris'),('leidos','wd5','External','Leidos'),('motorolasolutions','wd5','Careers','Motorola Solutions')]
CITIES=['Colorado Springs','Denver','Boulder','Seattle','Bellevue','Redmond','Everett','Kent','Renton','Kirkland','Bothell','Tacoma','Chicago']
PROFILES={'Anduril':'Defense technology and autonomous systems.','SpaceX':'Launch, spacecraft and satellite communications.','Blue Origin':'Launch vehicles and space systems.','IonQ':'Quantum computing systems.','Loft Orbital':'Satellite platforms and mission integration.','Helion':'Fusion-energy engineering.','Optiver':'Technology-driven trading and low-latency hardware.','IMC Trading':'Electronic trading and hardware systems.','DLR Group':'Integrated architecture and engineering design.','Ursa Major':'Propulsion systems.','Crusoe':'Energy and computing infrastructure.','Northrop Grumman':'Aerospace and defense systems.','Boeing':'Aerospace, avionics and defense engineering.','RTX':'Aerospace and defense technology.'}

def regions_for(loc,mode=''):
    loc=str(loc or '');mode=str(mode or '')
    joined=loc+' '+mode
    # Hybrid jobs with an actual target office are allowed; remote-only listings are not.
    if re.search(r'\bremote\b|work from home|home.based|telecommut',mode,re.I) and not re.search(r'\bhybrid\b|no remote|not remote|non.remote|on.site|onsite',mode,re.I):return []
    if re.search(r'\bremote\b|work from home|home.based|telecommut',loc,re.I) and not re.search(r'\bhybrid\b|no remote|not remote|non.remote|on.site|onsite|remote sensing',joined,re.I):return []
    found=set()
    for part in re.split(r';|\s+\|\s+|\s+/\s+|\n',loc):
        if re.search(r'Washington\s*,?\s*(?:D\.?\s*C\.?|District of Columbia)|\bDistrict of Columbia\b',part,re.I):continue
        explicit=[key for key,pattern in [('CO',r'\bColorado\b|(?:^|[,\s])CO(?:\b|$)'),('WA',r'\bWashington(?: State)?\b|(?:^|[,\s])WA(?:\b|$)'),('IL',r'\bIllinois\b|(?:^|[,\s])IL(?:\b|$)')] if re.search(pattern,part,re.I)]
        other_state=bool(re.search(r',\s*(?:California|CA|Texas|TX|Oregon|OR|Ohio|OH|Kentucky|KY|Utah|UT|Arizona|AZ|Virginia|VA|Georgia|GA|New York|NY|Massachusetts|MA|Florida|FL|Alabama|AL|Maryland|MD|Nevada|NV|Michigan|MI|Indiana|IN|Wisconsin|WI|New Jersey|NJ|Canada|UK|United Kingdom)\b',part,re.I))
        if other_state:continue
        for key,pattern in REGIONS.items():
            if explicit and REGION_STATE[key] not in explicit:continue
            if not explicit and re.fullmatch(r'\s*Aurora(?:,?\s+United States)?\s*',part,re.I):continue # Ambiguous city without state.
            if re.search(pattern,part,re.I):found.add(key)
    return [key for key in REGIONS if key in found]

def region(loc,mode=''):
    return next(iter(regions_for(loc,mode)),None)

GENERIC_EE_TITLE=r"\b(?:stem intern|engineering intern|applications engineer|project engineer)\b"

def track(title,description=''):
    if re.search(NON_ENGINEERING,title or '',re.I) or not re.search(ROLE_WORD,title or '',re.I):return None
    if re.search(r'\b(?:mechanical|civil|chemical|structural)\b',title,re.I) and not re.search(HARDWARE_SIGNAL,title,re.I):return None
    cat=next((key for key,pattern in TRACKS if re.search(pattern,title or '',re.I)),None)
    if cat:return cat
    # Broad job titles need explicit EE qualifications AND engineering-specific content.
    if re.search(GENERIC_EE_TITLE,title,re.I) and re.search(r'\belectrical (?:or computer )?engineering\b|\bEE/ECE\b',description,re.I):
        if re.search(r'\b(?:fpga|rtl|verilog|vhdl)\b',description,re.I):return 'FPGA / Digital Design'
        if re.search(r'\b(?:dsp|rf|signal processing)\b',description,re.I):return 'DSP / RF & Communications'
        if re.search(r'\b(?:embedded|firmware|microcontrollers?)\b',description,re.I):return 'Embedded / Firmware'
        return 'Electrical / Hardware'
    return None

def candidate_title(title):
    return bool(track(title) or (re.search(GENERIC_EE_TITLE,title or '',re.I) and not re.search(NON_ENGINEERING,title,re.I)))

def relevant_engineering(title,description='',skills=()):
    cat=track(title,description+' '+' '.join(skills))
    if not cat:return False
    # Generic systems/test or quant titles require evidence of genuine EE/hardware work.
    if cat in ('Systems / Test','Quant / Low-latency Engineering'):
        return bool(re.search(HARDWARE_SIGNAL,title+' '+description+' '+' '.join(skills),re.I))
    return True

def stage(title,description=''):
    if re.search(r'\bintern(?:ship)?\b|\bco.op\b',title,re.I):return 'Internship / co-op'
    if re.search(EARLY,title,re.I) or re.search(r'\b(?:graduate|2027|2028)\b',title,re.I):return 'Graduate / entry level'
    if re.search(r'\b(?:upcoming or recent graduate|new college graduate|recent or upcoming graduate|recent graduates? (?:are|with|encouraged)|recent graduate or|recent graduate with)\b',description,re.I):return 'Graduate / entry level'
    return 'Early-career professional'

def clean_url(url):
    parts=urllib.parse.urlsplit(url)
    if parts.scheme!='https' or not parts.netloc:return ''
    params=[(k,v) for k,v in urllib.parse.parse_qsl(parts.query,keep_blank_values=True) if not k.lower().startswith('utm_') and k.lower() not in ('gh_src','lever-source','source','ref')]
    # A generic employer careers URL's gh_jid can identify the individual vacancy.
    return urllib.parse.urlunsplit((parts.scheme,parts.netloc.lower(),parts.path,urllib.parse.urlencode(params),''))

# This is a minimal skills/timeline profile, not a copy of the résumé.
# No contact details, employer history or inferred postgraduate enrollment are stored.
PROFILE_SKILLS={'FPGA','Verilog','Vivado','RTL / testbenches','DSP','MATLAB','Python','C','Embedded systems','Microcontrollers','Hardware interfaces','Electrical test','SPICE','Digital logic','Control systems'}
MONTHS='January February March April May June July August September October November December'.split()
MONTH_PATTERN=r'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?'
GRAD_RANGE=re.compile(r'graduat\w*.{0,80}?('+MONTH_PATTERN+r')\s+(20\d{2})\s*(?:[-–—]|to|through|and)\s*('+MONTH_PATTERN+r')\s+(20\d{2})',re.I)
def student_timing(title,desc,role_stage):
    text=title+'. '+desc
    def result(status,label,reason):return dict(status=status,label=label,reason=reason)
    # A master's/PhD-only student cohort is not presumed from a bachelor's profile.
    if role_stage=='Internship / co-op' and re.search(r'\b(?:must be|currently|only|required to be)\s+(?:currently\s+)?(?:enrolled in|pursuing|working toward)\s+(?:an?\s+)?(?:master[’\x27]?s?|ph\.?d\.?|doctoral)\b',text,re.I) and not re.search(r'\b(?:bachelor|undergraduate)\b',text,re.I):
        return result('mismatch','Graduate enrollment required','Posting requires graduate-school enrollment; no master’s enrollment assumed.')
    if role_stage=='Graduate / entry level' and re.search(r'\b(?:immediate start|start immediately|start asap|spring 2027 start|start in (?:January|February|March|April) 2027)\b',text,re.I):
        return result('mismatch','Start before graduation','Advertised start appears to precede expected graduation; check flexibility.')
    match=GRAD_RANGE.search(text)
    if match:
        month=lambda m:next(i+1 for i,v in enumerate(MONTHS) if v[:3].lower()==m[:3].lower())
        start=(int(match[2]),month(match[1]));end=(int(match[4]),month(match[3]))
        if not start<=GRAD_MONTH<=end:
            return result('mismatch','Graduation window mismatch','Advertised graduation window does not include May 2027; do not assume further enrollment.')
        if role_stage=='Graduate / entry level':
            return result('aligned','2027 graduate pathway','Advertised graduation window includes May 2027; confirm the exact start date.')
    if role_stage=='Internship / co-op':
        summer=re.search(r'\bsummer\s+2027\b|\b2027\s+summer\b|\b(?:May|June|July|August)\s+\d{1,2},?\s+2027\b',text,re.I)
        returning=re.search(r'\b(?:return(?:ing)? to (?:school|university|college)|returning student|penultimate year|semester remaining|enrolled after (?:the )?internship)\b',text,re.I)
        if summer and returning:
            return result('mismatch','Post-graduation enrollment required','Summer 2027 placement requires continued enrollment; no graduate enrollment assumed.')
        if summer:
            return result('confirm','Summer 2027 · check enrollment','May 2027 graduation precedes or overlaps this placement; confirm eligibility as a graduating student.')
        if re.search(r'\b(?:spring|winter)\s+2027\b|\b(?:part.time|flexible hours)\b',text,re.I):
            return result('aligned','Student-compatible opportunity','Student placement before or around graduation; confirm the schedule fits coursework.')
        return result('confirm','Internship / co-op · check timing','Confirm term dates, graduation eligibility and ability to balance coursework.')
    if role_stage=='Graduate / entry level':
        if re.search(r'\b(?:fall|autumn|summer)\s+2027\b|\b(?:June|July|August|September|October|November|December)\s+2027\b|\b2027\s+(?:starts?|start dates?)\b|\bstart\w*[^.]{0,35}\b2027\b',text,re.I):
            return result('aligned','2027 graduate pathway','Advertised 2027 hiring; confirm full-time start is after May graduation.')
        if re.search(r'\b(?:immediate start|start immediately|start asap|spring 2027 start|start in (?:January|February|March|April) 2027)\b',text,re.I):
            return result('mismatch','Start before graduation','Advertised start appears to precede expected graduation; check flexibility.')
        return result('confirm','Entry level · confirm start','Apply only if the employer can accommodate graduation before a full-time start.')
    return result('postgrad','Post-graduation / experience check','Full-time or experience requirements are not clearly aligned with current student status.')

def evaluate(job):
    j=dict(job);title=j.get('title','')
    req=j.get('requiredYears')
    if not isinstance(req,int):req=required_years(j.get('experience',[]))
    skills=j.get('skills') or []
    desc=' '.join([j.get('about','')]+j.get('requirements',[]))
    cat=track(title,desc+' '+' '.join(skills))
    role_stage=j.get('stage') or stage(title,desc)
    early=role_stage!='Early-career professional'
    clear=' '.join(j.get('clearance',[]))
    cautions=list(j.get('explicitCautions',[]))
    if req is not None and req>=3:cautions.append(f'{req}+ years of experience; review fit')
    if re.search(r'\b(?:active|current|existing)\b.{0,50}\b(?:secret|clearance|ts/sci)\b|\bpolygraph\b|\bclearance\b.{0,30}\b(?:required at start|must already)\b',clear+' '+desc,re.I):cautions.append('Confirm clearance eligibility; no clearance assumed')
    timing=student_timing(title,desc,role_stage)
    if re.search(r'graduat\w*.{0,100}(?:202[6-9]|month|semester)|(?:202[6-9]|month).{0,70}graduat\w*|recent grad|cohort',desc+' '+title,re.I):cautions.append('Confirm graduation/start-date eligibility')
    if role_stage=='Internship / co-op' and re.search(r'\b(?:junior standing|senior standing|return to school|returning student|penultimate year)\b',desc,re.I):cautions.append('Confirm enrollment and year-of-study eligibility')
    if role_stage=='Early-career professional' and req is None:cautions.append('Minimum experience not confirmed')
    if timing['status'] in ('mismatch','confirm','postgrad'):cautions.append(timing['reason'])
    cautions=list(dict.fromkeys(cautions))
    matches=[skill for skill in skills if skill in PROFILE_SKILLS]
    score={'DSP / RF & Communications':76,'FPGA / Digital Design':82,'Embedded / Firmware':79,'Electrical / Hardware':73,'Systems / Test':70,'Quant / Low-latency Engineering':66}.get(cat,40)
    score+=min(15,len(matches)*3)+(9 if early else 0)+(5 if req is not None and req<=1 else 0)+(5 if timing['status']=='aligned' else 0)
    if 'COS' in regions_for(j.get('location',''),j.get('workplace','')):score+=4
    elif 'DEN' in regions_for(j.get('location',''),j.get('workplace','')):score+=2
    profile_score=score # Preserve technical differences even when a confidence band caps the display score.
    hard=bool(not relevant_engineering(title,desc,skills) or re.search(SENIOR,title,re.I) or re.search(r'intern conversion|returning intern only',title+' '+desc,re.I) or (req is not None and req>=4))
    if hard:band='exclude';score=min(score,40)
    elif timing['status']=='mismatch' or req is not None and req>=3:band='stretch';score=min(score,64)
    elif cautions or j.get('leadType')=='indexed':band='verify';score=min(score,78)
    elif early or req is not None and req<=2:band='recommended';score=min(score,96)
    else:band='verify';score=min(score,74)
    return dict(j,track=cat,stage=role_stage,requiredYears=req,fitBand=band,score=score,fitCautions=cautions,studentTiming=timing,matchedSkills=matches,profileScore=profile_score)

def make(title,company,loc,url,description,source,mode='',posted='',deadline='',category=None):
    desc=clean(description);states=regions_for(loc,mode);cat=track(title,desc);url=clean_url(url)
    if not states or not cat or not title or not company or not url or re.search(SENIOR,title,re.I):return None
    if re.search(r'\b(technician|inspector|electrician|installer|intern conversion)\b',title,re.I):return None
    if not desc or not relevant_engineering(title,desc) or re.search(r'(?:job|position|posting) (?:is no longer active|has been filled|is closed)|no longer accepting applications',desc,re.I):return None
    required,preferred=experience_data(description)
    req=required_years(required)
    if req is not None and req>=4:return None
    early=stage(title,desc)!='Early-career professional'
    if not early and req is None and not re.search(r'\b(?:early career|entry.level|engineer i\b|associate|new grad|0\s*[-–]\s*2 years|1\s*[-–]\s*3 years)\b',desc,re.I):return None
    requirements=[line[:280] for line in lines(description) if re.search(r'\b(?:required|minimum|bachelor|degree|enroll|graduat\w*|experience|clearance|qualifications|standing)\b',line,re.I)][:12]
    clear=list(dict.fromkeys(re.findall(r'(?:active\s+(?:final\s+)?(?:U\.S\.\s+)?(?:TS(?:/SCI)?|Top Secret|Secret)(?:\s+security clearance)?|(?:TS/SCI|Top Secret|Secret)\s+(?:clearance|eligibility)|security clearance|polygraph|U\.S\. citizen|ITAR)',desc,re.I)))[:6]
    salary=re.search(r'\$[\d,]+(?:\.\d{1,2})?\s*(?:[-–—]|to)\s*\$?\s*[\d,]+(?:\.\d{1,2})?(?:\s*(?:per hour|/hr|hourly|annually|per year))?|\$[\d,]+(?:\.\d{1,2})?\s*(?:/hr|per hour|hourly|/hour|per year|annually)',desc,re.I)
    skills=[k for k,p in SKILLS.items() if re.search(p,desc,re.I)]
    mode={'onsite':'On-site','on-site':'On-site','hybrid':'Hybrid','remote':'Remote'}.get(str(mode).lower(),mode or 'Not specified')
    return evaluate(dict(title=title.strip(),company=company,location=loc,state=states[0],states=states,workplace=mode,url=url,track=cat,stage=stage(title,desc),source=source,about=desc[:600],companyDescription=PROFILES.get(company,''),requirements=requirements,experience=required,preferredExperience=preferred,requiredYears=req,clearance=clear,skills=skills,salary=salary.group() if salary else '',posted=posted,deadline=deadline,checked=date_today().isoformat(),leadType='direct'))

def date_today(): return datetime.datetime.now(ZoneInfo('America/Denver')).date()
def get(url,payload=None,as_json=True,headers=None):
    req=urllib.request.Request(url,data=json.dumps(payload).encode() if payload is not None else None,
          headers={'User-Agent':'Mozilla/5.0 SolafliyCareer/2.0','Accept':'application/json' if as_json else 'text/html','Content-Type':'application/json',**(headers or {})})
    with urllib.request.urlopen(req,timeout=10) as response:
        return json.load(response) if as_json else response.read(1800000).decode('utf-8','replace')
def clean(s):
    s=html.unescape(str(s or ''))
    return ' '.join(re.sub(r'<[^>]+>',' ',s).split())
def lines(s):
    s=html.unescape(str(s or ''))
    s=re.sub(r'<(?:br\s*/?|/p|/div|/li|/h[1-6]|/ul|/ol|/tr)\s*>','\n',s,flags=re.I)
    return [clean(x) for x in re.split(r'\n|[•▪]',s) if clean(x)]
def experience_data(description):
    required=[];preferred=[];mode='required'
    for line in lines(description):
        if re.search(r'\b(?:preferred|desired|nice.to.have(?:s)?|bonus)\s*(?:qualifications|skills|experience|requirements|:)',line,re.I): mode='preferred'
        if re.search(r'\b(?:basic|required|minimum|mandatory|must.have(?:s)?)\s*(?:qualifications|skills|experience|requirements|:)',line,re.I): mode='required'
        parts=re.split(r'(?<=[.;])\s+|\s+[|]\s+',line)
        for part in parts:
            if not re.search(YEAR,part,re.I) or not re.search(r'experience|background|professional|engineering|(?:years?|yrs?) (?:of |in |with )|\+?\s*(?:years?|yrs?)\s*$',part,re.I): continue
            dest=preferred if mode=='preferred' or re.search(r'\b(preferred|desired|a plus|nice to have)\b',part,re.I) else required
            dest.append(part[:300])
    return list(dict.fromkeys(required))[:12],list(dict.fromkeys(preferred))[:8]
def required_years(requirements):
    estimates=[]
    for s in requirements:
        # For degree alternatives, select the bachelor's clause rather than the master's lower threshold.
        clauses=re.split(r'\s+(?:OR|or)\s+|\s*;\s*',s)
        bs=[c for c in clauses if re.search(r"bachelor|\bB\.?S\.?\b",c,re.I) and re.search(YEAR,c,re.I)]
        if bs: search=bs[0]
        elif len(clauses)>1 and re.search(r'\b(?:master|doctoral|degree|education)\b',s,re.I): search=clauses[0]
        else: search=s
        vals=[int(m.group(1)) for m in re.finditer(YEAR,search,re.I)]
        if vals: estimates.append(max(vals))
    return max(estimates,default=None)
def greenhouse(spec):
    slug,company=spec; rows=get('https://boards-api.greenhouse.io/v1/boards/'+slug+'/jobs?content=true')['jobs']
    return [make(j.get('title',''),company,j.get('location',{}).get('name',''),j.get('absolute_url',''),j.get('content',''),'Employer careers · Greenhouse',posted=str(j.get('first_published') or '')[:10]) for j in rows]
def lever(spec):
    slug,company=spec;rows=get('https://api.lever.co/v0/postings/'+slug+'?mode=json')
    out=[]
    for j in rows:
        loc=j.get('categories',{}).get('location','');mode=j.get('workplaceType','')
        if not region(loc,mode) or not candidate_title(j.get('text','')):continue
        description=j.get('description','')+''.join('<h3>'+x.get('text','')+'</h3>'+x.get('content','') for x in j.get('lists',[]))
        out.append(make(j.get('text',''),company,loc,j.get('hostedUrl',''),description,'Employer careers · Lever',mode))
    return out
def ashby(spec):
    slug,company=spec;rows=get('https://api.ashbyhq.com/posting-api/job-board/'+slug+'?includeCompensation=true')['jobs'];out=[]
    for j in rows:
        if j.get('isListed') is False:continue
        loc=j.get('location','');mode=j.get('workplaceType') or ('Remote' if j.get('isRemote') else '')
        if not region(loc,mode) or not candidate_title(j.get('title','')):continue
        item=make(j.get('title',''),company,loc,j.get('jobUrl') or j.get('hostedUrl',''),j.get('descriptionHtml','') or j.get('descriptionPlain',''),'Employer careers · Ashby',mode,posted=(j.get('publishedAt') or '')[:10])
        if item:
            item['salary']=(j.get('compensation') or {}).get('compensationTierSummary') or item['salary'];out.append(item)
    return out
def workday(spec):
    tenant,host,site,company,city=spec
    origin='https://'+tenant+'.'+host+'.myworkdayjobs.com';api=origin+'/wday/cxs/'+tenant+'/'+site
    rows=get(api+'/jobs',{'appliedFacets':{},'limit':20,'offset':0,'searchText':city}).get('jobPostings',[]);out=[]
    candidates=[r for r in rows if candidate_title(r.get('title','')) and not re.search(SENIOR,r.get('title',''),re.I)]
    for row in candidates[:8]:
        path=row.get('externalPath','')
        if not path.startswith('/job/'):continue
        try:
            jd=get(api+path).get('jobPostingInfo',{})
            if jd.get('canApply') is False:continue
            loc='; '.join(dict.fromkeys([str(x) for x in [jd.get('location',''),row.get('locationsText',''),*(jd.get('additionalLocations') or [])] if isinstance(x,str) and x]))
            mode=jd.get('remoteType') or ''
            out.append(make(row.get('title',''),company,loc,origin+'/en-US/'+site+path,jd.get('jobDescription',''),'Employer careers · Workday',mode,deadline=str(jd.get('endDate') or '')[:10]))
        except Exception as e: print(company,'detail',type(e).__name__)
    return out
class Links(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.active=None
    def handle_starttag(self,tag,attrs):
        if tag=='a':self.active=(dict(attrs).get('href',''),[])
    def handle_data(self,data):
        if self.active:self.active[1].append(data)
    def handle_endtag(self,tag):
        if tag=='a' and self.active:self.links.append((self.active[0],clean(' '.join(self.active[1]))));self.active=None
def job_schema(page):
    for raw in re.findall(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',page,re.I|re.S):
        try:
            d=json.loads(raw)
            for x in (d if isinstance(d,list) else [d]+d.get('@graph',[])):
                if isinstance(x,dict) and (x.get('@type')=='JobPosting' or isinstance(x.get('@type'),list) and 'JobPosting' in x['@type']):return x
        except (ValueError,AttributeError,TypeError):pass
    return {}
CLOSED_PATTERN=r'job (?:posting |you are trying to apply for )?(?:is no longer active|is no longer available|has been filled|is closed)|no longer accepting applications|position (?:has been filled|is no longer available|is no longer open)|job you are looking for (?:is no longer available|has expired)|this job has expired'
LOCAL_PAGES=[
    ('CACI','https://www.caci.jobs/locations/colorado/jobs/'),
    ('L3Harris','https://jobs.l3harris.com/search/?q=Colorado+Springs'),
    ('Keysight Technologies','https://jobs.keysight.com/external/jobs'),
    ('Bridgers & Paxton','https://bridgerspaxtonconsultingengineersinc.applytojob.com/apply/'),
    ('Infineon Technologies','https://jobs.infineon.com/careers?domain=infineon.com&location=Colorado%20Springs'),
]
def visible_html(page):
    return re.sub(r'<(script|style|noscript|svg)\b[^>]*>.*?</\1\s*>',' ',page,flags=re.I|re.S)

def posting_from_page(company,link,title,page):
    visible=visible_html(page)
    if re.search(CLOSED_PATTERN,clean(visible),re.I):return None
    d=job_schema(page)
    if d:
        locations=d.get('jobLocation',[]);locations=locations if isinstance(locations,list) else [locations]
        loc='; '.join(', '.join(str(a.get(k,'')) for k in ('addressLocality','addressRegion','addressCountry') if a.get(k)) for x in locations if isinstance(x,dict) for a in [x.get('address',{})] if isinstance(a,dict))
        mode='Remote' if d.get('jobLocationType')=='TELECOMMUTE' else ''
        return make(d.get('title',title),company,loc,link,d.get('description',''),'Employer careers · structured posting',mode,posted=str(d.get('datePosted',''))[:10],deadline=str(d.get('validThrough',''))[:10])
    # Static public job detail pages (SAP SuccessFactors, DirectEmployers, JazzHR).
    # Require the job title, explicit Colorado Springs location near the heading, qualifications,
    # and an application affordance; reject search shells, unrelated pages, and remote-only roles.
    host=urllib.parse.urlsplit(link).netloc.lower()
    if not (host in ('jobs.l3harris.com','www.caci.jobs','jobs.keysight.com') or host.endswith('.applytojob.com')):return None
    rows=lines(visible)
    normal=lambda x:re.sub(r'[^a-z0-9]+',' ',x.lower()).strip()
    wanted=normal(title)
    if not wanted:return None
    headings=[(i,x) for i,x in enumerate(rows) if wanted==normal(x) or wanted in normal(x) and len(x)<len(title)+100]
    if not headings:return None
    i,_=headings[0]
    near=' '.join(rows[max(0,i-5):i+14])
    if not re.search(r'Colorado Springs,?\s+(?:CO|Colorado)\b',near,re.I):return None
    body='\n'.join(rows[i:]);content=clean(body)
    if not re.search(r'qualifications|requirements|what we are looking for',content,re.I) or not re.search(r'apply now|apply for this position|submit application|apply today|apply on',content,re.I):return None
    if re.search(r'\bremote\b',near,re.I) and not re.search(r'hybrid|on.site|onsite',near,re.I):return None
    mode='Hybrid' if re.search(r'hybrid work|hybrid schedule',content,re.I) else 'Not specified'
    # Segment markup preserves preferred vs required sections for the experience parser.
    return make(title,company,'Colorado Springs, CO',link,body,'Employer careers · public job posting',mode)

def employer_page(spec):
    company,url=spec;page=get(url,as_json=False);parser=Links();parser.feed(page);out=[];seen=set()
    for href,title in parser.links:
        link=urllib.parse.urljoin(url,href)
        if not candidate_title(title) or link in seen or not re.search(r'/jobs/\d+(?:[\-/?]|$)|/job/\w|/jobs/[\w-]+-[0-9a-f]{8}-|/apply/[A-Za-z0-9]+/|/[0-9A-Fa-f]{32}/job/',link):continue
        if urllib.parse.urlsplit(link).netloc!=urllib.parse.urlsplit(url).netloc:continue
        if re.search(SENIOR,title,re.I):continue
        seen.add(link)
        if len(seen)>18:break
        try:
            out.append(posting_from_page(company,link,title,get(link,as_json=False)))
        except Exception as e:print(company,'detail',type(e).__name__)
    return out

def refresh_local_seed(spec):
    company,url,title=spec
    page=get(url,as_json=False)
    if re.search(CLOSED_PATTERN,clean(visible_html(page)),re.I):
        return [{'url':url,'closed':True}]
    item=posting_from_page(company,url,title,page)
    return [item] if item else []

def adzuna(spec):
    city,query=spec
    params={'app_id':os.environ['ADZUNA_APP_ID'],'app_key':os.environ['ADZUNA_APP_KEY'],'what':query,'results_per_page':30,'max_days_old':21,'content-type':'application/json'}
    params['where']=city
    rows=get('https://api.adzuna.com/v1/api/jobs/us/search/1?'+urllib.parse.urlencode(params)).get('results',[]);out=[]
    for j in rows:
        loc=j.get('location',{}).get('display_name','')
        item=make(j.get('title',''),j.get('company',{}).get('display_name',''),loc,j.get('redirect_url',''),j.get('description',''),'Adzuna · verify original employer',posted=str(j.get('created',''))[:10])
        if item:
            item['leadType']='indexed'
            # Adzuna may provide predicted salary; never present estimates as posted compensation.
            if not j.get('salary_is_predicted') and j.get('salary_min') and j.get('salary_max'):
                item['salary']=f"${j['salary_min']:,.0f} – ${j['salary_max']:,.0f}"
            out.append(evaluate(item))
    return out
def usajobs(spec):
    city,query=spec
    params={'Keyword':query,'ResultsPerPage':50,'DatePosted':30}
    params['LocationName']=city
    result=get('https://data.usajobs.gov/api/Search?'+urllib.parse.urlencode(params),headers={'Host':'data.usajobs.gov','User-Agent':os.environ['USAJOBS_EMAIL'],'Authorization-Key':os.environ['USAJOBS_API_KEY']})
    out=[]
    for row in result.get('SearchResult',{}).get('SearchResultItems',[]):
        j=row.get('MatchedObjectDescriptor',{});d=j.get('UserArea',{}).get('Details',{})
        loc=j.get('PositionLocationDisplay','');mode='Remote' if d.get('RemoteIndicator') is True else ''
        desc=' '.join(str(x or '') for x in [d.get('JobSummary'),j.get('QualificationSummary'),d.get('Requirements')])
        item=make(j.get('PositionTitle',''),j.get('OrganizationName',''),loc,j.get('PositionURI',''),desc,'USAJOBS · federal posting',mode,posted=str(j.get('PublicationStartDate',''))[:10],deadline=str(j.get('ApplicationCloseDate',''))[:10])
        if item:
            salaries=j.get('PositionRemuneration',[])
            if salaries:
                pay=salaries[0]
                if pay.get('MinimumRange') and pay.get('MaximumRange'):item['salary']=str(pay['MinimumRange'])+' – '+str(pay['MaximumRange'])+' '+str(pay.get('RateIntervalCode',''))
            out.append(item)
    return out
LEVER.append(('palantir','Palantir'))
ASHBY.append(('shield','Shield AI'))
WORKDAY += [('crowdstrike','wd5','crowdstrikecareers','CrowdStrike'),
            ('sierraspace','wd1','Sierra_Space_External_Career_Site','Sierra Space')]

def employer_directory(spec):
    if __package__:
        from .direct_careers import collect
    else:
        from direct_careers import collect
    company=spec[0]
    status,rows=collect(company)
    if status['status']=='unavailable':raise ValueError(company)
    for row in rows:
        title,loc,url=row['title'],row['location'],row['url']
        if not region(loc) or not track(title):continue
        try:
            if company=='Lunar Outpost':
                description=get(url+'/detail').get('description','')
            else:
                description=job_schema(get(url,as_json=False)).get('description','')
            yield make(title,company,loc,url,description,'Employer careers')
        except (ValueError,AttributeError,OSError):continue

def collect_task(task):
    fn,spec=task
    try:return True,[j for j in fn(spec) if j]
    except Exception as e: print(spec[:2],type(e).__name__);return False,[]
def live_enough(job,today):
    try:
        if job.get('deadline') and datetime.date.fromisoformat(job['deadline'][:10])<today:return False
        stamp=job.get('verified') or job.get('checked')
        return bool(stamp and 0<=(today-datetime.date.fromisoformat(stamp[:10])).days<=14)
    except (ValueError,TypeError):return False

def job_order(j,today=None):
    today=today or date_today()
    try:urgent=max(0,8-(datetime.date.fromisoformat(j.get('deadline','')[:10])-today).days)
    except (ValueError,TypeError):urgent=0
    return (1 if j.get('studentTiming',{}).get('status')=='mismatch' else 0,{'recommended':0,'verify':1,'stretch':2,'exclude':3}.get(j.get('fitBand'),3),-j.get('profileScore',j['score'])-.5*urgent+(4 if j.get('leadType')=='indexed' else 0),j['title'].lower(),j['company'].lower())

def select(jobs,today=None):
    today=today or date_today();unique={}
    for row in jobs:
        if row.get('leadType')=='directory' or not live_enough(row,today):continue
        states=regions_for(row.get('location',''),row.get('workplace',''))
        url=clean_url(row.get('url',''))
        cat=track(row.get('title',''),' '.join([row.get('about','')]+row.get('requirements',[])+row.get('skills',[])))
        if not states or not url or not cat or re.search(r'\b(technician|inspector|electrician|installer)\b',row.get('title',''),re.I):continue
        j=evaluate(dict(row,url=url,state=states[0],states=states,track=cat))
        if j['fitBand']=='exclude':continue
        key=(j['company'].lower(),re.sub(r'[^a-z0-9]+',' ',j['title'].lower()).strip(),tuple(sorted(states)))
        if key not in unique or job_order(j,today)<job_order(unique[key],today):unique[key]=j
    out={}
    # Each region × specialty × career-stage pool is retained independently.
    # Ten are displayed for whichever grouping/filter the reader selects.
    for state in REGIONS:
        for cat,_ in TRACKS:
            for step in ['Internship / co-op','Graduate / entry level','Early-career professional']:
                rows=sorted((j for j in unique.values() if state in j['states'] and j['track']==cat and j['stage']==step),key=lambda j:job_order(j,today))
                for j in employer_rounds(rows)[:12]:out.setdefault(j['url'],j)
    return sorted(out.values(),key=lambda j:job_order(j,today))

def legacy_rows(old):
    stamp=str(old.get('updated',''))[:10]
    for row in old.get('jobs',[]):
        if row.get('track') and row.get('checked'):
            yield row;continue
        if not row.get('url') or not stamp:continue
        reqs=row.get('requirements',[])
        exp=[line for line in reqs if line.startswith('Experience:')]
        # Legacy parsing did not distinguish mandatory and preferred requirements.
        yield dict(row,checked=stamp,leadType='indexed',experience=exp,requiredYears=required_years(exp),skills=[],
                   explicitCautions=['Earlier collection; review current posting and required versus preferred experience'],
                   requirements=reqs,about=row.get('companyDescription',''),stage=stage(row.get('title','')))

def collect_careers(old):
    today=date_today()
    pages=[('SAIC','https://jobs.saic.com/search/jobs/in/'+city) for city in ('colorado-springs','denver','seattle','bellevue','chicago')]
    pages += [('Leidos','https://careers.leidos.com/search/cfm15/'+city+'/jobs') for city in ('colorado-springs','denver','seattle','bellevue','chicago')]
    pages += LOCAL_PAGES
    pages += [('BAE Systems','https://jobs.baesystems.com/global/en/search-results'),('Optiver','https://optiver.com/working-at-optiver/'),('General Dynamics Mission Systems','https://careers-gdms.icims.com/jobs/search')]
    tasks=[(employer_directory,(company,)) for company in ('Redwire','Lunar Outpost')]+[(greenhouse,b) for b in BOARDS]+[(lever,b) for b in LEVER]+[(ashby,b) for b in ASHBY]+[(workday,(*b,city)) for b in WORKDAY for city in (CITIES+['Louisville','Centennial','Remote'] if b[0]=='sierraspace' else CITIES)]+[(employer_page,b) for b in pages]
    seed=Path('public/data/career-leads.json')
    seeds=json.loads(seed.read_text()).get('jobs',[]) if seed.exists() else []
    tasks += [(refresh_local_seed,(j['company'],j['url'],j['title'])) for j in seeds if j.get('localSource') and j.get('employerPage') and j.get('checked','')<today.isoformat()]
    areas=['Colorado Springs, CO','Denver, CO','Boulder, CO','Seattle, WA','Bellevue, WA','Chicago, IL']
    queries=['2027 electrical engineering new grad','FPGA Verilog engineer','FPGA intern','embedded firmware intern','electrical engineering co-op','DSP signal processing engineer','RF engineer I','hardware test engineer','electrical engineering intern','graduate FPGA engineer']
    if os.getenv('ADZUNA_APP_ID') and os.getenv('ADZUNA_APP_KEY'):tasks += [(adzuna,(area,q)) for area in areas for q in queries]
    if os.getenv('USAJOBS_EMAIL') and os.getenv('USAJOBS_API_KEY'):tasks += [(usajobs,(area,q)) for area in areas for q in queries]
    with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:results=list(pool.map(collect_task,tasks))
    closed={clean_url(j['url']) for ok,rows in results for j in rows if j.get('closed')}
    jobs={clean_url(j['url']):j for ok,rows in results for j in rows if j and not j.get('closed') and clean_url(j['url']) not in closed}
    for j in seeds:
        if live_enough(j,today) and clean_url(j['url']) not in closed:jobs.setdefault(clean_url(j['url']),j)
    # Preserve only recently checked old leads on partial outages. Do not invent
    # vacancies from search result pages or re-date old checks.
    if not all(ok for ok,_ in results):
        for j in legacy_rows(old):
            if live_enough(j,today) and clean_url(j['url']) not in closed:jobs.setdefault(clean_url(j['url']),j)
    selected,history=track_discoveries(select(jobs.values(),today),old,today)
    return dict(version=VERSION,jobs=selected,discoveryHistory=history,checked=sum(ok for ok,_ in results),total=len(results),
                updated=datetime.datetime.now(datetime.timezone.utc).isoformat(),collectionNote='Public employer postings and recently researched individual leads. Local employer checks run every edition. Confirm graduation, clearance, work authorization and application status; indexed leads need verification. Restricted boards are targeted search links, not automated imports.')

