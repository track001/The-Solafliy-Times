export const COLS=24,ROWS=18;
export const DIRECTIONS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
export const equal=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
export function pickFood(snake,meteors,rng=Math.random){
 const cells=[];
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(!snake.some(p=>equal(p,{x,y}))&&!meteors.some(m=>m.x===x&&Math.max(0,m.y)===y))cells.push({x,y});
 return cells.length?cells[Math.min(cells.length-1,Math.floor(rng()*cells.length))]:null;
}
export function newGame(rng=Math.random){
 const snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];
 return {snake,dir:DIRECTIONS.right,food:pickFood(snake,[],rng),meteors:[],tick:0,score:0,status:'ready',reason:''};
}
export function steer(current,next){return next&&!(current.x+next.x===0&&current.y+next.y===0)?next:current;}
export function tickGame(game,direction=game.dir,rng=Math.random){
 if(game.status==='over'||game.status==='won')return game;
 const dir=steer(game.dir,direction),tick=game.tick+1,head={x:game.snake[0].x+dir.x,y:game.snake[0].y+dir.y};
 const eating=equal(head,game.food),body=eating?game.snake:game.snake.slice(0,-1);
 const fail=reason=>({...game,dir,tick,status:'over',reason});
 if(head.x<0||head.x>=COLS||head.y<0||head.y>=ROWS)return fail('You drifted out of orbit.');
 if(body.some(p=>equal(p,head)))return fail('You crossed your own trail.');
 const snake=[head,...body],score=game.score+(eating?10:0);
 let meteors=game.meteors.map(m=>m.warning>0?{...m,warning:m.warning-1,y:m.warning===1?0:-1}:tick%2===0?{...m,y:m.y+1}:m).filter(m=>m.y<ROWS);
 // A collision can occur with the existing meteor or where it moves this tick.
 if([...game.meteors,...meteors].some(m=>m.warning===0&&snake.some(p=>equal(p,m))))return fail('A meteor hit your orbit.');
 const interval=Math.max(13,35-Math.floor(score/30)*3);
 if(tick>=18&&tick%interval===0&&meteors.length<4){
   const cols=Array.from({length:COLS},(_,i)=>i).filter(x=>!meteors.some(m=>m.x===x)&&game.food?.x!==x);
   if(cols.length)meteors.push({x:cols[Math.min(cols.length-1,Math.floor(rng()*cols.length))],y:-1,warning:7});
 }
 const food=eating?pickFood(snake,meteors,rng):game.food;
 return {snake,dir,food,meteors,tick,score,status:food?'running':'won',reason:food?'':'You collected every note!'};
}
export const tickMs=score=>Math.max(85,155-Math.floor(score/30)*9);
