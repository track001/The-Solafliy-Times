import test from 'node:test';
import assert from 'node:assert/strict';
import {newSoccerRound,takeShot,levelConfig,defenderPosition,requirementMet,TECHNIQUES,W,H,R,TOTAL_LEVELS} from '../src/carSoccer.js';

// Each route is a verified sequence of ordinary human-selectable technique,
// power, and aim. No fixture mutates the ball, resources, or objective state.
const witnesses=[
 [["drive",2,0]],
 [["drive",2,-0.40646],["drive",2,0]],
 [["dribble",2,-0.26796],["drive",2,-0.26796],["drive",2,0]],
 [["dodge",2,0]],
 [["dodge",2,0.67518],["drive",2,1.39626]],
 [["dodge",2,5.58505]],
 [["dribble",2,0.17453],["dodge",2,-0.43156]],
 [["chip",1,-0.14599],["drive",2,0]],
 [["dribble",2,0.08824],["boost",2,0.17453]],
 [["dribble",2,0.46489],["dodge",2,5.93412]],
 [["aerial",1,0.17453],["drive",2,5.23599]],
 [["dribble",2,0.32527],["boost",2,-0.81948]],
 [["dribble",1,-0.03753],["chip",2,5.23599],["dribble",2,0.11388],["boost",2,0]],
 [["dodge",2,-0.53701],["chip",1,1.32321],["dribble",2,1.0472]],
 [["dribble",2,4.88692],["aerial",2,0.34907],["dodge",2,0]],
 [["dribble",2,-0.065],["dribble",2,1.5708],["dribble",2,0.29374],["dribble",2,1.1],["boost",2,0.6892]],
 [["dribble",2,-0.06],["aerial",1,5.41052],["chip",1,0.34907]],
 [["dodge",2,0.49212],["dribble",1,0.69813],["chip",2,0.87266],["dodge",2,0]],
 [["dribble",2,5.58505],["aerial",2,5.06145],["dribble",2,-0.14313],["boost",2,0]],
 [["dribble",2,0.09998],["aerial",2,1.0472],["dribble",0,4.71239],["chip",1,5.06145],["dodge",2,5.75959]]
];
test('all twenty original drills are reachable by legal inputs with no state mutation',()=>{
 let goals=0;
 for(const route of witnesses){
  const before=newSoccerRound(goals),c=levelConfig(before.level);
  let s=before;
  for(const [tech,power,angle] of route){
   assert.ok(c.tools.includes(tech));
   assert.ok(s.boost>=TECHNIQUES[tech].cost);
   const snapshot=JSON.stringify(s);
   const next=takeShot(s,tech,power,angle);
   assert.equal(JSON.stringify(s),snapshot,'shot changed its input');
   assert.ok(next.x>=R&&next.x<=W+5&&next.y>=R&&next.y<=H-R);
   assert.ok(next.boost>=0&&next.boost<=100);
   assert.equal(next.turn,s.turn+1);
   s=next;
  }
  assert.ok(s.scored,'Unreachable level '+c.level+': '+s.message);
  assert.equal(s.goals,++goals);
  assert.ok(c.need.every(k=>requirementMet(s,k)));
  assert.ok(s.turn<=c.turns);
  if(c.finish)assert.equal(route.at(-1)[0],c.finish);
  assert.equal(takeShot(s,'drive',2,0),s,'completed level scored twice');
 }
 assert.equal(goals,TOTAL_LEVELS);
 assert.ok(newSoccerRound(goals).scored);
});
test('straight full-power shots no longer clear most levels',()=>{
 const cleared=[];
 for(let i=0;i<TOTAL_LEVELS;i++){
  let s=newSoccerRound(i);
  for(let j=0;j<levelConfig(i+1).turns&&!s.scored;j++)s=takeShot(s,'drive',2,0);
  if(s.scored)cleared.push(i+1);
 }
 assert.deepEqual(cleared,[1]);
});
test('progressive objective, resource, geometry and technique changes',()=>{
 assert.equal(levelConfig(1).tools.length,1);
 assert.equal(levelConfig(20).tools.length,6);
 assert.ok(levelConfig(20).gap<levelConfig(1).gap/2);
 assert.ok(levelConfig(20).need.length>=5);
 assert.ok(levelConfig(20).finishLine<levelConfig(13).finishLine);
 assert.ok(levelConfig(20).def.some(g=>g.height>=40));
 assert.ok(levelConfig(20).def.some(g=>g.patrol!==0));
 assert.notEqual(defenderPosition(levelConfig(20).def[1],0).y,defenderPosition(levelConfig(20).def[1],1).y);
});
test('boost is finite and only a controlled dribble collects a pad',()=>{
 const s=newSoccerRound(8);
 assert.equal(takeShot(s,'boost',2,0),s);
 const normal=takeShot(s,'drive',1,0);
 assert.equal(normal.pads.length,0);
 const dribble=takeShot(s,'dribble',2,.08824);
 assert.equal(dribble.pads.length,1);
 assert.equal(dribble.boost,45);
 const hit=takeShot(dribble,'boost',2,.17453);
 assert.equal(hit.boost,20);
 assert.ok(hit.scored);
});
test('straight ground shot hits a blocker while jump chip clears it',()=>{
 const s=newSoccerRound(7);
 const blocked=takeShot(s,'drive',2,0);
 assert.match(blocked.message,/Blocked/);
 assert.equal(blocked.clearLow,0);
 const chip=takeShot(s,'chip',1,-.14599);
 assert.equal(chip.clearLow,1);
 assert.ok(chip.trace.some(p=>p.z>20));
 assert.ok(!chip.scored);
});
test('banks are counted per distinct touch, not merely total wall contacts',()=>{
 let s=newSoccerRound(17);
 s=takeShot(s,'dodge',2,.49212);
 assert.equal(s.bankShots,1);
 assert.equal(requirementMet(s,'2banks'),false);
 s=takeShot(s,'dribble',1,.69813);
 s=takeShot(s,'chip',2,.87266);
 assert.equal(requirementMet(s,'2banks'),true);
 assert.equal(s.clearLow,1);
});
test('missing objectives prevent scoring; retries and invalid input stay bounded',()=>{
 let s=newSoccerRound(3);
 assert.equal(takeShot(s,'aerial',2,0),s);
 assert.equal(takeShot(s,'dodge',2,NaN),s);
 assert.equal(takeShot(s,'dodge',3,0),s);
 let n=takeShot(s,'drive',2,0);
 n=takeShot(n,'drive',2,0);
 assert.equal(n.scored,false);
 assert.match(n.message,/Finish not valid/);
 for(let i=0;i<10;i++)n=takeShot(n,'drive',0,Math.PI);
 assert.ok(n.failed);
 assert.equal(takeShot(n,'dodge',2,0),n);
 assert.equal(newSoccerRound(3).turn,0);
});
