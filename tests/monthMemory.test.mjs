import test from 'node:test';
import assert from 'node:assert/strict';
import {MONTHS,DOMINIC_LETTERS,dominicCode,makeRound,shuffled,answerIsCorrect,memoryHint,METHOD_SOURCE} from '../src/monthMemory.js';
const names=['January','February','March','April','May','June','July','August','September','October','November','December'];
test('the Dominic System maps all digits, including its three exceptions',()=>{
 assert.deepEqual(DOMINIC_LETTERS,['O','A','B','C','D','E','S','G','H','N']);
 assert.equal(dominicCode(0),'OO');
 assert.equal(dominicCode(15),'AE');
 assert.equal(dominicCode(92),'NB');
 assert.equal(dominicCode(60),'SO');
 assert.throws(()=>dominicCode(-1));
 assert.throws(()=>dominicCode(100));
});
test('all twelve months have ordered codes, correctly initialed PAO characters, unique objects, and loci',()=>{
 assert.deepEqual(MONTHS.map(m=>m.number),Array.from({length:12},(_,i)=>i+1));
 assert.deepEqual(MONTHS.map(m=>m.name),names);
 assert.deepEqual(MONTHS.map(m=>m.code),['OA','OB','OC','OD','OE','OS','OG','OH','ON','AO','AA','AB']);
 assert.ok(MONTHS.every(m=>m.person.split(' ').map(n=>n[0]).join('')===m.code));
 for(const key of ['person','action','object','locus'])assert.equal(new Set(MONTHS.map(m=>m[key])).size,12);
 assert.ok(MONTHS.every(m=>m.scene.length>30&&m.scene.includes(m.person)));
 assert.equal(MONTHS[0].person,'Orion Astronaut');
 assert.equal(MONTHS[0].object,'a rocket');
 assert.match(METHOD_SOURCE,/^https:\/\/unlazyway\.com\/blog\//);
});
test('recall rounds cover every month, including code recall, and sequence mode preserves order',()=>{
 for(const mode of ['number','month','code','order']){
  const r=makeRound(mode,()=>0.27);
  assert.deepEqual(r.deck.map(m=>m.number).sort((a,b)=>a-b),MONTHS.map(m=>m.number));
  assert.equal(new Set(r.choices.map(m=>m.number)).size,12);
  if(mode==='order')assert.deepEqual(r.deck.map(m=>m.name),names);
  if(mode==='month')assert.deepEqual(r.choices.map(m=>m.number),MONTHS.map(m=>m.number));
 }
 assert.throws(()=>makeRound('invalid'));assert.deepEqual(MONTHS.map(m=>m.name),names);
});
test('answer checks and PAO memory cues avoid revealing the month name',()=>{
 assert.equal(answerIsCorrect(MONTHS[0],MONTHS[0]),true);
 assert.equal(answerIsCorrect(MONTHS[0],MONTHS[1]),false);
 assert.equal(answerIsCorrect(null,null),false);
 assert.match(memoryHint(MONTHS[0]),/OA at the front porch: Orion Astronaut launching a rocket/);
 for(const m of MONTHS)assert.ok(!memoryHint(m).includes(m.name),m.name);
 assert.deepEqual(shuffled([1],()=>0),[1]);
});
