import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {upcomingCompetitions,localCompetitionDay,eventDateLabel,validDay,fieldStatus,fieldValue,safeCompetitionLink,competitionBookmark,competitionResearchRequest,FIELD_STATUS,EVENT_STATUS} from '../src/climbingCompetitions.js';
const data=JSON.parse(readFileSync(new URL('../public/data/climbing-competitions.json',import.meta.url),'utf8'));
test('competition records have unique IDs and sources for every confirmed or estimated fact',()=>{
 assert.equal(data.schemaVersion,1);
 const ids=new Set();
 for(const e of data.events){
  assert.ok(e.id&&!ids.has(e.id));ids.add(e.id);assert.ok(e.title&&e.location&&validDay(e.checked));
  assert.ok(Object.hasOwn(EVENT_STATUS,e.status));assert.ok(e.date===null||validDay(e.date));
  const sourceIds=new Set(e.sources.map(s=>s.id));
  for(const s of e.sources)assert.ok(safeCompetitionLink(s.url));
  for(const f of [e.registration,...(e.fees||[]),...(e.schedule||[]),...(e.divisions||[]),...(e.details||[])].filter(Boolean)){
   assert.ok(Object.hasOwn(FIELD_STATUS,f.status));
   if(f.status!=='unknown')assert.ok(f.value&&f.sources?.length&&f.sources.every(s=>sourceIds.has(s)),e.title+': '+f.label);
   if(f.status==='estimated')assert.ok(f.note,'Estimates need rationale');
  }
 }
});
test('Gritstone official ticket prices and competition format are represented',()=>{
 const e=data.events.find(e=>e.id==='greeley-gritstone-2027-01-17');
 assert.ok(e);assert.equal(e.date,'2027-01-17');assert.equal(eventDateLabel(e),'Sun, Jan 17, 2027');
 assert.deepEqual(e.fees.map(f=>[f.label,f.value]),[['Open','$60'],['Citizens','$40'],['Spectator','$5']]);
 assert.equal(e.schedule[0].value,'7:30 AM');assert.equal(e.schedule[2].value,'11:00 AM');assert.equal(e.schedule[4].status,'estimated');
 assert.match(e.divisions[0].value,/V6–V8/);assert.match(e.divisions[1].value,/Five competitors/);
});
test('upcoming sorting hides past events, keeps same-day and unresolved-date events, deduplicates IDs',()=>{
 const events=[{id:'p',title:'Past',date:'2027-01-16'},{id:'f',title:'Future',date:'2027-02-01'},{id:'t',title:'Today',date:'2027-01-17'},{id:'u',title:'Unknown',date:null},{id:'m',title:'Multi-day',date:'2027-01-16',endDate:'2027-01-18'},{id:'t',title:'Duplicate',date:'2027-01-17'}];
 assert.deepEqual(upcomingCompetitions({events},'2027-01-17').map(e=>e.id),['m','t','f','u']);
 assert.equal(localCompetitionDay(new Date('2027-01-18T02:00:00Z')),'2027-01-17');
 assert.equal(validDay('2027-02-31'),false);
 assert.equal(eventDateLabel({date:null,dateHint:'January, exact date TBD'}),'January, exact date TBD');
});
test('safe links and fallback evidence avoid invented confirmation',()=>{
 assert.equal(safeCompetitionLink('javascript:alert(1)'),'');
 assert.equal(safeCompetitionLink('https://user:pass@example.com'),'');
 assert.equal(fieldStatus({status:'guessed'}),'unknown');
 assert.equal(fieldValue({value:''}),'Not verified');
});
test('saved competition and submission request are compatible with existing desk',()=>{
 const entry=competitionBookmark(data.events[0]);
 assert.equal(entry.kind,'competition');assert.equal(entry.category,'Competition Climbing');
 assert.match(entry.fees,/Open: \$60/);assert.match(entry.url,/approach\.app/);
 assert.match(competitionResearchRequest('Gym event link here'),/Gym event link here/);
 assert.match(competitionResearchRequest(),/attached flyer\/screenshot/);
 assert.match(competitionResearchRequest(),/Do not register, pay/);
});
