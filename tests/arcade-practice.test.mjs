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
