import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TIMMY_ACTIONS,timmyTargets,clampTimmy,timmyTravelDuration,timmyFacing} from '../src/timmyCompanion.js';
test('Timmy has walking, reading, soup, trip, sneeze, and celebration routines',()=>{
 const actions=new Set(TIMMY_ACTIONS.map(a=>a.action));
 for(const a of ['walk','read','sip','trip','sneeze','cheer'])assert.ok(actions.has(a));
 for(const beat of TIMMY_ACTIONS)assert.ok(beat.rest>=650);
});
test('Timmy explores both edges, crosses the viewport, and stays within the screen',()=>{
 for(const [w,h,s,main] of [[375,812,62,{left:12,right:363}],[1920,900,82,{left:280,right:1640}],[1440,900,82,{left:40,right:1400}]]){
  const targets=timmyTargets(w,h,s,main);
  assert.ok(targets.some(p=>p.x<20));assert.ok(targets.some(p=>p.x>w-s-20));
  assert.ok(targets.some(p=>p.x>w/3&&p.x<w*.66));
  for(const p of targets){assert.ok(p.x>=0&&p.x+s<=w&&p.y>=0&&p.y+s<=h)}
  if(w>=900)assert.ok(targets.some(p=>p.y<h/2));
  if(w===375)assert.ok(targets.every(p=>p.y===targets[0].y));
 }
 assert.deepEqual(clampTimmy({x:999,y:-40},375,812,62),{x:305,y:8});
 assert.equal(timmyFacing({x:10},{x:100}),1);assert.equal(timmyFacing({x:100},{x:10}),-1);
 assert.ok(timmyTravelDuration({x:0,y:0},{x:400,y:0})>4000);
});
test('Timmy is articulated, scoped to Speedcubing, pausable, and leaves the simulator intact',()=>{
 const main=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.equal((main.match(/<TimmyCompanion\s*\/>/g)||[]).length,1);
 const lab=main.slice(main.indexOf('function SpeedcubingLab('),main.indexOf('function PracticeResources('));
 assert.ok(lab.indexOf('<TimmyCompanion/>')<lab.indexOf('<CubeSpotlight'));
 const component=readFileSync(new URL('../src/TimmyCompanion.jsx',import.meta.url),'utf8');
 for(const pattern of [/prefers-reduced-motion/,/visibilitychange/,/clearTimeout/,/createPortal/,/Pause Soup Timmy/,/timmy-foot-left/,/timmy-pupils/,/timmy-bowl/])assert.match(component,pattern);
 const css=readFileSync(new URL('../src/timmyCompanion.css',import.meta.url),'utf8');
 for(const pattern of [/pointer-events:none/,/prefers-reduced-motion:reduce/,/timmy-step/,/timmy-drink/,/timmy-trip/,/timmy-scan/])assert.match(css,pattern);
});

test('Timmy displays two small dark bead eyes without white sclera or shine',()=>{
 const component=readFileSync(new URL('../src/TimmyCompanion.jsx',import.meta.url),'utf8');
 assert.equal((component.match(/className="timmy-bead-eye"/g)||[]).length,2);
 assert.doesNotMatch(component,/timmy-eye-shine/);
 assert.match(component,/className="timmy-pupils" fill="#29231e"/);
});
