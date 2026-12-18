import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS,TOPIC_GROUPS,primaryTopics,groupedRemaining} from '../src/compactNavigationLogic.js';
test('all 18 newspaper topics are reachable once at every navigation size',()=>{
 for(const width of [320,390,599,600,879,880,1199,1200,1440]){
  const primary=primaryTopics(width),menu=groupedRemaining(primary).flatMap(([,routes])=>routes),all=[...primary,...menu];
  assert.equal(all.length,Object.keys(TOPICS).length);
  assert.deepEqual([...new Set(all)].sort(),Object.keys(TOPICS).sort());
  assert.equal(primary[0],'Overview');assert.ok(menu.includes('Whiteboard'));
 }
});
test('groups use stable, distinct route IDs and preserve direct DSP and chess links on wide layouts',()=>{
 assert.ok(primaryTopics(1440).includes('Digital Signal Processing'));
 assert.ok(primaryTopics(1440).includes('Chess'));
 const ids=TOPIC_GROUPS.flatMap(([,routes])=>routes);
 assert.equal(ids.length,new Set(ids).size);assert.ok(ids.includes('Competition Climbing'));
});
