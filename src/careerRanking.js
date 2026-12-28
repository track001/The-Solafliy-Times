import {deskURLIdentity} from './deskLinks.js';
export const REGIONS=[['COS','Colorado Springs'],['DEN','Denver Metro'],['WA','Seattle / Bellevue'],['IL','Chicago Metro']];
export const REGION_NOTES={COS:'Local priority',DEN:'Intermediate option · includes nearby Boulder',WA:'Long-term option · Puget Sound',IL:'Long-term option'};
export const TRACKS=['DSP / RF & Communications','FPGA / Digital Design','Embedded / Firmware','Electrical / Hardware','Systems / Test','Quant / Low-latency Engineering'];
export const STAGES=['Internship / co-op','Graduate / entry level','Early-career professional'];
const REGION_PATTERNS={
 COS:/\b(?:Colorado Springs|Manitou Springs|Monument|Fountain|Falcon|Peyton|Black Forest|Woodland Park|Security-Widefield|Fort Carson|Peterson|Schriever|Air Force Academy|USAFA)\b/i,
 DEN:/\b(?:Denver|Boulder|Centennial|Littleton|Aurora|Broomfield|Longmont|Golden|Castle Rock|Englewood|Louisville|Westminster|Lafayette|Brighton|Highlands Ranch|Lakewood|Arvada|Thornton|Parker|Wheat Ridge|Commerce City|Northglenn|Dacono|Erie)\b/i,
 WA:/\b(?:Seattle|Bellevue|Redmond|Everett|Kent|Renton|Tacoma|Kitsap|Keyport|Bremerton|Silverdale|Bothell|Puget Sound|Tukwila|Woodinville|Kirkland|Issaquah|Sammamish|Auburn|Federal Way|Mercer Island|Snohomish)\b/i,
 IL:/\b(?:Chicago|Schaumburg|Rolling Meadows|Arlington Heights|Naperville|Downers Grove|Elk Grove|Des Plaines|Lake Forest|Lombard|Northbrook|Evanston|Skokie|Oak Brook|Aurora|Elgin|Lisle|Rosemont|Bolingbrook|Hoffman Estates|Deerfield|Bannockburn|Buffalo Grove)\b/i
};
const STATE={COS:'CO',DEN:'CO',WA:'WA',IL:'IL'};
const NON_ENGINEERING=/\b(?:recruit(?:er|ing|ment)|sourcer|talent acquisition|talent sourcing|staffing|human resources|hr generalist|people operations|people partner|marketing|sales|business development|business operations|account executive|customer success|procurement|buyer|payroll|finance analyst|financial analyst|administrative|desktop|help[ -]?desk|it support|it technician|electrician|installer|inspector|technician|lab specialist|technologist)\b/i;
const HARDWARE_SIGNAL=/\b(?:electrical|electronic(?:s)?|fpga|asic|hdl|rtl|verilog|systemverilog|vhdl|dsp|rf|radio frequency|signal processing|firmware|embedded|avionics|pcb|pcba|digital logic|circuit|microcontroller|antenna|microwave|electromagnetic|signal integrity|semiconductor|hardware test|hardware verification|controls engineering|electrical test|radar|instrumentation)\b/i;
const ROLE_WORD=/\b(?:engineer(?:ing)?|developer|designer|scientist|researcher|intern(?:ship)?|co[ -]?op|rtl design)\b/i;
const BAND_ORDER={recommended:0,verify:1,stretch:2,exclude:3};
const trackRules=[['Quant / Low-latency Engineering',/quantitative (?:engineer|developer|software)|quant developer|low.latency (?:engineer|developer|systems)|trading systems engineer/i],['DSP / RF & Communications',/\bdsp\b|signal processing|\brf\b|radio frequency|radar|signal integrity|communications? engineer|antenna|microwave|electromagnetic/i],['FPGA / Digital Design',/\bfpga\b|\bhdl\b|\basic\b|rtl design|digital design|digital logic|physical design/i],['Embedded / Firmware',/embedded|firmware|microcontroller|avionics software/i],['Electrical / Hardware',/electrical|electronic(?:s)?|hardware|avionics|pcb|controls|instrumentation|power engineer/i],['Systems / Test',/systems? engineer|integration|test engineer|verification|validation|quality engineer/i]];
export function specialty(job){
 const title=job.title||'';
 if(NON_ENGINEERING.test(title)||!ROLE_WORD.test(title)||(/\b(?:mechanical|civil|chemical|structural)\b/i.test(title)&&!HARDWARE_SIGNAL.test(title)))return null;
 const evidence=[job.about,...(job.requirements||[]),...(job.skills||[])].join(' ');
 let cat=trackRules.find(([,p])=>p.test(title))?.[0]||null;
 if(!cat&&/\b(?:stem intern|engineering intern|applications engineer|project engineer)\b/i.test(title)&&/\belectrical (?:or computer )?engineering\b|\bEE\/ECE\b/i.test(evidence)){
   cat=/\b(?:fpga|rtl|verilog|vhdl)\b/i.test(evidence)?'FPGA / Digital Design':/\b(?:dsp|rf|signal processing)\b/i.test(evidence)?'DSP / RF & Communications':/\b(?:embedded|firmware|microcontrollers?)\b/i.test(evidence)?'Embedded / Firmware':'Electrical / Hardware';
 }
 if(['Systems / Test','Quant / Low-latency Engineering'].includes(cat)&&!HARDWARE_SIGNAL.test([title,job.about,...(job.requirements||[]),...(job.skills||[])].join(' ')))return null;
 return cat;
}
export function stageOf(job){return job.stage||(/\bintern(?:ship)?\b|co.op/i.test(job.title)?STAGES[0]:/\b(?:graduate|entry.level|early career|new grad|junior|associate|engineer i(?!i)|202[78])\b/i.test(job.title)?STAGES[1]:STAGES[2])}
const locationParts=loc=>String(loc||'').split(/;|\s+\|\s+|\s+\/\s+|\n/).map(p=>p.trim()).filter(Boolean);
function regionPart(part){
 if(/Washington\s*,?\s*(?:D\.?\s*C\.?|District of Columbia)|\bDistrict of Columbia\b/i.test(part))return [];
 if(/,\s*(?:California|CA|Texas|TX|Oregon|OR|Ohio|OH|Kentucky|KY|Utah|UT|Arizona|AZ|Virginia|VA|Georgia|GA|New York|NY|Massachusetts|MA|Florida|FL|Alabama|AL|Maryland|MD|Nevada|NV|Michigan|MI|Indiana|IN|Wisconsin|WI|New Jersey|NJ|Canada|UK|United Kingdom)\b/i.test(part))return [];
 const states=[['CO',/\bColorado\b|(?:^|[,\s])CO\b/i],['WA',/\bWashington(?: State)?\b|(?:^|[,\s])WA\b/i],['IL',/\bIllinois\b|(?:^|[,\s])IL\b/i]].filter(([,p])=>p.test(part)).map(([k])=>k);
 if(!states.length&&/^\s*Aurora(?:,?\s+United States)?\s*$/i.test(part))return [];
 return REGIONS.filter(([k])=>(!states.length||states.includes(STATE[k]))&&REGION_PATTERNS[k].test(part)).map(([k])=>k);
}
export function regionsOf(job){
 const loc=job.location||'',mode=job.workplace||'';
 const remote=/\bremote\b|work from home|home.based|telecommut/i,onsite=/\bhybrid\b|no remote|not remote|non.remote|on.site|onsite/i;
 if(remote.test(mode)&&!onsite.test(mode))return [];
 if(remote.test(loc)&&!onsite.test(loc+' '+mode)&&!/remote sensing/i.test(loc))return [];
 const found=new Set(locationParts(loc).flatMap(regionPart));
 return REGIONS.map(([key])=>key).filter(k=>found.has(k));
}
export function locationLabel(job,region='All'){
 const loc=job.location||'Location not stated',parts=locationParts(loc);
 const matches=parts.flatMap(p=>{const keys=regionPart(p);return (region==='All'?keys.length:keys.includes(region))?[{p,order:REGIONS.findIndex(([k])=>keys.includes(k))}]:[]}).sort((a,b)=>a.order-b.order);
 if(!matches.length)return loc;
 const chosen=matches.slice(0,2).map(({p})=>p.replace(/,\s*United States$/i,''));
 return chosen.join(' · ')+(parts.length>chosen.length?' · +'+(parts.length-chosen.length)+' other location'+(parts.length-chosen.length===1?'':'s'):'');
}
// Local lower-market wage benchmarks for EE (SOC 17-2071), BLS May 2025 via O*NET/My Next Move.
// These are occupation percentiles, NOT employer offers or measured experience bands.
const PAY_MARKETS={
 COS:{p10:86020,p25:91960,p50:118250,url:'https://www.mynextmove.org/profile/wages/17-2071.00?st=CO'},
 DEN:{p10:80350,p25:98230,p50:119020,url:'https://www.mynextmove.org/profile/wages/17-2071.00?st=CO'},
 WA:{p10:98130,p25:109330,p50:140210,url:'https://www.onetonline.org/link/localwages/17-2071.00?st=WA'},
 IL:{p10:76660,p25:92320,p50:113520,url:'https://www.onetonline.org/link/localwages/17-2071.00?zip=60601'}
};
export function jobPay(job,region='All'){
 const listed=String(job.salary||'').trim();
 if(/\d/.test(listed)&&!/(?:not shared|not disclosed|not available|not provided|unavailable|estimate|predicted|unknown)/i.test(listed))return {kind:'listed',label:listed,reason:'Pay captured from the listing. Confirm pay period, compensation type and location in the original posting.'};
 const missing='No numerical compensation was captured. The posting may use a separate pay section or omit it; the exact reason is unknown. Verify the original posting.';
 if(stageOf(job)===STAGES[0])return {kind:'estimate',label:'Est. $22–35/hr',reason:missing+' Broad internship estimate around the reported $27/hr EE co-op/intern average; not city-specific or guaranteed.',sources:[{label:'UW–Madison EE co-op/intern wages, 2025–26',url:'https://ecs.wisc.edu/employers/'}]};
 const keys=region==='All'?regionsOf(job):[region];
 const markets=keys.filter(k=>PAY_MARKETS[k]).map(k=>({key:k,...PAY_MARKETS[k]}));
 if(!markets.length)return {kind:'estimate',label:'Estimate unavailable',reason:missing+' A local engineering benchmark could not be matched.',sources:[]};
 const experienced=stageOf(job)===STAGES[2]&&(job.requiredYears??0)>=2;
 const low=Math.floor(Math.min(...markets.map(m=>experienced?m.p25:m.p10))/5000)*5;
 const high=Math.ceil(Math.max(...markets.map(m=>experienced?m.p50:m.p25))/5000)*5;
 const named=markets.map(m=>REGIONS.find(([k])=>k===m.key)[1]).join(' / ');
 return {kind:'estimate',label:'Est. $'+low+'–'+high+'k/yr',reason:missing+' Approximate '+named+' EE market benchmark: 2025 BLS occupational '+(experienced?'25th to 50th':'10th to 25th')+' wage percentiles, rounded outward. These are not experience-specific salary data; specialty, employer, location and total compensation can differ.',sources:[...new Map(markets.map(m=>[m.url,{label:'BLS 2025 EE wage data · '+REGIONS.find(([k])=>k===m.key)[1],url:m.url}])).values()]};
}
export function jobIdentity(url){return deskURLIdentity(url,'job');}
export function savedJobId(job,saved){
 const direct='job:'+job.url;
 if(saved[direct])return direct;
 const identity=jobIdentity(job.url);
 return Object.keys(saved).find(k=>k.startsWith('job:')&&jobIdentity(saved[k]?.url||k.slice(4))===identity)||direct;
}
export function fitOf(job){
 const band=job.fitBand||'verify';const score=Math.min(Number(job.score)||0,band==='recommended'?96:band==='stretch'?64:78);
 return {band,score,label:band==='recommended'?'Strong match':band==='stretch'?'Stretch opportunity':'Check qualifications',color:band==='recommended'?'#a7dbc0':band==='stretch'?'#c7a28b':'#e3c28d'};
}
const dateStamp=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Denver'}).format(new Date());
const locationBonus=j=>regionsOf(j).includes('COS')?4:regionsOf(j).includes('DEN')?2:0;
export function rankJobs(jobs,today=dateStamp()){
 const seenURL=new Set(),seenRole=new Set(),urgency=j=>j.deadline?Math.max(0,8-(Date.parse(j.deadline)-Date.parse(today))/86400000):0;
 return (jobs||[]).filter(j=>j.url&&j.title&&j.company&&specialty(j)&&regionsOf(j).length&&j.leadType!=='directory'&&fitOf(j).band!=='exclude'&&(!j.deadline||j.deadline>=today)&&!(/\b(senior|sr\.?|principal|staff|lead|manager|director|chief|architect|technician|inspector|intern conversion)\b/i.test(j.title))&&(!Number.isInteger(j.requiredYears)||j.requiredYears<4))
 .sort((a,b)=>Number(studentTiming(a).status==='mismatch')-Number(studentTiming(b).status==='mismatch')||(BAND_ORDER[fitOf(a).band]??3)-(BAND_ORDER[fitOf(b).band]??3)||((Number(b.profileScore)||fitOf(b).score)+locationBonus(b)+.5*urgency(b)-(b.leadType==='indexed'?4:0))-((Number(a.profileScore)||fitOf(a).score)+locationBonus(a)+.5*urgency(a)-(a.leadType==='indexed'?4:0))||String(b.posted||b.checked||'').localeCompare(String(a.posted||a.checked||''))||a.company.localeCompare(b.company)||a.title.localeCompare(b.title))
 .filter(j=>{const key=[j.company,j.title,regionsOf(j).sort().join(',')].join('|').toLowerCase();const urlKey=jobIdentity(j.url);if(seenURL.has(urlKey)||seenRole.has(key))return false;seenURL.add(urlKey);seenRole.add(key);return true});
}
// Keep the best suitable role per employer ahead of repeat listings. Do not fill a shortlist with one company.
export function diverseShortlist(rows,limit=10){
 const employer=j=>String(j.company||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
 const counts=new Map(),selected=[];
 const eligible=rows.filter(j=>studentTiming(j).status!=='mismatch');
 for(const round of [0,1])for(const j of eligible){const k=employer(j);if(selected.includes(j)||(counts.get(k)||0)!==round)continue;selected.push(j);counts.set(k,round+1);if(selected.length===limit)return selected;}
 return selected;
}
export function careerGroups(ranked,{view='location',region='All',track='All specialties',stage='All stages',query='',savedOnly=false,saved={}}={}){
 const q=query.trim().toLowerCase();
 const choose=rows=>q||savedOnly?rows.slice(0,10):diverseShortlist(rows);
 const filtered=ranked.filter(j=>(region==='All'||regionsOf(j).includes(region))&&(track==='All specialties'||specialty(j)===track)&&(stage==='All stages'||stageOf(j)===stage)&&(!savedOnly||saved[savedJobId(j,saved)])&&(!q||[j.title,j.company,j.location,specialty(j),...(j.skills||[])].join(' ').toLowerCase().includes(q)));
 return (view==='location'?REGIONS.filter(([key])=>region==='All'||key===region).map(([key,label])=>({key,label,rows:choose(filtered.filter(j=>regionsOf(j).includes(key)))})):TRACKS.filter(key=>track==='All specialties'||key===track).map(key=>({key,label:key,rows:choose(filtered.filter(j=>specialty(j)===key))})));
}
// Older editions may still be cached while a fresh collector run is building.
const monthNames=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const monthPattern='(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const gradRange=new RegExp('graduat\\w*.{0,80}?'+monthPattern+'\\s+(20\\d{2})\\s*(?:[-–—]|to|through|and)\\s*'+monthPattern+'\\s+(20\\d{2})','i');
export function studentTiming(job){
 if(job.studentTiming?.status)return job.studentTiming;
 const text=[job.title,job.about,...(job.requirements||[])].join(' '),stage=stageOf(job),result=(status,label,reason)=>({status,label,reason}),m=text.match(gradRange);
 if(stage===STAGES[0]&&/\b(?:must be|currently|only|required to be)\s+(?:currently\s+)?(?:enrolled in|pursuing|working toward)\s+(?:an?\s+)?(?:master[’']?s?|ph\.?d\.?|doctoral)\b/i.test(text)&&!/bachelor|undergraduate/i.test(text))return result('mismatch','Graduate enrollment required','Graduate-school enrollment is required; no master’s enrollment assumed.');
 if(stage===STAGES[1]&&/immediate start|start immediately|start asap|spring 2027 start|start in (?:January|February|March|April) 2027/i.test(text))return result('mismatch','Start before graduation','Check whether the employer accommodates a later start.');
 if(m){
  const date=(month,year)=>Number(year)*12+monthNames.indexOf(month.toLowerCase().slice(0,3));
  const grad=date('may','2027');
  if(grad<date(m[1],m[2])||grad>date(m[3],m[4]))return result('mismatch','Graduation window mismatch','Advertised window does not include May 2027; further enrollment is not assumed.');
  if(stage===STAGES[1])return result('aligned','2027 graduate pathway','Advertised graduation window includes May 2027; confirm start date.');
 }
 if(stage===STAGES[0]){
  const summer=/\bsummer\s+2027\b|\b2027\s+summer\b|\b(?:May|June|July|August)\s+\d{1,2},?\s+2027\b/i.test(text);
  if(summer&&/return(?:ing)? to (?:school|university|college)|returning student|penultimate year|semester remaining|enrolled after (?:the )?internship/i.test(text))return result('mismatch','Post-graduation enrollment required','Summer placement requires further enrollment; graduate enrollment is not assumed.');
  if(summer)return result('confirm','Summer 2027 · check enrollment','Check eligibility for an internship after or around May graduation.');
  if(/\b(?:spring|winter)\s+2027\b|\b(?:part.time|flexible hours)\b/i.test(text))return result('aligned','Student-compatible opportunity','Confirm placement schedule fits coursework.');
  return result('confirm','Internship / co-op · check timing','Confirm term dates and enrollment eligibility.');
 }
 if(stage===STAGES[1]){
  if(/immediate start|start immediately|start asap|spring 2027 start|start in (?:January|February|March|April) 2027/i.test(text))return result('mismatch','Start before graduation','Check whether the employer accommodates a later start.');
  if(/\b(?:fall|autumn|summer)\s+2027\b|\b(?:June|July|August|September|October|November|December)\s+2027\b|\b2027\s+(?:starts?|start dates?)\b|\bstart\w*[^.]{0,35}\b2027\b/i.test(text))return result('aligned','2027 graduate pathway','Confirm full-time start is after May graduation.');
  return result('confirm','Entry level · confirm start','Confirm start date after graduation.');
 }
 return result('postgrad','Post-graduation / experience check','Full-time or experience requirements not clearly aligned with student status.');
}
export function priorityJobs(jobs,today=dateStamp()){
 const ranked=rankJobs(jobs,today).filter(j=>['aligned','confirm'].includes(studentTiming(j).status)&&fitOf(j).band!=='stretch'&&(!Number.isInteger(j.requiredYears)||j.requiredYears<3))
 .sort((a,b)=>Number(!regionsOf(a).includes('COS'))-Number(!regionsOf(b).includes('COS'))||Number(studentTiming(a).status!=='aligned')-Number(studentTiming(b).status!=='aligned'));
 const selected=[],companies=new Set();
 for(const j of ranked){if(companies.has(j.company))continue;selected.push(j);companies.add(j.company);if(selected.length===3)return selected}
 for(const j of ranked){if(!selected.includes(j))selected.push(j);if(selected.length===3)break}
 return selected;
}
