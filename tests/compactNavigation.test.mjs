import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS,TOPIC_GROUPS,primaryTopics,groupedRemaining} from '../src/compactNavigationLogic.js';
test('all newspaper topics are reachable once at every navigation size',()=>{
 for(const width of [320,390,599,600,879,880,1199,1200,1440]){
  const primary=primaryTopics(width),menu=groupedRemaining(primary).flatMap(([,routes])=>routes),all=[...primary,...menu];
  assert.equal(all.length,Object.keys(TOPICS).length);
  assert.deepEqual([...new Set(all)].sort(),Object.keys(TOPICS).sort());
  assert.equal(primary[0],'Overview');assert.ok(menu.includes('Whiteboard'));
 }
});
test('groups use stable, distinct route IDs and prioritize speedcubing and chess on wide layouts',()=>{
 assert.ok(primaryTopics(1440).includes('Speedcubing'));
 assert.ok(!primaryTopics(1440).includes('Digital Signal Processing'));
 assert.ok(primaryTopics(1600).includes('Quantitative Finance'));
 assert.ok(primaryTopics(1440).includes('Chess'));
 const ids=TOPIC_GROUPS.flatMap(([,routes])=>routes);
 assert.equal(ids.length,new Set(ids).size);assert.ok(ids.includes('Competition Climbing'));
});

import {readFileSync} from 'node:fs';
test('Learning has unique study activities and engineering pathways; subject digests and labs have one mount',()=>{
 const s=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 const hub=s.slice(s.indexOf('function LearningHub('),s.indexOf('const ghibliGallery='));
 assert.match(hub,/<EngineeringPaths/);assert.match(hub,/Saved activities/);
 assert.doesNotMatch(hub,/<(?:LearningDigest|SpeedcubingLab|DailyGames|QuantHardwareLab|QuantPaths)\b/);
 for(const component of ['LearningDigest','SpeedcubingLab','DailyGames','QuantHardwareLab','QuantPaths','EngineeringPaths'])assert.equal((s.match(new RegExp('<'+component+'\\b','g'))||[]).length,1,component);
 assert.match(s,/tab==='Quantitative Finance'&&<details[^>]*><summary>Quantitative finance labs/);
 assert.match(s,/open\(destination\)/);
});

import {SECTION_GUIDES} from '../src/sectionGuides.js'
test('every topic and desk has a complete guide',()=>{
 for(const key of [...Object.keys(TOPICS),'Saved','Personal workspace']){
  assert.equal(SECTION_GUIDES[key]?.length,3,key)
  assert.ok(SECTION_GUIDES[key].every(s=>s.trim().length>20),key)
 }
})
