import test from 'node:test';
import assert from 'node:assert/strict';
import {newSoccerRound,stepSoccer,soccerMoving,CAR_Y} from '../src/carSoccer.js';
test('idle pitch never scores or moves',()=>{
 const s=newSoccerRound();
 assert.deepEqual(stepSoccer(s),s);
 assert.equal(soccerMoving(s),false);
});
test('holding right pushes the ball into the goal, counted once',()=>{
 let s=newSoccerRound();
 for(let i=0;i<360&&!s.scored;i++)s=stepSoccer(s,{right:true});
 assert.equal(s.goals,1);assert.equal(s.scored,true);
 assert.equal(stepSoccer(s,{right:true}).goals,1);
 assert.equal(newSoccerRound(s.goals).scored,false);
 assert.equal(newSoccerRound(s.goals).goals,1);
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
