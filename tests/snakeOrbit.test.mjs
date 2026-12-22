import assert from 'node:assert/strict';
import {newGame,tickGame,firePulse,armShield,findPulseTarget,DIRECTIONS,BOSS_SCORE,BOSS_HP,BOSS_BONUS,BOSS_ROW,BOSS_HALF_WIDTH,bossHullCells,COLS,PULSE_COOLDOWN_MS,SHIELD_DURATION_MS,advanceAbilityTimers,interpolateWrapped} from '../src/snakeOrbit.js';
const ready=()=>({...newGame(()=>0),status:'running',food:{x:21,y:15}});
const base=ready();
assert.equal(base.shields,0);
assert.equal(PULSE_COOLDOWN_MS,5000);assert.equal(SHIELD_DURATION_MS,10000);
assert.equal(base.shieldActive,false);
assert.equal(base.shieldApples,0);
assert.equal(armShield(base),base,'cannot arm an empty shield');
assert.equal(armShield({...base,status:'ready',shields:1}).shieldActive,false,'cannot arm before start');
assert.equal(firePulse(base).pulse.hit,false,'empty lane still fires');assert.deepEqual(firePulse(base).pulse.to,{x:COLS-1,y:9});
let g={...base};
for(let i=0;i<5;i++){
 g=tickGame({...g,food:{x:g.snake[0].x+1,y:9}});
 assert.equal(g.shieldApples,(i+1)%5);
 assert.equal(g.shields,i===4?1:0);
}
assert.equal(g.notes,5);assert.equal(g.score,50);assert.equal(g.shieldActive,false,'five apples store a charge, not protection');
for(let i=0;i<6;i++)g=tickGame({...g,food:{x:g.snake[0].x+1,y:9}});
assert.equal(g.shields,1,'shield cannot stack');
assert.equal(g.shieldApples,0,'extra apples cannot bank while ready');
const readyImpact={...base,shields:1,meteors:[{id:'tail',x:8,y:9,warning:0}]};
let lost=tickGame(readyImpact);
assert.equal(lost.status,'over','a stored but unarmed shield cannot rescue a tail collision');
assert.match(lost.reason,/before you armed/);
g={...base,meteors:[{id:'tail',x:8,y:9,warning:0}]};
assert.equal(tickGame(g).status,'over','unprotected tail collision must end run');
const armed=armShield(readyImpact);
assert.equal(armed.shieldActive,true);assert.equal(armed.shieldRemainingMs,10000);
assert.equal(armed.shields,1);
assert.equal(armShield(armed),armed,'repeated E has no effect');
let survived=tickGame(armed);assert.equal(survived.status,'running');assert.equal(survived.shields,0);assert.equal(survived.shieldActive,false);assert.equal(survived.meteors.length,0);assert(survived.shieldFlash>0);
assert.equal(survived.shieldApples,0,'consumption starts a fresh five-apple cycle');assert.equal(survived.shieldRemainingMs,0);
assert.equal(armShield(survived),survived);
for(let i=0;i<5;i++){
 survived=tickGame({...survived,food:{x:survived.snake[0].x+1,y:9}});
 assert.equal(survived.shields,i===4?1:0);
}
assert.equal(survived.shieldActive,false,'recharge needs deliberate activation again');
g=armShield({...base,shields:1});
for(let i=0;i<7;i++)g=tickGame({...g,food:{x:g.snake[0].x+1,y:9}});
assert.equal(g.shieldActive,true,'shield stays active before the ten-second expiry');assert(g.shieldRemainingMs<SHIELD_DURATION_MS);
assert.equal(g.shieldApples,0,'apples while armed never bank a second charge');
const stored={...base,shields:1};assert.equal(advanceAbilityTimers(stored,60000),stored,'stored charge does not expire before E');
const freshShield=armShield(stored);
const nearExpiry=advanceAbilityTimers(freshShield,9999);
assert.equal(nearExpiry.shieldRemainingMs,1);assert.equal(nearExpiry.shieldActive,true);
assert.equal(armShield(nearExpiry),nearExpiry,'E cannot reset an active timer');
let expired=advanceAbilityTimers(nearExpiry,1);
assert.equal(expired.shieldActive,false);assert.equal(expired.shieldRemainingMs,0);assert.equal(expired.shields,0);assert.equal(expired.shieldApples,0);assert.equal(expired.shieldExpired,true);assert.equal(expired.shieldFlash,0);
assert.equal(armShield(expired),expired,'expired shield must be earned again');
assert.equal(tickGame({...nearExpiry,meteors:[{id:'afterExpiry',x:8,y:9,warning:0}]},DIRECTIONS.right,()=>0,1).status,'over','impact after the timer expires is unprotected');
for(let i=0;i<5;i++){expired=tickGame({...expired,food:{x:expired.snake[0].x+1,y:9}},DIRECTIONS.right,()=>0);assert.equal(expired.shields,i===4?1:0)}
assert.equal(expired.shieldActive,false);assert.equal(expired.shieldExpired,false);
const cooldownRun=firePulse(base);
const oneMs=advanceAbilityTimers(cooldownRun,4999);
assert.equal(oneMs.pulseCooldown,1);assert.equal(firePulse(oneMs),oneMs,'no shot even one millisecond early');
const recharged=advanceAbilityTimers(oneMs,1);
assert.equal(recharged.pulseCooldown,0);assert.notEqual(firePulse(recharged),recharged,'fresh shot after five seconds');
assert.equal(firePulse(recharged).pulseCooldown,5000);
const both=firePulse(freshShield),timed=advanceAbilityTimers(both,5000);
assert.equal(timed.pulseCooldown,0);assert.equal(timed.shieldRemainingMs,5000,'timers run independently');
const pausedModel={...both,status:'ready'};assert.equal(advanceAbilityTimers(pausedModel,5000),pausedModel,'inactive play does not advance timers');
assert.equal(tickGame(both,DIRECTIONS.right,()=>0,0).pulseCooldown,5000,'frame-driven timer is not double-decremented by movement');
g={...armed,meteors:[{id:'one',x:8,y:9,warning:0},{id:'two',x:9,y:9,warning:0}]};assert.equal(tickGame(g).status,'over','one armed shield cannot absorb two');
g={...base,shieldApples:4,food:{x:10,y:9},meteors:[{id:'fifthapple',x:10,y:9,warning:0}]};assert.equal(tickGame(g).status,'over','earning a charge on the impact tick cannot auto-arm it');
g={...base,tick:2,meteors:[{id:'fall',x:8,y:8,warning:0}]};assert.equal(tickGame(g).status,'over','falling path hits tail');
g={...base,meteors:[{id:'warning',x:8,y:-1,warning:5}]};assert.equal(tickGame(g).status,'running');
g={...base,meteors:[{id:'behind',x:8,y:9,warning:0},{id:'diagonal',x:20,y:16,warning:0}]};
assert.equal(findPulseTarget(g),null,'non-aligned targets cannot be hit');
const miss=firePulse(g);assert.equal(miss.pulse.hit,false);assert.deepEqual(miss.meteors,g.meteors,'behind and diagonal threats remain');assert.equal(miss.score,g.score);
g={...base,meteors:[{id:'near',x:12,y:9,warning:0},{id:'far',x:20,y:9,warning:0},{id:'diagonal',x:10,y:8,warning:0}]};
let fired=firePulse(g);assert.equal(fired.meteors.length,2);assert(!fired.meteors.some(m=>m.id==='near'));assert.equal(fired.score,10);assert.equal(fired.pulseCooldown,PULSE_COOLDOWN_MS);assert.equal(firePulse(fired),fired);assert.deepEqual(fired.pulse.to,{x:12,y:9});
assert.equal(fired.pulse.from.y,fired.pulse.to.y,'horizontal shot stays on row');
g={...base,dir:DIRECTIONS.up,meteors:[{id:'up',x:9,y:2,warning:0},{id:'off-axis',x:8,y:1,warning:0}]};fired=firePulse(g);assert.deepEqual(fired.pulse.to,{x:9,y:2});assert.equal(fired.pulse.from.x,fired.pulse.to.x);
g={...base,score:790,notes:42,food:{x:10,y:9}};g=tickGame(g);assert.equal(g.score,BOSS_SCORE);assert.equal(g.boss.hp,BOSS_HP);
assert.equal(firePulse({...g,pulseCooldown:0,meteors:[]}).boss.hp,BOSS_HP,'boss cannot be hit diagonally');
const bossStage=g;
const wingX=bossStage.boss.x+BOSS_HALF_WIDTH;
let wingShot=firePulse({...bossStage,snake:[{x:wingX,y:10},{x:wingX,y:11},{x:wingX,y:12}],dir:DIRECTIONS.up});
assert.equal(wingShot.boss.hp,BOSS_HP-1,'enlarged wing is a valid straight-shot target');
assert.deepEqual(wingShot.pulse.to,{x:wingX,y:BOSS_ROW});
let beyondWing={...bossStage,snake:[{x:wingX+1,y:10},{x:wingX+1,y:11},{x:wingX+1,y:12}],dir:DIRECTIONS.up};
assert.equal(firePulse(beyondWing).pulse.hit,false,'a shot outside the enlarged hull still misses');assert.equal(firePulse(beyondWing).boss.hp,BOSS_HP);
let bellyShot=findPulseTarget({...bossStage,snake:[{x:bossStage.boss.x,y:10}],dir:DIRECTIONS.up});
assert.equal(bellyShot.cell.y,BOSS_ROW+1,'straight shot reaches nearest visible hull cell');
assert.equal(bossHullCells(bossStage.boss).length,7);
for(let age=0;age<200;age++){
 const drifting=tickGame({...bossStage,boss:{...bossStage.boss,age},meteors:[],snake:[{x:9,y:9},{x:8,y:9},{x:7,y:9}]},DIRECTIONS.right,()=>0);
 assert(drifting.boss.x>=BOSS_HALF_WIDTH+1&&drifting.boss.x<=COLS-2-BOSS_HALF_WIDTH,'enlarged ship stays on-screen');
}
g={...g,snake:[{x:g.boss.x,y:10},{x:g.boss.x,y:11},{x:g.boss.x,y:12}],dir:DIRECTIONS.up};
for(let i=0;i<BOSS_HP;i++)g=firePulse({...g,pulseCooldown:0,meteors:[]});assert.equal(g.status,'running');assert.equal(g.boss,null);assert.equal(g.bossDefeated,true);assert.equal(g.score,BOSS_SCORE+BOSS_BONUS);assert.equal(firePulse(g),g);
g={...base,score:790,meteors:[{id:'trigger',x:11,y:9,warning:0}]};g=firePulse(g);assert.equal(g.boss.hp,BOSS_HP);assert.equal(g.meteors.length,0);
g={...base,snake:[{x:23,y:5},{x:22,y:5},{x:21,y:5}],food:{x:0,y:5}};g=tickGame(g);assert.equal(g.snake[0].x,0);assert.equal(g.notes,1);assert.equal(interpolateWrapped(23,0,.5,24),23.5);
g={...base,shields:1,shieldActive:true,snake:[{x:9,y:9},{x:9,y:8},{x:10,y:8},{x:10,y:9},{x:10,y:10}],food:{x:21,y:15}};assert.equal(tickGame(g,DIRECTIONS.right).status,'over','shield does not protect self collision');
g={...ready(),notes:0,score:0,pulseCooldown:100};assert.equal(tickGame(g).pulseCooldown,0);
for(const [name,dir] of Object.entries(DIRECTIONS)){
 const from={x:9,y:9},ahead={x:from.x+3*dir.x,y:from.y+3*dir.y},side={x:ahead.x+(dir.y?1:0),y:ahead.y+(dir.x?1:0)};
 const shot=firePulse({...base,dir,meteors:[{...ahead,id:'ahead',warning:0},{...side,id:'side',warning:0}]});
 assert.equal(shot.pulse.hit,true,name);assert.deepEqual(shot.pulse.to,ahead);assert.equal(shot.meteors[0].id,'side');
}
console.log('PASS: empty/ready/armed shield, manual activation, fresh five-apple recharge, no banking or stacking, exact ten-second shield and five-second cooldown, full-body projectile collisions, simultaneous hits, warnings, forward-only alignment and nearest aligned target, cooldown, enlarged boss hull and bounds, boss activation and continued flight, wrapping, self collision.');


