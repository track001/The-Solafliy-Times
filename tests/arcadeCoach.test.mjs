import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,BOSS_SCORE,armShield,advanceAbilityTimers} from '../src/snakeOrbit.js';
import {coachEvent,didDodge,idleCoachCue,initialCoachCue} from '../src/arcadeCoach.js';

const running=()=>({...newGame(()=>0),status:'running',tick:15});
test('coach starts quietly, encourages start, and resets for replay',()=>{
 const ready=newGame(()=>0),go={...ready,status:'running'};
 assert.equal(initialCoachCue(ready).key,'ready');
 assert.equal(coachEvent(ready,go).key,'start');
 assert.equal(coachEvent(go,ready).key,'ready');
 assert.equal(coachEvent(go,{...go,tick:1}),null);
});
test('coach identifies real shield availability, activation, expiry, and impact',()=>{
 const game=running(),charged={...game,shields:1,notes:5};
 assert.equal(coachEvent(game,charged).key,'shield-ready');
 const armed=armShield(charged);
 assert.equal(coachEvent(charged,armed).key,'shield-armed');
 assert.equal(coachEvent(armed,advanceAbilityTimers(armed,10000)).key,'shield-expired');
 assert.equal(coachEvent(armed,{...armed,shieldActive:false,shields:0,shieldFlash:9}).key,'shield-saved');
 assert.equal(coachEvent(charged,{...charged,tick:16}),null);
 assert.equal(idleCoachCue(charged).key,'shield-ready');
});
test('distance to boss derives from actual score, not apples or assumed difficulty',()=>{
 const before={...running(),score:390};
 const after={...before,score:400};
 assert.equal(coachEvent(before,after).text,`Only ${BOSS_SCORE-400} points to the final boss!`);
 assert.equal(idleCoachCue({...after,score:630}).text,'Only 170 points to the final boss!');
 const boss={...after,score:800,boss:{hp:6}};
 assert.equal(coachEvent(after,boss).key,'boss');
 assert.equal(coachEvent(boss,{...boss,boss:{hp:5}}).text,'Nice hit! 5 more to go.');
 assert.equal(coachEvent(boss,{...boss,status:'won'}).key,'won');
 assert.equal(coachEvent(boss,{...boss,status:'over'}).key,'over');
});
test('near miss only if a real adjacent projectile is dodged',()=>{
 const before={...running(),snake:[{x:4,y:4}],meteors:[{id:'a',x:4,y:3,warning:0}]};
 const after={...before,tick:16,snake:[{x:5,y:5}]};
 assert.equal(didDodge(before,after),true);
 assert.equal(coachEvent(before,after).key,'dodge');
 assert.equal(didDodge(before,{...after,meteors:[]}),false);
 assert.equal(didDodge(before,{...after,shieldFlash:9}),false);
 assert.equal(didDodge(before,{...after,status:'over'}),false);
 assert.equal(didDodge({...before,meteors:[{...before.meteors[0],warning:1}]},after),false);
});
