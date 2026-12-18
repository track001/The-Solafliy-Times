import test from 'node:test';
import assert from 'node:assert/strict';
import {newSoccerRound,stepSoccer,soccerMoving,levelConfig,gateOpen,CAR_Y,TOTAL_LEVELS,GOAL_X} from '../src/carSoccer.js';
test('idle pitch never scores or moves',()=>{
 const s=newSoccerRound(),n=stepSoccer(s);
 assert.deepEqual({...n,elapsed:0},s);
 assert.equal(soccerMoving(n),false);
});
test('all twenty levels are winnable with short, discrete taps',()=>{
 let goals=0;
 for(let level=1;level<=TOTAL_LEVELS;level++){
  let s=newSoccerRound(goals);
  assert.equal(s.level,level);
  const direction=s.reverse?'left':'right';
  // A 330ms click burst followed by a pause; same input a touch user can repeat.
  let frames=0;
  for(;frames<60*18&&!s.scored;frames++)s=stepSoccer(s,{[direction]:frames%39<20});
  assert.ok(s.scored,'Unreachable level '+level);
  assert.equal(s.goals,++goals);
  assert.equal(stepSoccer(s,{[direction]:true}).goals,goals);
 }
 const completed=newSoccerRound(goals);
 assert.equal(completed.scored,true);
 assert.equal(completed.goals,20);
});
test('progression introduces longer drives, a timed gate, mirrored goal, and shorter opening',()=>{
 assert.ok(levelConfig(5).carX<levelConfig(1).carX);
 assert.equal(levelConfig(5).period,0);
 assert.ok(levelConfig(6).period>0);
 assert.ok(levelConfig(20).openFor<levelConfig(6).openFor);
 assert.equal(levelConfig(12).reverse,true);
 assert.equal(levelConfig(11).reverse,false);
});
test('closed gate rebounds, open gate scores',()=>{
 let s=newSoccerRound(5);
 s={...s,ballX:GOAL_X-1,ballVX:100,elapsed:2};
 assert.equal(gateOpen(s),false);
 let n=stepSoccer(s);
 assert.equal(n.scored,false);assert.ok(n.ballVX<0);
 n=stepSoccer({...s,elapsed:0});
 assert.equal(n.scored,true);assert.equal(n.goals,6);
});
test('left movement is bounded; jumping lifts the car and it lands',()=>{
 let s=newSoccerRound();
 for(let i=0;i<180;i++)s=stepSoccer(s,{left:true});
 assert.equal(s.carX,20);assert.equal(s.goals,0);
 s=stepSoccer(s,{jump:true});
 assert.ok(s.carY<CAR_Y);
 for(let i=0;i<120;i++)s=stepSoccer(s,{});
 assert.equal(s.carY,CAR_Y);assert.equal(s.carVY,0);
});
