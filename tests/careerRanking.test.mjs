import {test} from 'node:test';import assert from 'node:assert/strict';
import {regionsOf,rankJobs,careerGroups,priorityJobs,locationLabel,stageOf,savedJobId,studentTiming,jobPay,specialty,REGIONS} from '../src/careerRanking.js';
const day='2026-12-17';
const row=(i,location,title='Electrical Engineer I',extra={})=>({url:'https://example.com/job/'+i,company:'Company '+i,title,location,workplace:location.includes('Remote')?'Remote':'On-site',fitBand:'recommended',score:90,checked:day,...extra});
test('Washington DC is never a Seattle lead; multi-region and remote exclusions are recognized',()=>{
 assert.deepEqual(regionsOf(row(0,'Washington, District of Columbia, United States')),[]);
 assert.deepEqual(regionsOf(row(1,'Colorado Springs, CO; Seattle, WA; Washington, D.C.')),['COS','WA']);
 assert.deepEqual(regionsOf(row(2,'Remote, United States')),[]);
 assert.match(locationLabel(row(3,'Colorado Springs, CO; Seattle, WA; Boston, MA'),'WA'),/Seattle/);
});
test('each independent location and specialty displays ten opportunities',()=>{
 let i=0;const rows=[];for(const l of ['Colorado Springs, CO','Denver, CO','Seattle, WA','Chicago, IL'])for(const t of ['Electrical Engineer I','FPGA Engineer I','DSP Engineer I'])for(let n=0;n<14;n++)rows.push(row(++i,l,t));
 const ranked=rankJobs(rows,day);
 const regions=careerGroups(ranked);assert.equal(regions.length,4);for(const g of regions)assert.equal(g.rows.length,10);
 const specialties=careerGroups(ranked,{view:'specialty'});for(const g of specialties.filter(g=>g.rows.length))assert.equal(g.rows.length,10);
 const filtered=careerGroups(ranked,{view:'specialty',region:'WA',track:'FPGA / Digital Design'});assert.equal(filtered.length,1);assert.equal(filtered[0].rows.length,10);assert(filtered[0].rows.every(j=>regionsOf(j).includes('WA')));
});
test('priority summary never elevates a local stretch over compatible roles',()=>{
 const a=row(1,'Colorado Springs, CO','Electrical Engineer I',{fitBand:'stretch',score:64});
 const b=row(2,'Seattle, WA','DSP Engineer I',{fitBand:'recommended',score:90});
 const c=row(3,'Chicago, IL','FPGA Engineer Intern',{fitBand:'verify',score:78});
 assert.deepEqual(rankJobs([a,b,c],day).map(x=>x.url),[b.url,c.url,a.url]);
 assert.equal(priorityJobs([a,b,c])[0].url,b.url);
 assert.equal(stageOf(c),'Internship / co-op');
});
test('deadline, senior and saved-only filtering',()=>{
 const valid=row(1,'Seattle, WA','DSP Engineer I');
 const rows=[valid,row(2,'Seattle, WA','Senior DSP Engineer'),row(3,'Seattle, WA','RF Engineer',{deadline:'2026-12-16'}),row(4,'Seattle, WA','Electrical Engineer',{requiredYears:4})];
 const ranked=rankJobs(rows,day);assert.deepEqual(ranked.map(j=>j.url),[valid.url]);
 assert.equal(careerGroups(ranked,{region:'WA',savedOnly:true,saved:{['job:'+valid.url]:valid}})[0].rows.length,1);
 assert.equal(careerGroups(ranked,{region:'WA',savedOnly:true,saved:{}})[0].rows.length,0);
});

test('a previously saved Greenhouse vacancy remains starred after URL changes',()=>{
 const old='https://boards.greenhouse.io/anduril/jobs/123?gh_jid=123';
 const j=row(5,'Colorado Springs, CO','Electrical Engineer I',{url:'https://job-boards.greenhouse.io/anduril/jobs/123'});
 const saved={['job:'+old]:{url:old,kind:'job'}};
 assert.equal(savedJobId(j,saved),'job:'+old);
 assert.equal(careerGroups(rankJobs([j],day),{region:'COS',savedOnly:true,saved})[0].rows.length,1);
});

test('student brief excludes incompatible enrollment, pre-graduation starts and experienced roles',()=>{
 const grad=row(1,'Chicago, IL','Graduate FPGA Engineer',{requirements:['Graduation December 2026–June 2027'],fitBand:'verify',score:78,profileScore:105});
 const incompatible=row(2,'Chicago, IL','FPGA Engineer Intern Summer 2027',{requirements:['Graduation December 2027–June 2028'],score:96});
 const spring=row(3,'Colorado Springs, CO','FPGA Engineer Intern Spring 2027',{score:92});
 const professional=row(4,'Seattle, WA','RF Engineer',{score:96,requiredYears:2});
 const rotation=row(5,'Seattle, WA','Electrical Engineer I (2027 Starts)',{score:90});
 const soon=row(6,'Seattle, WA','Electrical Engineer I',{requirements:['Immediate start'],score:96});
 const masters=row(7,'Seattle, WA','FPGA Engineer Intern',{requirements:['Must be currently pursuing a Master’s degree'],score:96});
 assert.equal(studentTiming(grad).status,'aligned');
 assert.equal(studentTiming(incompatible).status,'mismatch');
 assert.equal(studentTiming(masters).status,'mismatch');
 assert.equal(studentTiming(soon).status,'mismatch');
 const selected=priorityJobs([grad,incompatible,spring,professional,rotation,soon,masters],day);
 assert.equal(selected.length,3);
 assert.deepEqual(new Set(selected.map(x=>x.url)),new Set([grad.url,spring.url,rotation.url]));
 assert.equal(priorityJobs([incompatible,professional,soon,masters],day).length,0);
});

