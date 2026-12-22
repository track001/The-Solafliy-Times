import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveItems,readWork,restoreWorkspace,workKey} from '../src/janeStreetWork.js';
test('archive validates source links and preserves unpublished status',()=>{
 const items=archiveItems({schema:1,items:[{month:'2026-12',title:'Shadowboxing',puzzleUrl:'https://www.janestreet.com/puzzles/current-puzzle/',solutionUrl:null},{month:'2026-11',title:'Old',puzzleUrl:'https://www.janestreet.com/puzzles/old/',solutionUrl:'javascript:alert(1)'},{month:'2026-10',title:'Unsafe',puzzleUrl:'https://other.example/puzzles/old/'}]});
 assert.equal(items.length,2);assert.equal(items[0].solutionUrl,null);assert.equal(items[1].solutionUrl,null);
});
test('month data is isolated and layer values are bounded',()=>{
 const records=new Map([[workKey('2026-12'),JSON.stringify({v:1,month:'2026-12',title:'Shadowboxing',note:'My notes',status:'In Progress'})]]);
 assert.equal(readWork({getItem:key=>records.get(key)},'2026-12').note,'My notes');assert.equal(readWork({getItem:key=>records.get(key)},'2026-11'),null);
 const restored=restoreWorkspace({selected:['page-2','invalid'],active:'invalid',view:'layers',layers:{'page-2':{scale:1000,x:-999}}},[{id:'page-1'},{id:'page-2'}]);
 assert.deepEqual(restored.selected,['page-2']);assert.equal(restored.active,'page-2');assert.equal(restored.layers['page-2'].scale,200);assert.equal(restored.layers['page-2'].x,-100);
});

test('workbench restores ordering and manual layer tools without retaining another month',()=>{
 const original=[{id:'page-1'},{id:'page-2'}];
 const restored=restoreWorkspace({selected:['page-2','page-1','page-2','import-local'],active:'page-2',layers:{'page-2':{tint:'rose',flipX:true,flipY:true,rotation:450}},blend:'difference'},original);
 assert.deepEqual(restored.selected,['page-2','page-1']);assert.equal(restored.layers['page-2'].tint,'rose');assert.equal(restored.layers['page-2'].flipX,true);assert.equal(restored.layers['page-2'].rotation,180);assert.equal(restored.blend,'difference');
 assert.equal(restoreWorkspace(null,[{id:'one'}]).view,'sheets');assert.equal(restoreWorkspace(null,[]).view,'sheets');assert.equal(restoreWorkspace({view:'sheets'},original).view,'sheets');
});

test('new work opens without stacking and annotations survive save',()=>{const r=restoreWorkspace(null,[{id:'page-1'},{id:'page-2'}]);assert.deepEqual(r.selected,['page-1']);assert.equal(r.register,false);const restored=restoreWorkspace({marks:[{text:'A',color:'#abcdef',x:3,y:4,size:30}],register:true},[]);assert.equal(restored.marks[0].text,'A');assert.equal(restored.register,true)});
