import test from 'node:test';
import assert from 'node:assert/strict';
import {findFeatures,FEATURES} from '../src/featureDiscovery.js';
import {TOPICS} from '../src/compactNavigationLogic.js';
test('directory routes exist and match common reader language',()=>{
 for(const [route] of FEATURES)assert.ok(route==='Saved'||TOPICS[route],route);
 for(const [query,route] of [['Jane Street','Quantitative Finance'],['repair','The Garage'],['PDF','Toolbelt'],['calendar','Saved'],['PGN','Chess']])assert.ok(findFeatures(query,{member:true,toolbelt:true}).some(r=>r.route===route),query);
 assert.equal(findFeatures('not a real topic').length,0);
});
test('private routes are excluded for guests and feedback-only sessions',()=>{
 const guest=findFeatures().map(x=>x.route),help=findFeatures('',{toolbelt:true}).map(x=>x.route);
 for(const route of ['Saved','ENGR 3040','Toolbelt'])assert.ok(!guest.includes(route));
 assert.ok(help.includes('Toolbelt'));assert.ok(!help.includes('Saved'));assert.ok(!help.includes('ENGR 3040'));
 assert.ok(findFeatures('my desk',{member:true}).some(r=>r.route==='Saved'));
});