test('exact metros in relocation order; reject remote, ambiguous or outlying locations',()=>{
 assert.deepEqual(REGIONS.map(([k,label])=>label),['Colorado Springs','Denver Metro','Seattle / Bellevue','Chicago Metro']);
 assert.deepEqual(regionsOf(row(1,'Broomfield, CO; Colorado Springs, CO; Bellevue, WA; Chicago, IL')),['COS','DEN','WA','IL']);
 assert.deepEqual(regionsOf(row(2,'Colorado Springs, CO','Electrical Engineer I',{workplace:'Remote'})),[]);
 assert.deepEqual(regionsOf(row(3,'Colorado Springs, CO','Electrical Engineer I',{workplace:'Hybrid'})),['COS']);
 for(const l of ['Fort Collins, Colorado','Rockford, IL','Washington, United States','Colorado, United States','Aurora, Kentucky'])assert.deepEqual(regionsOf(row(4,l)),[],l);
 assert.deepEqual(regionsOf(row(5,'Aurora, Illinois')),['IL']);
 assert.deepEqual(regionsOf(row(6,'Aurora, Colorado')),['DEN']);
 assert.equal(locationLabel(row(7,'Seattle, WA; Colorado Springs, CO'),'COS'),'Colorado Springs, CO · +1 other location');
});
test('reject hiring and non-engineering roles even in cached feeds with a hardware track',()=>{
 const wrong=['Technical Recruiter – Hardware','Technical Sourcer – Hardware','Marketing Systems Engineer','Desktop Systems Engineer','Hardware Sales Engineer','Mechanical Integration and Test Engineer'].map((title,i)=>row(i,'Denver, CO',title,{track:'Electrical / Hardware',requirements:['Electrical engineering']}));
 assert.equal(rankJobs(wrong,day).length,0);
 assert.equal(specialty(row(20,'Seattle, WA','Systems Engineer - Global Development Platform',{about:'Enterprise desktop infrastructure'})),null);
 assert.equal(specialty(row(21,'Seattle, WA','Systems Engineer',{about:'RF electronics testing'})),'Systems / Test');
 assert.equal(specialty(row(22,'Seattle, WA','FPGA Engineer Intern')),'FPGA / Digital Design');
});
test('pay estimates distinguish real listing pay, hourly internships, and regional market bounds',()=>{
 const posted=row(1,'Colorado Springs, CO','Electrical Engineer I',{salary:'$90,000–$110,000'});
 assert.equal(jobPay(posted).kind,'listed');assert.equal(jobPay(posted).label,posted.salary);
 const cos=jobPay(row(2,'Colorado Springs, CO','Electrical Engineer I',{salary:'Not shared'}));assert.equal(cos.kind,'estimate');assert.equal(cos.label,'Est. $85–95k/yr');assert.match(cos.reason,/not experience-specific/);
 assert.equal(jobPay(row(3,'Denver, CO','Electrical Engineer I')).label,'Est. $80–100k/yr');
 assert.equal(jobPay(row(4,'Bellevue, WA','Electrical Engineer I')).label,'Est. $95–110k/yr');
 assert.equal(jobPay(row(5,'Chicago, IL','Electrical Engineer I')).label,'Est. $75–95k/yr');
 assert.equal(jobPay(row(6,'Denver, CO','FPGA Engineer Intern')).label,'Est. $22–35/hr');
 assert.equal(jobPay(row(7,'Denver, CO; Seattle, WA','Electrical Engineer I'),'DEN').label,'Est. $80–100k/yr');
});

test('a suitable local student lead is shown first where available',()=>{
 const local=row(1,'Colorado Springs, CO','Electrical Engineer I',{fitBand:'verify',score:78});
 const longTerm=row(2,'Seattle, WA','FPGA Engineer I (2027 Starts)',{score:96});
 assert.equal(priorityJobs([longTerm,local],day)[0].url,local.url);
 assert.equal(priorityJobs([longTerm,{...local,fitBand:'stretch'}],day)[0].url,longTerm.url);
});

test('default Washington shortlist is balanced without hiding explicitly searched employers',()=>{
 const rows=Array.from({length:9},(_,i)=>row(i,'Seattle, WA','Electrical Engineer I '+i,{company:'SpaceX',score:99}));
 rows.push(row(10,'Seattle, WA','FPGA Engineer I',{company:'Astronics'}),row(11,'Seattle, WA','RF Engineer I',{company:'Impinj'}),row(12,'Seattle, WA','DSP Engineer I',{company:'Helion'}));
 const ranked=rankJobs(rows,day);const list=careerGroups(ranked,{region:'WA'})[0].rows;
 assert.equal(list.filter(j=>j.company==='SpaceX').length,2);assert.equal(new Set(list.slice(0,4).map(j=>j.company)).size,4);
 assert.equal(careerGroups(ranked,{region:'WA',query:'SpaceX'})[0].rows.length,9);
});
