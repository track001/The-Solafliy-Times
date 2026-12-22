export const COLS=24,ROWS=18;
export const DIRECTIONS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
export const MAX_SHIELDS=1, APPLES_PER_SHIELD=5, BOSS_SCORE=800, BOSS_HP=6, BOSS_BONUS=200, PULSE_COOLDOWN_MS=5000, SHIELD_DURATION_MS=10000;
// The flying fortress occupies five columns across its main hull, with its cockpit/body
// extending one row above and below the center. Rendering shares this grid geometry.
export const BOSS_ROW=2, BOSS_HALF_WIDTH=2, BOSS_DRAW_SCALE=1.8;
export function bossHullCells(boss){
 if(!boss||boss.hp<=0)return [];
 const cells=[];
 for(let x=boss.x-BOSS_HALF_WIDTH;x<=boss.x+BOSS_HALF_WIDTH;x++)if(x>=0&&x<COLS)cells.push({x,y:BOSS_ROW});
 if(boss.x>=0&&boss.x<COLS)cells.push({x:boss.x,y:BOSS_ROW-1},{x:boss.x,y:BOSS_ROW+1});
 return cells;
}
export const equal=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
const wrap=(n,max)=>(n+max)%max;
const wrapCell=p=>({x:wrap(p.x,COLS),y:wrap(p.y,ROWS)});
export function interpolateWrapped(from,to,alpha,size){let delta=to-from;if(delta>size/2)delta-=size;if(delta<-size/2)delta+=size;return from+delta*Math.max(0,Math.min(1,alpha));}
export const tickMs=notes=>Math.max(145,205-Math.floor(notes/4)*7);
export const speedLevel=notes=>1+Math.min(8,Math.floor(notes/4));
export function pickFood(snake,meteors,rng=Math.random){
 const occupied=new Set(snake.map(p=>p.y*COLS+p.x));
 const dangerous=new Set(meteors.filter(m=>!m.warning).map(m=>m.y*COLS+m.x));
 const cells=[];
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(!occupied.has(y*COLS+x)&&!dangerous.has(y*COLS+x))cells.push({x,y});
 return cells.length?cells[Math.min(cells.length-1,Math.floor(rng()*cells.length))]:null;
}
export function newGame(rng=Math.random){
 const snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];
 return {snake,dir:DIRECTIONS.right,food:pickFood(snake,[],rng),meteors:[],tick:0,notes:0,score:0,shields:0,shieldActive:false,shieldRemainingMs:0,shieldExpired:false,shieldApples:0,pulseCooldown:0,pulse:null,flash:0,shieldFlash:0,status:'ready',reason:'',boss:null,bossDefeated:false};
}
// A charge is earned by collecting five apples while empty. Press E (or the
// shield button) to arm it; it lasts ten active-play seconds or until the next impact.
export function armShield(game){
 if(game.status!=='running'||game.shields!==MAX_SHIELDS||game.shieldActive)return game;
 return {...game,shieldActive:true,shieldRemainingMs:SHIELD_DURATION_MS,shieldExpired:false};
}
// Timers use elapsed active-play milliseconds, independently of snake movement speed.
export function advanceAbilityTimers(game,elapsedMs){
 if(game.status!=='running'||!Number.isFinite(elapsedMs)||elapsedMs<=0)return game;
 const pulseCooldown=Math.max(0,game.pulseCooldown-elapsedMs);
 const shieldRemainingMs=game.shieldActive?Math.max(0,game.shieldRemainingMs-elapsedMs):0;
 if(game.shieldActive&&shieldRemainingMs===0)return {...game,pulseCooldown,shieldRemainingMs,shieldActive:false,shields:0,shieldApples:0,shieldExpired:true,shieldFlash:0};
 if(pulseCooldown===game.pulseCooldown&&shieldRemainingMs===game.shieldRemainingMs)return game;
 return {...game,pulseCooldown,shieldRemainingMs};
}
export function steer(current,next){return next&&!(current.x+next.x===0&&current.y+next.y===0)?next:current;}
function activateBoss(game){
 if(game.score<BOSS_SCORE||game.boss||game.bossDefeated||game.status!=='running')return game;
 return {...game,meteors:[],boss:{hp:BOSS_HP,x:Math.floor(COLS/2),age:0},flash:6};
}
// Only targets directly ahead of the head, without wrapping across screen edges.
export function findPulseTarget(game){
 const head=game.snake[0],dir=game.dir;
 const range=p=>{
   const dx=p.x-head.x,dy=p.y-head.y;
   if(dir.x&&dy===0&&dx*dir.x>0)return Math.abs(dx);
   if(dir.y&&dx===0&&dy*dir.y>0)return Math.abs(dy);
   return Infinity;
 };
 const targets=game.meteors.filter(m=>m.warning===0).map(m=>({cell:m,meteor:m}));
 for(const cell of bossHullCells(game.boss))targets.push({cell,boss:true});
 return targets.map(t=>({...t,distance:range(t.cell)})).filter(t=>Number.isFinite(t.distance)).sort((a,b)=>a.distance-b.distance)[0]||null;
}
export function firePulse(game){
 if(game.status!=='running'||game.pulseCooldown>0)return game;
 const target=findPulseTarget(game);
 const head=game.snake[0],dir=game.dir;
 // Fire on demand, including an empty lane. A shot never wraps, homes, or bends.
 const edge={x:dir.x>0?COLS-1:dir.x<0?0:head.x,y:dir.y>0?ROWS-1:dir.y<0?0:head.y};
 const pulse={from:{...head},to:target?{x:target.cell.x,y:target.cell.y}:edge,direction:{...dir},hit:!!target,life:3};
 let next={...game,pulse,pulseCooldown:PULSE_COOLDOWN_MS,flash:target?4:0};
 if(!target)return next;
 if(target.boss){
   const hp=game.boss.hp-1;
   next={...next,boss:{...game.boss,hp}};
   if(hp===0)return {...next,bossDefeated:true,boss:null,hullContact:false,meteors:[],score:game.score+BOSS_BONUS,
     status:'won',reason:game.practice?'Flying fortress defeated! Practice complete.':'Flying fortress defeated! Flight complete.'};
 }else next={...next,meteors:game.meteors.filter(m=>m!==target.meteor),score:game.score+10};
 return activateBoss(next);
}
export function tickGame(game,direction=game.dir,rng=Math.random,elapsedMs=tickMs(game.notes)){
 if(game.status!=='running')return game;
 game=advanceAbilityTimers(game,elapsedMs);
 const dir=steer(game.dir,direction),tick=game.tick+1,head=wrapCell({x:game.snake[0].x+dir.x,y:game.snake[0].y+dir.y});
 const eating=equal(head,game.food),body=eating?game.snake:game.snake.slice(0,-1);
 if(body.some(p=>equal(p,head)))return {...game,dir,tick,status:'over',reason:'You crossed your own trail. Shields protect against enemy fire, not your own body.'};
 const snake=[head,...body],notes=game.notes+Number(eating);
 let score=game.score+(eating?10:0),shields=game.shields,shieldActive=game.shieldActive,shieldRemainingMs=game.shieldRemainingMs,shieldExpired=game.shieldExpired,shieldApples=game.shieldApples,flash=Math.max(0,game.flash-1),shieldFlash=Math.max(0,game.shieldFlash-1);
 const pulseCooldown=game.pulseCooldown,pulse=game.pulse?.life>1?{...game.pulse,life:game.pulse.life-1}:null;
 // Apples eaten with a stored or armed shield never bank toward another.
 if(eating&&!shields){
   shieldApples++;
   if(shieldApples>=APPLES_PER_SHIELD){shields=MAX_SHIELDS;shieldApples=0;shieldExpired=false;}
 }
 // A collision is checked against the entire new body, including crossing a meteor's previous cell.
 let meteors=game.meteors.map(m=>m.warning>0?{...m,warning:m.warning-1,y:m.warning===1?0:-1}:tick%3===0?{...m,y:m.y+1}:m).filter(m=>m.y<ROWS);
 const strikes=meteors.filter(m=>m.warning===0&&snake.some(p=>equal(p,m)||game.meteors.some(old=>old.id===m.id&&old.warning===0&&equal(old,p))));
 let boss=game.boss;
 if(boss){
   // Keep the enlarged wings entirely inside the board.
   const margin=BOSS_HALF_WIDTH+1,center=(COLS-1)/2,amplitude=center-margin;
   boss={...boss,age:boss.age+1,x:Math.round(center+Math.sin((boss.age+1)*.035)*amplitude)};
 }
 // Check both positions when a wing and the caterpillar cross in one tick.
 // One shield absorbs one continuous contact, including the trailing segments.
 const hull=bossHullCells(boss);
 const overlaps=cells=>cells.some(cell=>snake.some(part=>equal(part,cell)));
 const touching=overlaps(hull);
 const impact=!game.hullContact&&(touching||overlaps(bossHullCells(game.boss)));
 const food=eating?pickFood(snake,[...meteors,...hull],rng):game.food;
 const next={...game,snake,dir,food,meteors,tick,notes,score,shields,shieldActive,shieldRemainingMs,shieldExpired,shieldApples,pulseCooldown,pulse,flash,shieldFlash,boss,hullContact:touching};
 if(impact&&(!shieldActive||strikes.length)){
   return {...next,status:'over',shields:0,shieldActive:false,shieldRemainingMs:0,shieldApples:0,
     reason:shieldActive?'Your shield stopped one hit, but the fortress and a shot struck together.':'You touched the flying fortress. Arm a shield before making contact.'};
 }
 if(impact||strikes.length){
   if(!shieldActive||strikes.length>1){
     return {...next,shields:0,shieldActive:false,shieldRemainingMs:0,shieldApples:0,shieldFlash:shieldActive?8:0,status:'over',reason:shieldActive?'Two shots hit at once. Your shield absorbed only one.':shields?'Enemy fire hit before you armed your shield. Press E to arm a ready shield.':'Enemy fire hit your caterpillar. Collect five apples, then press E to arm a ten-second, one-hit shield.'};
   }
   shields=0;shieldActive=false;shieldRemainingMs=0;shieldExpired=false;shieldApples=0;shieldFlash=9;
   meteors=meteors.filter(m=>!strikes.includes(m));
 }
 // Standard encounters are spaced out; the boss introduces two warned lanes at a time.
 const interval=notes>=12?54:notes>=6?66:85,maxMeteors=notes>=12?2:1;
 const spawn=boss?boss.age>=20&&boss.age%44===20:tick>=85&&tick%interval===0;
 if(spawn&&meteors.length<(boss?2:maxMeteors)){
   const slots=boss?Math.min(2-meteors.length,2):1;
   for(let i=0;i<slots;i++){
     const cols=Array.from({length:COLS},(_,x)=>x).filter(x=>!meteors.some(m=>Math.abs(m.x-x)<(boss?3:1))&&game.food?.x!==x&&Math.abs(x-head.x)>2);
     if(!cols.length)break;
     const x=cols[Math.min(cols.length-1,Math.floor(rng()*cols.length))];
     meteors.push({id:tick+':'+x,x,y:-1,warning:boss?12:14});
   }
 }
 return activateBoss({...next,meteors,shields,shieldActive,shieldRemainingMs,shieldExpired,shieldApples,shieldFlash,status:food?'running':'won',reason:food?'':'You ate every apple!'});
}



// Start in the central firing lane without awarding the normal unlock points.
export function newBossPractice(rng=Math.random){
 const x=Math.floor(COLS/2);
 const snake=[5,4,3].map(offset=>({x,y:ROWS-offset}));
 const boss={hp:BOSS_HP,x,age:0};
 return armShield({...newGame(rng),practice:true,status:'running',snake,dir:DIRECTIONS.up,
   boss,food:pickFood(snake,bossHullCells(boss),rng),shields:MAX_SHIELDS});
}
export const scoreEligible=game=>!game.practice&&game.score>0;
