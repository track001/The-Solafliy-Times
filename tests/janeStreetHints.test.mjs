import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hintsFor, puzzleStatus, validPuzzle} from '../src/janeStreetHints.js';
const data = {schema:1,title:'Shadowboxing',month:'2026-12',checkedAt:'2026-12-20',status:'verified',detectedAt:null};
test('independent mode exposes only general prompts',()=>{
  assert.equal(hintsFor(data).specific,false);
  assert.equal(hintsFor(data).prompts.length,3);
  assert.equal(hintsFor({...data,month:'2027-01'}).specific,false);
  assert.equal(hintsFor({...data,title:'Other'}).specific,false);
});
test('new indicator, stale and retained state are independent of publish month',()=>{
  const now=Date.parse('2026-12-20T12:00:00Z');
  assert.deepEqual(puzzleStatus(data,now),{fresh:true,newlyDetected:false});
  assert.equal(puzzleStatus({...data,detectedAt:'2026-12-20'},now).newlyDetected,true);
  assert.equal(puzzleStatus({...data,status:'retained'},now).fresh,false);
  assert.equal(puzzleStatus(data,now+3*86400000).fresh,false);
});
test('only expected data can render',()=>{
  assert.equal(validPuzzle(data),true);
  assert.equal(validPuzzle({...data,month:'2026-99'}),false);
  assert.equal(validPuzzle({...data,checkedAt:'unknown'}),false);
  assert.equal(validPuzzle({}),false);
});

test('opted-in practice hints match both the edition and puzzle title',()=>{
 const practice=hintsFor(data,true)
 assert.equal(practice.specific,true)
 assert.equal(practice.prompts.length,3)
 assert.equal(hintsFor({...data,month:'2027-01'},true).specific,false)
 assert.equal(hintsFor({...data,title:'Other'},true).specific,false)
 assert.equal(hintsFor(data).specific,false)
})
