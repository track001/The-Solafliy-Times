import test from 'node:test';
import assert from 'node:assert/strict';
import {MONTHS,monthCue,monthPracticeHint,parseMonthCues,serializeMonthCue,memoryHint} from '../src/monthMemory.js';
import {SECTION_GUIDES} from '../src/sectionGuides.js';
test('month scene edits preserve codes and replace the recall hint',()=>{
 const jan=MONTHS[0];
 let raw=serializeMonthCue(null,1,' A giant dragon flies in January. ');
 assert.equal(jan.code,'OA');
 assert.equal(monthCue(jan,parseMonthCues(raw)),'A giant dragon flies in January.');
 assert.equal(monthPracticeHint(jan,parseMonthCues(raw)),'OA: A giant dragon flies in _____.');
 raw=serializeMonthCue(raw,2,'Second picture');
 raw=serializeMonthCue(raw,1,'');
 assert.equal(monthCue(jan,parseMonthCues(raw)),jan.scene);
 assert.equal(monthPracticeHint(jan,parseMonthCues(raw)),memoryHint(jan));
 assert.equal(parseMonthCues(raw)[2],'Second picture');
});
test('only real month ids and bounded text are accepted',()=>{
 assert.deepEqual(parseMonthCues('{broken'),{});
 assert.deepEqual(parseMonthCues({'1':55,'2':'  ','13':'fake','12':'x'.repeat(400)}),{'12':'x'.repeat(300)});
 assert.throws(()=>serializeMonthCue(null,13,'invalid'));
});
test('guides cover current navigation, private storage, and the new routes',()=>{
 for(const t of ['Overview','Learning','Streaming','Career Opportunities','Restaurants of the Week','The Human Element','Speedcubing','Digital Signal Processing','Electrical Engineering','Quantitative Finance','AI & Emerging Technology','Chess','Daily Games','Competition Climbing','Gaming','Current Events','Flight Tracker','Whiteboard','Technical Overview','Saved','Personal workspace']){
  assert.equal(SECTION_GUIDES[t].length,3,t);
  assert.ok(SECTION_GUIDES[t].every(x=>x.length>30),t);
 }
 assert.match(SECTION_GUIDES.Learning[1],/Chicago, Singapore, Seattle, and Catania/);
 assert.match(SECTION_GUIDES.Saved[2],/authenticated storage/);
});
