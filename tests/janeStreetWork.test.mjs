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
