import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {COLS,ROWS,DIRECTIONS,newGame,tickGame,tickMs,steer,APPLES_PER_SHIELD,BOSS_HP,BOSS_ROW,BOSS_DRAW_SCALE,firePulse as launchPulse,findPulseTarget,interpolateWrapped} from './snakeOrbit.js';
import ArcadeLeaderboard from './ArcadeLeaderboard.jsx';
import './secretArcade.css';

const tracks=['AeO81mfRook','acA8Rr3gEco','cqsmlQdGCnk','c3VR6IBgWtA','fV8bKLHKLYI','NgsWGfUlwJI','GJkuTz58Ccg','Bv-1BnoB75k'];
const musicURL='https://www.youtube-nocookie.com/embed/'+tracks[0]+'?autoplay=1&playsinline=1&loop=1&playlist='+tracks.slice(1).join(',');
const PENDING_KEY='solafliy-orbit-pending-v2',BEST_KEY='solafliy-orbit-best-v2';
function readPending(){try{const v=JSON.parse(sessionStorage.getItem(PENDING_KEY));return Number.isInteger(v?.score)&&v.score>0&&Number.isInteger(v.apples)&&typeof v.bossDefeated==='boolean'?v:null}catch{return null}}
const controls={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const CELL=28,W=COLS*CELL,H=ROWS*CELL;
const TAU=Math.PI*2;
const palettes=[['#298854','#70af50'],['#2a996b','#90c96b'],['#176d56','#55a95e'],['#4e9949','#a1c968'],['#287f7b','#64bb83'],['#367b38','#80b957']];
let sprites=null,backdrop=null,backdropNotes=-1;
const ellipse=(c,x,y,rx,ry,fill,rotation=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,TAU);c.fill();};
function texture(c,x,y,rx,ry,color){
 for(let i=0;i<16;i++){const a=i*2.4,r=Math.sqrt((i+1)/17)*.83;ellipse(c,x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,.7+(i%3)*.25,.6,color,i);}
}
function sprite(width,height,paint){
 const layer=document.createElement('canvas');layer.width=width;layer.height=height;paint(layer.getContext('2d'));return layer;
}
function makeSprites(){
 const bodies=palettes.map(([dark,light],index)=>sprite(44,44,c=>{
   c.translate(22,22);ellipse(c,0,11,4,3,'#ba8a4d',.3);ellipse(c,-7,10,3,3,'#ba8a4d',-.4);
   ellipse(c,0,0,15.5,13.2,dark,(index%3-1)*.14);
   ellipse(c,-2,-3,12.5,9.7,light,(index%3-1)*.14);
   ellipse(c,0,3,13,8,dark+'66',-.12);
   texture(c,0,0,13,11,'#dce8a530');
 }));
 const head=sprite(56,56,c=>{
   c.translate(28,28);
   c.strokeStyle='#956da6';c.lineWidth=3;c.lineCap='round';
   for(const s of [-1,1]){c.beginPath();c.moveTo(s*6,-9);c.quadraticCurveTo(s*9,-20,s*13,-23);c.stroke();ellipse(c,s*13,-23,2.7,5.0,'#b48ac0',s*.37);}
   ellipse(c,-7,12,3.4,5,'#ca844a');ellipse(c,7,12,3.4,5,'#ca844a');
   ellipse(c,0,0,16,15.5,'#c74431',.08);
   ellipse(c,-2,-3,13.5,12.3,'#ed6950',.15);
   texture(c,0,0,13,13,'#ffd88e45');
   for(const s of [-1,1]){
     ellipse(c,s*6,-3,5.3,6.5,'#edcb65',s*.13);
     ellipse(c,s*6+1,-2.5,3.1,4.7,'#315b37',s*.13);
     ellipse(c,s*6+.1,-4.6,1.1,1.2,'#faf1cb');
   }
   ellipse(c,0,7,3.2,2,'#793526');
 });
 const apple=sprite(40,40,c=>{
   c.translate(20,20);
   ellipse(c,0,5,12,11,'#9f2537');ellipse(c,-4,2,9,11,'#f7655b',-.22);ellipse(c,5,3,8.4,10.6,'#e14844',.22);
   ellipse(c,-6,-3,2.4,4.8,'#ffd7a8a8',.35);
   c.strokeStyle='#c89460';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(-2,-10,2,-14);c.stroke();
   ellipse(c,5,-10,7,2.9,'#8ec96a',-.65);
 });
 return {bodies,head,apple};
}
function background(notes){
 if(backdrop&&backdropNotes===notes)return backdrop;
 backdropNotes=notes;
 backdrop=sprite(W,H,c=>{
   const bg=c.createLinearGradient(0,0,W*.1,H);bg.addColorStop(0,'#202d42');bg.addColorStop(.52,'#253b48');bg.addColorStop(1,'#14282f');c.fillStyle=bg;c.fillRect(0,0,W,H);
   // Soft, lightly textured clouds at the edges; readable, dark center for the game.
   for(const [x,y,scale] of [[36,420,1.7],[602,466,1.5],[-28,130,1.2],[658,103,1.1]]){
     c.save();c.globalAlpha=.22;c.translate(x,y);c.scale(scale,scale);
     for(const [dx,dy,rx,ry] of [[-38,8,67,24],[0,-9,52,37],[34,4,50,26],[74,16,56,21]])ellipse(c,dx,dy,rx,ry,'#b2aa84');
     c.restore();
   }
   for(let i=0;i<98;i++){let x=(i*139+27)%W,y=(i*i*19+19)%H;const large=i%11===0;c.fillStyle=large?'#e9d6a5bc':'#c0cfbf49';c.beginPath();c.arc(x,y,large?1.8:.65,0,TAU);c.fill();if(large){c.strokeStyle='#ebd9a750';c.lineWidth=.8;c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke();}}
   for(let i=0;i<170;i++){const x=(i*103+59)%W,y=(i*61+7)%H;c.fillStyle='#e4ddaa0a';c.fillRect(x,y,2,1)}
   c.save();c.translate(W/2,H/2);const scale=1+Math.min(1.8,notes*.065);c.scale(scale,scale);c.globalAlpha=.14+Math.min(.10,notes*.006);c.shadowColor='#ff354c';c.shadowBlur=22;c.strokeStyle='#ff526b';c.fillStyle='#f04a64';c.lineWidth=3;c.lineJoin='round';
   c.beginPath();c.moveTo(-58,-40);c.quadraticCurveTo(0,-59,58,-40);c.lineTo(44,-23);c.quadraticCurveTo(0,-36,-44,-23);c.closePath();c.fill();c.stroke();
   c.beginPath();c.moveTo(-12,-22);c.lineTo(12,-22);c.lineTo(7,18);c.lineTo(0,53);c.lineTo(-7,18);c.closePath();c.fill();c.stroke();
   c.globalAlpha=.13;c.shadowBlur=0;c.strokeStyle='#ff526b';c.lineWidth=1;c.beginPath();c.arc(0,0,83,0,TAU);c.stroke();c.restore();
   c.strokeStyle='#a6c8f00e';c.lineWidth=1;c.beginPath();for(let x=0;x<=COLS;x++){c.moveTo(x*CELL+.5,0);c.lineTo(x*CELL+.5,H)}for(let y=0;y<=ROWS;y++){c.moveTo(0,y*CELL+.5);c.lineTo(W,y*CELL+.5)}c.stroke();
 });return backdrop;
}
function wrappedSprite(c,img,x,y,scale=1){
 const w=img.width*scale,h=img.height*scale;
 x=(x+W)%W;y=(y+H)%H;
 const xs=[x],ys=[y];if(x<w/2)xs.push(x+W);if(x>W-w/2)xs.push(x-W);if(y<h/2)ys.push(y+H);if(y>H-h/2)ys.push(y-H);
 for(const px of xs)for(const py of ys)c.drawImage(img,px-w/2,py-h/2,w,h);
}
function draw(canvas,g,previous=g,alpha=1,now=0){
 const c=canvas?.getContext('2d');if(!c)return;if(!sprites)sprites=makeSprites();
 c.drawImage(background(g.notes),0,0);
 for(const m of g.meteors){
   let x=m.x*CELL+CELL/2;
   if(m.warning){c.fillStyle='#f0645520';c.fillRect(m.x*CELL,0,CELL,H);c.strokeStyle='#f98772';c.setLineDash([6,7]);c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();c.setLineDash([]);c.font='bold 18px monospace';c.fillStyle='#ffb3a2';c.textAlign='center';c.fillText('!',x,20);continue}
   const old=previous.meteors.find(p=>p.x===m.x&&p.warning===0);
   let y=((old?old.y+(m.y-old.y)*alpha:m.y)*CELL)+CELL/2;c.fillStyle='#e5694b66';c.beginPath();c.moveTo(x-7,y);c.lineTo(x,y-26);c.lineTo(x+7,y);c.fill();ellipse(c,x,y,9,9,'#f6a15e');ellipse(c,x-3,y+1,3,3,'#812f36');
 }
 // The final defender: a little brass-and-ceramic skyship, drawn as a hand-painted toy.
 if(g.boss&&g.boss.hp>0){
   const bx=(previous.boss?previous.boss.x+(g.boss.x-previous.boss.x)*alpha:g.boss.x)*CELL+CELL/2,by=(BOSS_ROW+.5)*CELL;
   c.save();c.translate(bx,by);c.scale(BOSS_DRAW_SCALE,BOSS_DRAW_SCALE);
   c.strokeStyle='#503c35';c.lineWidth=2.2;c.lineJoin='round';c.lineCap='round';
   // Warm halo and three exhaust motes.
   const glow=c.createRadialGradient(0,5,5,0,5,49);glow.addColorStop(0,'#ecc87966');glow.addColorStop(.6,'#ecc87920');glow.addColorStop(1,'#ecc87900');c.fillStyle=glow;c.fillRect(-49,-44,98,88);
   for(let i=0;i<3;i++){const a=.45+.25*Math.sin(now/150+i);c.globalAlpha=a;ellipse(c,-17+i*17,16+i%2*3,2.1,4,'#e6be76');c.globalAlpha=1}
   // Shell plates/wings.
   c.fillStyle='#b78557';c.beginPath();c.moveTo(-10,-12);c.quadraticCurveTo(-25,-16,-40,0);c.quadraticCurveTo(-35,13,-15,12);c.lineTo(15,12);c.quadraticCurveTo(35,13,40,0);c.quadraticCurveTo(25,-16,10,-12);c.closePath();c.fill();c.stroke();
   c.fillStyle='#d3a970';c.beginPath();c.moveTo(-36,1);c.quadraticCurveTo(-24,-6,-13,-4);c.lineTo(-18,7);c.quadraticCurveTo(-31,6,-36,1);c.fill();c.beginPath();c.moveTo(36,1);c.quadraticCurveTo(24,-6,13,-4);c.lineTo(18,7);c.quadraticCurveTo(31,6,36,1);c.fill();
   // Soft enamel highlights and tiny plated seams.
   c.strokeStyle='#efc998';c.lineWidth=1.25;
   for(const sign of [-1,1]){c.beginPath();c.moveTo(sign*17,-8);c.quadraticCurveTo(sign*28,-10,sign*37,-1);c.stroke();for(const n of [20,27,33])ellipse(c,sign*n,7,.95,.95,'#76513d');}
   ellipse(c,0,1,23,15,'#e4cfab');c.strokeStyle='#644b40';c.beginPath();c.ellipse(0,1,23,15,0,0,TAU);c.stroke();
   ellipse(c,0,-4,16,12,'#3f6264');c.strokeStyle='#8c654c';c.beginPath();c.ellipse(0,-4,16,12,0,0,TAU);c.stroke();
   ellipse(c,-5,-8,7,3,'#a5bda5',-.3);ellipse(c,0,-1,6,6,'#e8bd70');ellipse(c,-1,-2,3,3,'#fff4cb');
   c.strokeStyle='#f1d29b';c.lineWidth=.85;c.beginPath();c.arc(0,-1,8,0,TAU);c.stroke();
   ellipse(c,-24,3,4,3,'#8f593f');ellipse(c,24,3,4,3,'#8f593f');ellipse(c,-24,3,2,1.5,'#fce2a1');ellipse(c,24,3,2,1.5,'#fce2a1');
   for(const x of [-20,-12,12,20])ellipse(c,x,9,1.2,1.2,'#927053');
   c.strokeStyle='#7f6d48';c.beginPath();c.moveTo(0,-16);c.lineTo(0,-23);c.stroke();ellipse(c,0,-24,2.5,2.5,'#f4d695');
   // Six individually readable brass health pips beneath the hull.
   c.strokeStyle='#a78a55';c.lineWidth=.85;c.fillStyle='#302b26';c.fillRect(-30,22,60,7);c.strokeRect(-30,22,60,7);
   for(let i=0;i<BOSS_HP;i++){c.fillStyle=i<g.boss.hp?'#f3cb80':'#665950';c.fillRect(-28+i*9.6,24,7.9,3.2)}
   c.restore();
 }
 if(g.food)wrappedSprite(c,sprites.apple,g.food.x*CELL+CELL/2,g.food.y*CELL+CELL/2,.88+.025*Math.sin(now/230));
 // A continuous, softly bobbing caterpillar; collision remains on the original grid.
 for(let i=g.snake.length-1;i>=0;i--){
   const p=g.snake[i],old=previous.snake[Math.min(i,previous.snake.length-1)]||p;
   const x=interpolateWrapped(old.x,p.x,alpha,COLS)*CELL+CELL/2;
   const y=interpolateWrapped(old.y,p.y,alpha,ROWS)*CELL+CELL/2;
   const bob=i?Math.sin(now/150-i*.75)*1.0:0;
   if(g.shields||g.shieldFlash){c.save();c.globalAlpha=g.shields?.48:Math.max(0,g.shieldFlash/9)*.8;c.strokeStyle=g.shields?'#80f6ff':'#ffc77a';c.fillStyle=g.shields?'#81f2ff35':'#ffc77a22';c.lineWidth=2.3;const sx=(x+W)%W,sy=(y+bob+H)%H;for(const ox of [0,...(sx<24?[W]:sx>W-24?[-W]:[])])for(const oy of [0,...(sy<24?[H]:sy>H-24?[-H]:[])]){c.beginPath();c.arc(sx+ox,sy+oy,19,0,TAU);c.fill();c.stroke()}c.restore();}
   wrappedSprite(c,i===0?sprites.head:sprites.bodies[(i-1)%sprites.bodies.length],x,y+bob,i===0?.82:i===g.snake.length-1?.89:1);
 }
 const head=g.snake[0];
 if(head&&g.status==='running'){
   const old=previous.snake[0]||head;
   const hx=((interpolateWrapped(old.x,head.x,alpha,COLS)*CELL+CELL/2+W)%W),hy=((interpolateWrapped(old.y,head.y,alpha,ROWS)*CELL+CELL/2+H)%H);
   const lock=findPulseTarget(g);
   c.save();c.translate(hx+g.dir.x*19,hy+g.dir.y*19);c.rotate(Math.atan2(g.dir.y,g.dir.x));c.fillStyle=lock&&g.pulseCooldown===0?'#f6d38a':'#e1d5af88';c.beginPath();c.moveTo(4,0);c.lineTo(-3,-3.5);c.lineTo(-3,3.5);c.closePath();c.fill();c.restore();
 }
 if(g.pulse){
   const a=g.pulse.from,b=g.pulse.to,cx=(a.x*CELL+CELL/2),cy=(a.y*CELL+CELL/2),dx=(b.x-a.x)*CELL,dy=(b.y-a.y)*CELL;
   // A short golden spark, not a continuous laser. It travels on the same row or column.
   const t=Math.max(0,Math.min(1,(3-g.pulse.life+alpha)/2.2)),x=cx+dx*t,y=cy+dy*t,angle=Math.atan2(dy,dx);
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=.92-(t*.25);c.fillStyle='#efb56b77';c.beginPath();c.moveTo(-20,0);c.lineTo(1,-4);c.lineTo(1,4);c.closePath();c.fill();
   ellipse(c,0,0,6.5,3.4,'#f3cf89');ellipse(c,2,0,3.5,2.1,'#fff6c8');c.restore();
   if(t>.84){c.save();c.globalAlpha=(1-t)*4;c.strokeStyle='#f6d98c';c.lineWidth=2;c.beginPath();c.arc(cx+dx,cy+dy,8+10*t,0,TAU);c.stroke();c.restore();}
 }

}
function ArrowPad({turn}){
 return <div className="orbit-pad" aria-label="Directional controls"><button type="button" className="orbit-up" aria-label="Move up" onClick={()=>turn('up')}>↑</button><button type="button" aria-label="Move left" onClick={()=>turn('left')}>←</button><button type="button" aria-label="Move down" onClick={()=>turn('down')}>↓</button><button type="button" aria-label="Move right" onClick={()=>turn('right')}>→</button></div>
}
export default function SecretArcade({onClose}){
 const modal=useRef(null),board=useRef(null),canvas=useRef(null),touch=useRef(null),nextDir=useRef(null);
 const [mode,M]=useState(null),[music,U]=useState(false),[game,G]=useState(()=>newGame()),[paused,P]=useState(false),[leaderboard,LB]=useState(false),[pending,PN]=useState(readPending),[best,B]=useState(()=>{try{return Math.max(0,Number(localStorage.getItem(BEST_KEY))||0)}catch{return 0}});
 const gameRef=useRef(game);
 const commitGame=next=>{gameRef.current=next;G(next)};
 const isPlaying=mode!==null&&game.status==='running'&&!paused&&!leaderboard;
 const targetReady=!!findPulseTarget(game);
 const showLeaderboard=()=>{if(gameRef.current.status==='running')P(true);LB(true)};
 const closeLeaderboard=()=>{LB(false);requestAnimationFrame(()=>board.current?.focus())};
 const clearPending=()=>{PN(null);try{sessionStorage.removeItem(PENDING_KEY)}catch{}};
 useEffect(()=>{const dialog=modal.current;dialog.showModal();const prev=document.body.style.overflow;document.body.style.overflow='hidden';document.body.classList.add('arcade-open');return()=>{document.body.style.overflow=prev;document.body.classList.remove('arcade-open');dialog.close()}},[]);
 useEffect(()=>{if(game.score>best){B(game.score);try{localStorage.setItem(BEST_KEY,String(game.score))}catch{}}},[game.score,best]);
 useEffect(()=>{if((game.status==='over'||game.status==='won')&&game.score>0){const run={score:game.score,apples:game.notes,bossDefeated:game.bossDefeated};PN(old=>{const next=!old||run.score>old.score?run:old;try{sessionStorage.setItem(PENDING_KEY,JSON.stringify(next))}catch{}return next;})}},[game.status,game.score,game.notes,game.bossDefeated]);
 useEffect(()=>{
   if(mode===null||leaderboard)return;
   if(!isPlaying){draw(canvas.current,gameRef.current);return;}
   // Fixed-step gameplay at the established difficulty, interpolated rendering at display refresh rate.
   let raf=0,last=performance.now(),acc=0,previous=gameRef.current;
   function frame(now){
     acc+=Math.min(100,Math.max(0,now-last));last=now;
     let current=gameRef.current,step=tickMs(current.notes);
     if(acc>=step){
       acc-=step;previous=current;
       const dir=nextDir.current;nextDir.current=null;
       current=tickGame(current,dir||current.dir,Math.random);commitGame(current);step=tickMs(current.notes);
     }
     const ended=current.status!=='running';
     draw(canvas.current,current,previous,ended?1:Math.min(1,acc/step),now);
     if(!ended)raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
 },[isPlaying,mode,game.status,leaderboard]);
 useEffect(()=>{const hide=()=>{if(document.hidden){P(true);U(false)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 function choose(withMusic){M(withMusic?'music':'silent');U(withMusic);P(false);requestAnimationFrame(()=>board.current?.focus());}
 function restart(){nextDir.current=null;commitGame(newGame());P(false);requestAnimationFrame(()=>board.current?.focus())}
 function start(){if(gameRef.current.status==='ready')commitGame({...gameRef.current,status:'running'});P(false);board.current?.focus()}
 function turn(name){
   const g=gameRef.current;if(g.status==='over'||g.status==='won')return;
   if(!nextDir.current){const next=steer(g.dir,DIRECTIONS[name]);if(next!==g.dir)nextDir.current=next;}
   if(g.status==='ready')start();
   board.current?.focus();
 }
 function firePulse(){if(gameRef.current.status!=='running'||paused||leaderboard)return;const next=launchPulse(gameRef.current);if(next!==gameRef.current)commitGame(next);board.current?.focus()}
 function key(e){
   if(mode===null||leaderboard||e.target?.matches?.('input,textarea,select'))return;
   const name=controls[e.key]||controls[e.key.toLowerCase()];
   if(name){e.preventDefault();turn(name)}
   else if(e.key.toLowerCase()==='f'){e.preventDefault();firePulse()}
   else if(e.code==='Space'&&e.target===board.current){e.preventDefault();if(game.status==='ready')start();else if(game.status==='running')P(p=>!p)}
 }
 const over=game.status==='over'||game.status==='won';
 return createPortal(<dialog className="orbit-dialog" data-music={music} ref={modal} aria-label="Eat Your Playlist - Space Defenders Edition" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===modal.current)onClose()}} onKeyDown={key}><section className="orbit-shell">
 <header className="orbit-heading"><div><div className="orbit-kicker">Solafliy’s little arcade</div><h2>eat your playlist<span>.</span></h2><div className="orbit-edition">Space Defenders Edition</div></div><button type="button" className="orbit-close" aria-label="Close game" title="Close (Esc)" onClick={onClose}>×</button></header>
 {leaderboard?<ArcadeLeaderboard pending={pending} onSaved={clearPending} onBack={closeLeaderboard}/>:mode===null?<div className="orbit-gate"><div className="orbit-glyph" aria-hidden="true">♪</div><h3>Found the little singer.</h3><p>A tiny caterpillar, a sky full of stars, and a little music for the journey. Eat apples and defend your trail. Shall we put on a record?</p><div className="orbit-choice"><button type="button" autoFocus onClick={()=>choose(false)}>No, quiet please</button><button type="button" className="orbit-primary" onClick={()=>choose(true)}>Yes, play Joji</button><button type="button" onClick={showLeaderboard}>Leaderboard{pending?' · unsaved score':''}</button></div><small>Music is optional each time. YouTube may play ads. Prefer your own player? <a href="https://open.spotify.com/album/7MLyEn1CPizpS8bjZ7zzrT" target="_blank" rel="noopener noreferrer">Open the album on Spotify</a> and choose silent play. Esc or click outside to leave.</small></div>:<>
 <div className={'orbit-layout'+(music?' orbit-with-music':'')}>
 <div className="orbit-play">
 <div className="orbit-stats"><span>Score <strong>{game.score}</strong></span><span>Best <strong>{best}</strong></span><span>Apples <strong>{game.notes}</strong></span><span className="orbit-shields">Shield <strong aria-label={game.shields?'One shield charged':(game.notes%APPLES_PER_SHIELD)+' of '+APPLES_PER_SHIELD+' apples toward a shield'}>{game.shields?'◆ Ready':<i>{'◇ '+game.notes%APPLES_PER_SHIELD+'/'+APPLES_PER_SHIELD}</i>}</strong></span></div>
 {game.boss&&<div className="orbit-boss-state" role="status" data-arriving={game.boss.age<18}><strong>{game.boss.hp===0?'Defender defeated':game.boss.age<18?'Final defender approaching':'Final defender'}</strong><span className="orbit-boss-health" aria-label={game.boss.hp+' of '+BOSS_HP+' boss health'}><span className="orbit-boss-pips" aria-hidden="true">{Array.from({length:BOSS_HP},(_,i)=><i key={i} data-filled={i<game.boss.hp}/>)}</span><span>{game.boss.hp}/{BOSS_HP}</span></span></div>}
 <div className="orbit-board" ref={board} tabIndex={0} aria-label="Caterpillar game board. Arrow keys or WASD to steer. F to fire. Space to pause." onPointerDown={e=>{if(e.pointerType!=='mouse'){touch.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerUp={e=>{if(!touch.current)return;const dx=e.clientX-touch.current.x,dy=e.clientY-touch.current.y;touch.current=null;if(Math.max(Math.abs(dx),Math.abs(dy))>14)turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')}} onPointerCancel={()=>{touch.current=null}}>
 <canvas ref={canvas} width={W} height={H} aria-hidden="true"/>
 {(game.status==='ready'||over||paused)&&<div className="orbit-overlay"><div><h3>{over?(game.status==='won'?'Orbit complete':'Lost in space'):paused?'Paused':'Ready to drift?'}</h3><p>{over?game.reason:paused?'Take a breather.':'Eat five apples for a one-hit shield. Line up with a defender and press F. Reach 800 to meet the final defender.'}</p><button type="button" className="orbit-primary" onClick={over?restart:start}>{over?'Play again':paused?'Resume':'Start game'}</button>{over&&game.score>0&&<button type="button" className="orbit-save-run" onClick={showLeaderboard}>Save score / leaderboard</button>}</div></div>}
 </div>
 <div className="orbit-under"><p>Arrows / WASD or swipe. Face a defender and press F; shots go straight ahead. Five apples = one whole-body shield.</p><div><button type="button" className="orbit-pulse" onClick={firePulse} disabled={!isPlaying||game.pulseCooldown>0||!targetReady} aria-label="Fire straight-ahead defender spark">{game.pulseCooldown>0?'Pulse '+(game.pulseCooldown/1000).toFixed(1)+'s':targetReady?'Fire spark · F':'Line up · F'}</button><button type="button" onClick={()=>P(p=>!p)} disabled={game.status!=='running'}>{paused?'Resume':'Pause'}</button><button type="button" onClick={restart}>Restart</button><button type="button" onClick={()=>U(m=>!m)} aria-pressed={music}>{music?'Music off':'Music on'}</button><button type="button" onClick={showLeaderboard}>Leaderboard</button></div></div>
 <ArrowPad turn={turn}/>
 </div>
 {music&&<aside className="orbit-music"><div className="orbit-record-art" aria-hidden="true"><span>♪</span></div><h3>Joji radio</h3><p><em>Piss In The Wind</em> and a few favorites.</p><iframe title="Joji official music playlist" src={musicURL} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><small>YouTube may include ads. If playback is blocked, press Play.</small><a href="https://open.spotify.com/album/7MLyEn1CPizpS8bjZ7zzrT" target="_blank" rel="noopener noreferrer">Listen on Spotify ↗</a></aside>}
 </div></>}
 </section></dialog>,document.body);
}


