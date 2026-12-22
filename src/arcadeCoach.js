import {BOSS_SCORE,APPLES_PER_SHIELD} from './snakeOrbit.js';

const cue=(key,text,urgent=false)=>({key,text,urgent});
export const coachGreeting=cue('ready','Ready when you are, Cameron.');
const bossProgress=score=>cue('progress',`Only ${BOSS_SCORE-score} points to the final boss!`);
const shieldReady=()=>cue('shield-ready','You have a shield! Press E or tap Arm shield.',true);
const milestones=[200,400,600,700,750];

export function initialCoachCue(game){
 if(game.status==='won')return cue('won','Victory dance! Nicely done, Cameron.',true);
 if(game.status==='over')return cue('over','Good flight. Let’s try again.',true);
 if(game.status==='ready')return coachGreeting;
 if(game.shieldActive)return cue('shield-armed','Shield active. One hit of protection!',true);
 if(game.shields)return shieldReady();
 if(game.boss)return cue('boss','Final boss! Line up your shots.',true);
 return cue('start',`Collect ${APPLES_PER_SHIELD} apples to charge a shield.`);
}

// A near miss means a live projectile was one square from the head and is
// now farther away, not a warning lane, a shot destroyed, or a shield impact.
export function didDodge(previous,next){
 if(previous.status!=='running'||next.status!=='running'||next.tick<=previous.tick||next.shieldFlash>previous.shieldFlash)return false;
 const a=previous.snake[0],b=next.snake[0];
 const distance=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
 return previous.meteors.some(m=>{
  if(m.warning!==0||distance(a,m)!==1)return false;
  const same=next.meteors.find(n=>n.id===m.id&&n.warning===0);
  return same&&distance(b,same)>=2;
 });
}

export function coachEvent(previous,next){
 if(next.status==='ready')return previous.status!=='ready'||next.tick<previous.tick?coachGreeting:null;
 if(next.status==='won'&&previous.status!=='won')return initialCoachCue(next);
 if(next.status==='over'&&previous.status!=='over')return initialCoachCue(next);
 if(next.status!=='running')return null;
 if(next.bossDefeated&&!previous.bossDefeated)return cue('fortress-down','Fortress down! +200 points. Keep flying!',true);
 if(next.boss&&!previous.boss)return cue('boss','Final boss approaching! Aim, then fire.',true);
 if(next.boss&&previous.boss&&next.boss.hp<previous.boss.hp)return cue('boss-hit',`Nice hit! ${next.boss.hp} more to go.`,true);
 if(next.shieldFlash>previous.shieldFlash&&!next.shieldActive)return cue('shield-saved','That was close! Your shield absorbed the hit.',true);
 if(next.shieldActive&&!previous.shieldActive)return cue('shield-armed','Shield active. You’re protected from one hit!',true);
 if(next.shields&&!previous.shields&&!next.shieldActive)return shieldReady();
 if(next.shieldExpired&&!previous.shieldExpired)return cue('shield-expired','Shield expired. Five apples recharge it.',true);
 if(previous.status==='ready')return initialCoachCue(next);
 if(!next.boss&&next.score<BOSS_SCORE&&milestones.some(score=>previous.score<score&&next.score>=score))return bossProgress(next.score);
 if(didDodge(previous,next))return cue('dodge','That was a close one! Nice dodge.');
 return null;
}

export function idleCoachCue(game){
 if(game.status!=='running')return null;
 if(game.shields&&!game.shieldActive)return shieldReady();
 if(game.boss)return cue('boss-tip','Face the fortress, then fire when ready.');
 if(game.score>0&&game.score<BOSS_SCORE)return bossProgress(game.score);
 return null;
}
