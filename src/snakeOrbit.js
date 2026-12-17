export const COLS=24,ROWS=18;
export const DIRECTIONS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
export const MAX_SHIELDS=3, PULSE_COOLDOWN=45;
export const equal=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const wrap=(n,max)=>(n+max)%max;
const wrapCell=p=>({x:wrap(p.x,COLS),y:wrap(p.y,ROWS)});
// Interpolate short paths across wrapped edges without changing grid collision rules.
export function interpolateWrapped(from,to,alpha,size){let delta=to-from;if(delta>size/2)delta-=size;if(delta<-size/2)delta+=size;return from+delta*Math.max(0,Math.min(1,alpha));}
export const tickMs=notes=>Math.max(145,205-Math.floor(notes/4)*7);
export const speedLevel=notes=>1+Math.min(8,Math.floor(notes/4));
export function pickFood(snake,meteors,rng=Math.random){
 const cells=[];
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(!snake.some(p=>equal(p,{x,y}))&&!meteors.some(m=>m.x===x&&Math.max(0,m.y)===y))cells.push({x,y});
 return cells.length?cells[Math.min(cells.length-1,Math.floor(rng()*cells.length))]:null;
}
export function newGame(rng=Math.random){
 const snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];
 return {snake,dir:DIRECTIONS.right,food:pickFood(snake,[],rng),meteors:[],bolts:[],tick:0,notes:0,score:0,shields:2,pulseCooldown:0,flash:0,status:'ready',reason:''};
}
export function steer(current,next){return next&&!(current.x+next.x===0&&current.y+next.y===0)?next:current;}
export function tickGame(game,direction=game.dir,rng=Math.random,fire=false){
 if(game.status==='over'||game.status==='won')return game;
 const dir=steer(game.dir,direction),tick=game.tick+1,head=wrapCell({x:game.snake[0].x+dir.x,y:game.snake[0].y+dir.y});
 const eating=equal(head,game.food),body=eating?game.snake:game.snake.slice(0,-1);
 const fail=reason=>({...game,dir,tick,status:'over',reason});
 if(body.some(p=>equal(p,head)))return fail('You crossed your own trail.');
 const snake=[head,...body],notes=game.notes+Number(eating);
 let score=game.score+(eating?10:0),shields=game.shields,flash=Math.max(0,game.flash-1),pulseCooldown=Math.max(0,game.pulseCooldown-1);
 if(eating||tick%110===0)shields=Math.min(MAX_SHIELDS,shields+1);
 let meteors=game.meteors.map(m=>m.warning>0?{...m,warning:m.warning-1,y:m.warning===1?0:-1}:tick%3===0?{...m,y:m.y+1}:m).filter(m=>m.y<ROWS);
 // Pulse bolts travel one cell every tick, in the direction of the snake's head.
 let bolts=game.bolts.map(b=>({...b,x:b.x+b.dx,y:b.y+b.dy})).filter(b=>b.x>=0&&b.x<COLS&&b.y>=0&&b.y<ROWS);
 if(fire&&pulseCooldown===0){const target=wrapCell({x:head.x+dir.x,y:head.y+dir.y});bolts.push({...target,dx:dir.x,dy:dir.y});pulseCooldown=PULSE_COOLDOWN;}
 meteors=meteors.filter(m=>{const hit=m.warning===0&&bolts.findIndex(b=>equal(b,m));if(hit!==false&&hit>=0){bolts.splice(hit,1);score+=5;flash=4;return false}return true});
 // Only the pilot (head) can take meteor damage. A growing musical trail does not.
 const strikes=meteors.filter(m=>m.warning===0&&(equal(m,head)||game.meteors.some(old=>old.x===m.x&&old.warning===0&&equal(old,head))));
 if(strikes.length){
   if(shields<1)return fail('Your shields ran out. Try collecting more apples or firing a pulse.');
   shields--;flash=8;meteors=meteors.filter(m=>!strikes.includes(m));
 }
 // A long opening runway and a slower, capped encounter rate prevent crowded lanes.
 const interval=notes>=12?52:notes>=6?65:85,maxMeteors=notes>=12?2:1;
 if(tick>=85&&tick%interval===0&&meteors.length<maxMeteors){
   const cols=Array.from({length:COLS},(_,i)=>i).filter(x=>!meteors.some(m=>m.x===x)&&game.food?.x!==x&&Math.abs(x-head.x)>2);
   if(cols.length)meteors.push({x:cols[Math.min(cols.length-1,Math.floor(rng()*cols.length))],y:-1,warning:12});
 }
 const food=eating?pickFood(snake,meteors,rng):game.food;
 return {snake,dir,food,meteors,bolts,tick,notes,score,shields,pulseCooldown,flash,status:food?'running':'won',reason:food?'':'You ate every apple!'};
}
