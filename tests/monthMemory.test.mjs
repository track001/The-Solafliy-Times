import test from 'node:test';
import assert from 'node:assert/strict';
import {MONTHS,makeRound,shuffled,answerIsCorrect,memoryHint} from '../src/monthMemory.js';
const names=['January','February','March','April','May','June','July','August','September','October','November','December'];
test('all twelve months are represented in calendar order and carry unique peg images',()=>{
 assert.deepEqual(MONTHS.map(m=>m.number),Array.from({length:12},(_,i)=>i+1));
 assert.deepEqual(MONTHS.map(m=>m.name),names);
 assert.equal(new Set(MONTHS.map(m=>m.peg)).size,12);
 assert.ok(MONTHS.every(m=>m.scene.length>30));
});
test('recall rounds cover every month, and sequence mode preserves order',()=>{
 for(const mode of ['number','month','order']){
  const r=makeRound(mode,()=>0.27);
  assert.deepEqual(r.deck.map(m=>m.number).sort((a,b)=>a-b),MONTHS.map(m=>m.number));
  assert.equal(new Set(r.choices.map(m=>m.number)).size,12);
  if(mode==='order')assert.deepEqual(r.deck.map(m=>m.name),names);
  if(mode==='month')assert.deepEqual(r.choices.map(m=>m.number),MONTHS.map(m=>m.number));
 }
 assert.throws(()=>makeRound('invalid'));assert.deepEqual(MONTHS.map(m=>m.name),names);
});
test('answer checks and memory cues are safe and meaningful',()=>{
 assert.equal(answerIsCorrect(MONTHS[0],MONTHS[0]),true);
 assert.equal(answerIsCorrect(MONTHS[0],MONTHS[1]),false);
 assert.equal(answerIsCorrect(null,null),false);
 assert.match(memoryHint(MONTHS[0]),/Picture bun/);
 assert.ok(!memoryHint(MONTHS[2]).includes('March'));
 assert.deepEqual(shuffled([1],()=>0),[1]);
});
