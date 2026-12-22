import test from 'node:test';
import assert from 'node:assert/strict';
import {newBossPractice,newGame,scoreEligible,firePulse,tickGame,advanceAbilityTimers,
 BOSS_HP,PULSE_COOLDOWN_MS,SHIELD_DURATION_MS} from '../src/snakeOrbit.js';

test('practice starts shielded and hits the fortress immediately',()=>{
 const start=newBossPractice(()=>0);
 assert.equal(start.status,'running');
 assert.equal(start.shieldActive,true);
 assert.equal(start.shieldRemainingMs,SHIELD_DURATION_MS);
 assert.equal(start.score,0);
 const hit=firePulse(start);
 assert.equal(hit.boss.hp,BOSS_HP-1);
 assert.equal(hit.pulseCooldown,PULSE_COOLDOWN_MS);
 const next=tickGame(hit,hit.dir,()=>0);
 assert.equal(next.practice,true);
 assert.equal(scoreEligible({...next,status:'over',score:100}),false);
});

test('even the victory bonus cannot qualify a practice run',()=>{
 let game=newBossPractice();
 for(let i=0;i<BOSS_HP;i++)game=firePulse(advanceAbilityTimers(game,PULSE_COOLDOWN_MS));
 assert.equal(game.status,'won');
 assert.ok(game.score>0);
 assert.equal(scoreEligible(game),false);
 assert.equal(scoreEligible({...newGame(),status:'over',score:10}),true);
});

test('fortress contact requires a live shield and only consumes one hit per crossing',()=>{
 const g=newBossPractice(),x=g.boss.x;
 const approach={...g,snake:[4,5,6].map(y=>({x,y})),food:{x:0,y:0}};
 for(const shield of [{shields:0,shieldActive:false},{shieldActive:false},{shieldRemainingMs:1}]){
   assert.equal(tickGame({...approach,...shield}).status,'over');
 }
 const safe=tickGame(approach);
 assert.equal(safe.status,'running');
 assert.equal(safe.shields,0);
 assert.equal(safe.shieldActive,false);
 assert.equal(tickGame(safe).status,'running');
 const clear=tickGame({...safe,snake:[{x:1,y:10}]});
 assert.equal(clear.hullContact,false);
 assert.equal(tickGame({...clear,snake:approach.snake}).status,'over');
 const wing={...approach,shieldActive:false,snake:[{x:x+2,y:3}]};
 assert.equal(tickGame(wing).status,'over');
 const body={...wing,snake:[{x:x+3,y:1},{x:x+3,y:2},{x:x+2,y:2},{x:x+1,y:2}]};
 assert.equal(tickGame(body).status,'over');
});

import {isNewRecord} from '../src/arcadeRecord.js';
test('record celebration requires a confirmed new outright lead',()=>{
 const own={is_you:true,rank:1,score:120};
 assert.ok(isNewRecord([], [own],120));
 assert.ok(isNewRecord([{score:110}], [own],120));
 assert.ok(!isNewRecord([own],[own],120));
 assert.ok(!isNewRecord([],[own,{score:120}],120));
 assert.ok(!isNewRecord([],[{...own,rank:2}],120));
 assert.ok(!isNewRecord([],undefined,120));
});
