export const REGIONS=[['CO','Colorado Springs & Front Range'],['WA','Seattle & Puget Sound'],['IL','Chicago metro'],['REMOTE','Remote · United States']];
export const TRACKS=['DSP / RF & Communications','FPGA / Digital Design','Embedded / Firmware','Electrical / Hardware','Systems / Test','Quant / Low-latency Engineering'];
export const STAGES=['Internship / co-op','Graduate / entry level','Early-career professional'];
const REGION_PATTERNS={CO:/\b(colorado springs|colorado|CO|denver|boulder|broomfield|fort collins|golden|longmont|centennial|littleton|aurora|louisville|brighton|berthoud|loveland|peterson|schriever)\b/i,WA:/\b(WA|washington state|seattle|redmond|bellevue|everett|kent|renton|tacoma|bothell|bremerton|keyport|puget sound)\b|\bWashington,\s*(?:United States|USA)\b/i,IL:/\b(IL|illinois|chicago|schaumburg|naperville|rolling meadows|arlington heights|downers grove|elk grove|des plaines|lake forest)\b/i,REMOTE:/\bremote\b|work from home|telecommut/i};
const BAND_ORDER={recommended:0,verify:1,stretch:2,exclude:3};
const trackRules=[['Quant / Low-latency Engineering',/quantitative (?:engineer|developer|software)|quant developer|low.latency (?:engineer|developer|systems)|trading systems engineer/i],['DSP / RF & Communications',/\bdsp\b|signal processing|\brf\b|radio frequency|radar|signal integrity|communications? engineer|antenna|microwave/i],['FPGA / Digital Design',/\bfpga\b|\bhdl\b|\basic\b|rtl design|digital design|digital logic/i],['Embedded / Firmware',/embedded|firmware|microcontroller|avionics software/i],['Electrical / Hardware',/electrical|electronics|hardware|avionics|pcb|controls|instrumentation|power engineer/i],['Systems / Test',/systems? engineer|integration|test engineer|verification|validation|quality engineer/i]];
export function specialty(job){return job.track||trackRules.find(([,p])=>p.test(job.title||''))?.[0]||null}
export function stageOf(job){return job.stage||(/\bintern(?:ship)?\b|co.op/i.test(job.title)?STAGES[0]:/\b(?:graduate|entry.level|early career|new grad|junior|associate|engineer i(?!i)|202[78])\b/i.test(job.title)?STAGES[1]:STAGES[2])}
export function regionsOf(job){
 const loc=job.location||'',mode=job.workplace||'';
 if(REGION_PATTERNS.REMOTE.test(loc+' '+mode)&&!/hybrid|no remote|not remote|on.site|onsite|remote sensing/i.test(loc+' '+mode)&&!/\b(Canada|UK|Europe|India|Germany|Australia|APAC)\b/i.test(loc))return ['REMOTE'];
 if(Array.isArray(job.states)&&job.states.length)return job.states.filter(r=>r!=='REMOTE'&&REGIONS.some(([k])=>k===r));
 const parts=loc.split(/;|\s+\|\s+/).map(p=>p.replace(/Washington\s*,?\s*(?:D\.?\s*C\.?|District of Columbia)|District of Columbia/gi,''));
 return REGIONS.filter(([key])=>key!=='REMOTE'&&parts.some(p=>REGION_PATTERNS[key].test(p))).map(([key])=>key);
}
export function locationLabel(job,region='All'){
 const loc=job.location||'Location not stated',parts=loc.split(';').map(s=>s.trim()).filter(Boolean);
 const matches=parts.filter(p=>region==='All'?REGIONS.some(([k])=>k!=='REMOTE'&&REGION_PATTERNS[k].test(p)&&!/Washington\s*,?\s*(?:D\.?\s*C\.?|District of Columbia)/i.test(p)):REGION_PATTERNS[region]?.test(p)&&!/Washington\s*,?\s*(?:D\.?\s*C\.?|District of Columbia)/i.test(p));
 if(parts.length<3||!matches.length)return loc;
 const chosen=matches.slice(0,2).map(p=>p.replace(/,\s*United States$/i,''));
 return chosen.join(' · ')+(parts.length>chosen.length?' · +'+(parts.length-chosen.length)+' locations':'');
}
export function jobIdentity(url){
 try{const u=new URL(url);const id=u.searchParams.get('gh_jid')||(/greenhouse\.io$/i.test(u.hostname)?u.pathname.match(/\/jobs\/(\d+)/)?.[1]:null);
 if(id)return 'greenhouse:'+id;
 for(const k of [...u.searchParams.keys()])if(/^utm_|^(gh_src|lever-source|source|ref)$/i.test(k))u.searchParams.delete(k);
 u.hash='';u.searchParams.sort();return u.toString().replace(/\/$/,'');
 }catch{return String(url||'')}
}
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
export function rankJobs(jobs,today=dateStamp()){
 const seenURL=new Set(),seenRole=new Set(),urgency=j=>j.deadline?Math.max(0,8-(Date.parse(j.deadline)-Date.parse(today))/86400000):0;
 return (jobs||[]).filter(j=>j.url&&j.title&&j.company&&specialty(j)&&regionsOf(j).length&&j.leadType!=='directory'&&fitOf(j).band!=='exclude'&&(!j.deadline||j.deadline>=today)&&!(/\b(senior|sr\.?|principal|staff|lead|manager|director|chief|architect|technician|inspector|intern conversion)\b/i.test(j.title))&&(!Number.isInteger(j.requiredYears)||j.requiredYears<4))
 .sort((a,b)=>(BAND_ORDER[fitOf(a).band]??3)-(BAND_ORDER[fitOf(b).band]??3)||Number(a.leadType==='indexed')-Number(b.leadType==='indexed')||(fitOf(b).score+.5*urgency(b))-(fitOf(a).score+.5*urgency(a))||String(b.posted||b.checked||'').localeCompare(String(a.posted||a.checked||''))||a.company.localeCompare(b.company)||a.title.localeCompare(b.title))
 .filter(j=>{const key=[j.company,j.title,regionsOf(j).sort().join(',')].join('|').toLowerCase();const urlKey=jobIdentity(j.url);if(seenURL.has(urlKey)||seenRole.has(key))return false;seenURL.add(urlKey);seenRole.add(key);return true});
}
export function careerGroups(ranked,{view='location',region='All',track='All specialties',stage='All stages',query='',savedOnly=false,saved={}}={}){
 const q=query.trim().toLowerCase();
 const filtered=ranked.filter(j=>(region==='All'||regionsOf(j).includes(region))&&(track==='All specialties'||specialty(j)===track)&&(stage==='All stages'||stageOf(j)===stage)&&(!savedOnly||saved[savedJobId(j,saved)])&&(!q||[j.title,j.company,j.location,specialty(j),...(j.skills||[])].join(' ').toLowerCase().includes(q)));
 return (view==='location'?REGIONS.filter(([key])=>region==='All'||key===region).map(([key,label])=>({key,label,rows:filtered.filter(j=>regionsOf(j).includes(key)).slice(0,10)})):TRACKS.filter(key=>track==='All specialties'||key===track).map(key=>({key,label:key,rows:filtered.filter(j=>specialty(j)===key).slice(0,10)})));
}
export function priorityJobs(jobs){
 const ranked=rankJobs(jobs),selected=[],companies=new Set();
 for(const j of ranked){if(companies.has(j.company))continue;selected.push(j);companies.add(j.company);if(selected.length===3)return selected}
 for(const j of ranked){if(!selected.includes(j))selected.push(j);if(selected.length===3)break}
 return selected;
}
