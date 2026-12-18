import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TIMMY_ACTIONS,timmyBeat,timmyIdle} from '../src/timmyCompanion.js';

test('Timmy has calm, brief actions separated by long idle breaks',()=>{
  const names=new Set(TIMMY_ACTIONS.map(a=>a.action));
  for(const a of ['tumble','sip','sneeze','cheer'])assert.ok(names.has(a));
  for(const a of TIMMY_ACTIONS){assert.ok(a.duration<=3500);assert.ok(a.rest>=16000);assert.ok(a.message.length<=38)}
});
test('only a tumble moves Timmy between safe ends of his stage',()=>{
  let side='left';
  for(let i=0;i<30;i++){
    const b=timmyBeat(i,side);
    assert.equal(b.from,side);
    assert.ok(['left','right'].includes(b.to));
    assert.equal(b.to!==side,b.action==='tumble');
    side=b.to;
    assert.equal(timmyIdle(side).from,side);
  }
});
test('Timmy is scoped to Speedcubing and leaves the simulator intact',()=>{
  const main=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
  assert.equal((main.match(/<TimmyCompanion\s*\/>/g)||[]).length,1);
  const lab=main.slice(main.indexOf('function SpeedcubingLab('),main.indexOf('function PracticeResources('));
  assert.ok(lab.indexOf('<TimmyCompanion/>')<lab.indexOf('<CubeSpotlight'));
  const component=readFileSync(new URL('../src/TimmyCompanion.jsx',import.meta.url),'utf8');
  assert.match(component,/prefers-reduced-motion/);
  assert.match(component,/visibilitychange/);
  assert.match(component,/clearTimeout/);
  assert.match(component,/createPortal/);
  assert.match(component,/clientWidth-right>=116/);
  assert.match(component,/Pause Soup Timmy/);
  const css=readFileSync(new URL('../src/timmyCompanion.css',import.meta.url),'utf8');
  assert.match(css,/pointer-events:none/);
  assert.match(css,/prefers-reduced-motion:reduce/);
  const asset=readFileSync(new URL('../public/soup-timmy.webp',import.meta.url));
  assert.equal(asset.subarray(0,4).toString(),'RIFF');
});
