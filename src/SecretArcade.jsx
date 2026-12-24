import DirectionIcon from './DirectionIcon.jsx';
import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {createPortal} from 'react-dom';
import {COLS,ROWS,DIRECTIONS,newGame,newBossPractice,scoreEligible,tickGame,tickMs,steer,APPLES_PER_SHIELD,BOSS_HP,BOSS_ROW,BOSS_DRAW_SCALE,firePulse as launchPulse,armShield,findPulseTarget,interpolateWrapped,advanceAbilityTimers} from './snakeOrbit.js';
import {subscribeAccount,getAccountSnapshot,getArcadeNote} from './accountStorage.js';
import RecordCrowd from './RecordCrowd.jsx';
import ArcadeLeaderboard from './ArcadeLeaderboard.jsx';
import ArcadeCoach from './ArcadeCoach.jsx';
import {shuffledJojiURL} from './jojiRadio.js';
import './secretArcade.css';

const PENDING_KEY='solafliy-orbit-pending-v2';
function readPending(){try{const v=JSON.parse(sessionStorage.getItem(PENDING_KEY));return Number.isInteger(v?.score)&&v.score>0&&Number.isInteger(v.apples)&&typeof v.bossDefeated==='boolean'?v:null}catch{return null}}
const controls={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const CELL=28,W=COLS*CELL,H=ROWS*CELL;
const TAU=Math.PI*2;
const palettes=[['#298854','#70af50'],['#2a996b','#90c96b'],['#176d56','#55a95e'],['#4e9949','#a1c968'],['#287f7b','#64bb83'],['#367b38','#80b957']];
let sprites=null,backdrop=null,backdropNotes=-1,shieldLayer=null;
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
 // Original aircraft cannon round: amber core, scarlet jacket, short luminous wake.
 const round=sprite(40,56,c=>{
   c.translate(20,29);const halo=c.createRadialGradient(0,0,2,0,0,18);
   halo.addColorStop(0,'#ffd781cc');halo.addColorStop(.48,'#ff704b77');halo.addColorStop(1,'#ff604000');c.fillStyle=halo;c.fillRect(-20,-22,40,44);
   c.fillStyle='#ef5e4870';c.beginPath();c.moveTo(-6,-4);c.lineTo(0,-27);c.lineTo(6,-4);c.closePath();c.fill();
   ellipse(c,0,0,7.5,12,'#99382d');ellipse(c,0,0,6,10,'#ee5737');
   ellipse(c,0,1,4.2,7.3,'#ffbd63');ellipse(c,-1,2,2.3,5,'#fff1bd');
 });
 return {bodies,head,apple,round};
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
// Build one joined, round-ended path along the entire caterpillar. Each
// segment is traced across the nearest wrapped edge instead of across the board.
function traceShield(c,points){
 c.beginPath();
 for(let i=0;i<points.length;i++){
   const a=points[i],b=points[Math.min(i+1,points.length-1)];
   const x=(a.x+W)%W,y=(a.y+H)%H;
   let dx=b.x-a.x,dy=b.y-a.y;
   if(dx>W/2)dx-=W;else if(dx<-W/2)dx+=W;
   if(dy>H/2)dy-=H;else if(dy<-H/2)dy+=H;
   const xs=[0],ys=[0],margin=34;
   if(Math.min(x,x+dx)<margin)xs.push(W);
   if(Math.max(x,x+dx)>W-margin)xs.push(-W);
   if(Math.min(y,y+dy)<margin)ys.push(H);
   if(Math.max(y,y+dy)>H-margin)ys.push(-H);
   for(const ox of xs)for(const oy of ys){c.moveTo(x+ox,y+oy);c.lineTo(x+ox+dx+(dx===0&&dy===0?.01:0),y+oy+dy);}
 }
}
function paintShield(c,points,now){
 if(!shieldLayer){shieldLayer=document.createElement('canvas');shieldLayer.width=W;shieldLayer.height=H;}
 const f=shieldLayer.getContext('2d');f.clearRect(0,0,W,H);
 traceShield(f,points);
 f.lineCap='round';f.lineJoin='round';f.globalCompositeOperation='source-over';
 // Multiple inexpensive wide strokes create a vivid glow without a per-segment blur.
 const shimmer=.88+.12*Math.sin(now/280);
 for(const [width,color,opacity] of [[62,'#43d9ff',.09],[54,'#59e9ff',.19],[48,'#249fc8',.64],[45,'#8ff6ff',.98],[43,'#ecffff',.95]]){
   f.lineWidth=width;f.strokeStyle=color;f.globalAlpha=opacity*shimmer;f.stroke();
 }
 // Punch out the shared inner corridor so there are no overlapping bubble edges.
 f.globalCompositeOperation='destination-out';f.globalAlpha=1;f.lineWidth=39;f.strokeStyle='#000';f.stroke();f.globalCompositeOperation='source-over';
 c.drawImage(shieldLayer,0,0);
}
function spentSparks(c,points,flash){
 // The outline is gone the instant the charge is spent. Gold fragments then
 // disperse and fade, making the transition unmistakable without implying protection.
 if(flash<=0)return;
 const life=flash/9,elapsed=1-life;
 c.save();c.globalAlpha=life*.95;
 for(let i=0;i<points.length;i+=2){
   const p=points[i];
   for(let j=0;j<2;j++){
     const angle=i*2.399+j*Math.PI,dist=20+elapsed*22;
     const x=(p.x+Math.cos(angle)*dist+W)%W,y=(p.y+Math.sin(angle)*dist+H)%H;
     c.fillStyle=j?'#ffcf73':'#fff4c8';c.beginPath();c.arc(x,y,1.1+life*2,0,TAU);c.fill();
   }
 }
 c.restore();
}
function draw(canvas,g,previous=g,alpha=1,now=0){
 const c=canvas?.getContext('2d');if(!c)return;if(!sprites)sprites=makeSprites();
 c.drawImage(background(g.notes),0,0);
 for(const m of g.meteors){
   let x=m.x*CELL+CELL/2;
   if(m.warning){c.fillStyle='#f0645520';c.fillRect(m.x*CELL,0,CELL,H);c.strokeStyle='#f98772';c.setLineDash([6,7]);c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();c.setLineDash([]);c.font='bold 18px monospace';c.fillStyle='#ffb3a2';c.textAlign='center';c.fillText('!',x,20);continue}
   const old=previous.meteors.find(p=>p.x===m.x&&p.warning===0);
   let y=((old?old.y+(m.y-old.y)*alpha:m.y)*CELL)+CELL/2;c.drawImage(sprites.round,x-20,y-29);
 }
 // Original top-down flying fortress, with the same hand-painted brass finish.
 // Swept wings, twin nacelles and cannon ports evoke a classic vertical shooter.
 if(g.boss&&g.boss.hp>0){
   const bx=(previous.boss?previous.boss.x+(g.boss.x-previous.boss.x)*alpha:g.boss.x)*CELL+CELL/2,by=(BOSS_ROW+.5)*CELL;
   c.save();c.translate(bx,by);c.scale(BOSS_DRAW_SCALE,BOSS_DRAW_SCALE);
   c.strokeStyle='#3b4033';c.lineWidth=1.7;c.lineJoin='round';c.lineCap='round';
   const glow=c.createRadialGradient(0,4,5,0,4,49);glow.addColorStop(0,'#f0c98a77');glow.addColorStop(.6,'#ecc87925');glow.addColorStop(1,'#ecc87900');c.fillStyle=glow;c.fillRect(-49,-44,98,88);
   // Tailplane and wings: olive shade, aged ivory panels, riveted dark edges.
   c.fillStyle='#6f7d59';c.beginPath();c.moveTo(-6,-13);c.lineTo(-18,-20);c.lineTo(-18,-12);c.lineTo(-7,-6);c.lineTo(7,-6);c.lineTo(18,-12);c.lineTo(18,-20);c.lineTo(6,-13);c.closePath();c.fill();c.stroke();
   c.fillStyle='#9eaa83';c.beginPath();c.moveTo(-10,-8);c.lineTo(-33,-5);c.lineTo(-40,7);c.lineTo(-37,13);c.lineTo(-12,8);c.lineTo(0,9);c.lineTo(12,8);c.lineTo(37,13);c.lineTo(40,7);c.lineTo(33,-5);c.lineTo(10,-8);c.closePath();c.fill();c.stroke();
   for(const sign of [-1,1]){
     c.fillStyle='#e1cd9d';c.beginPath();c.moveTo(sign*13,-5);c.lineTo(sign*32,-3);c.lineTo(sign*36,3);c.lineTo(sign*14,4);c.closePath();c.fill();
     c.fillStyle='#a34e3c';c.beginPath();c.moveTo(sign*33,-3);c.lineTo(sign*37,4);c.lineTo(sign*35,10);c.lineTo(sign*30,9);c.closePath();c.fill();
     c.strokeStyle='#687253';c.lineWidth=.8;c.beginPath();c.moveTo(sign*12,7);c.lineTo(sign*35,9);c.stroke();
     for(const x of [14,19,25,31])ellipse(c,sign*x,6,.8,.8,'#536047');
     // Twin engine nacelles, exhaust, and hot cannon ports.
     ellipse(c,sign*21,0,6.3,11,'#555d48');ellipse(c,sign*21,-2,4.8,8.5,'#b9ad7f');ellipse(c,sign*21,-5,3,3.8,'#e0c997');
     c.fillStyle='#4a4636';c.fillRect(sign*21-2.4,6,4.8,6);ellipse(c,sign*21,12,3.3,2.2,'#c17f46');
     ellipse(c,sign*21,12,1.8,1.3,'#ffcf77');
     const prop=.52+.25*Math.sin(now/45+sign);c.save();c.globalAlpha=prop;ellipse(c,sign*21,11,9,1.6,'#e7d5a9');c.restore();
     ellipse(c,sign*30,6,2.6,2.4,'#6c443c');ellipse(c,sign*30,6,1.2,1.2,'#ffcc79');
   }
   // Fuselage tapering from the tail to its forward-facing rounded nose.
   c.fillStyle='#c5b88c';c.strokeStyle='#444b38';c.lineWidth=1.7;c.beginPath();c.moveTo(0,-23);c.quadraticCurveTo(-7,-19,-8,-7);c.lineTo(-11,6);c.quadraticCurveTo(-10,20,0,21);c.quadraticCurveTo(10,20,11,6);c.lineTo(8,-7);c.quadraticCurveTo(7,-19,0,-23);c.closePath();c.fill();c.stroke();
   ellipse(c,-2,4,7,13,'#d8c69d');ellipse(c,0,5,6.8,8.6,'#3d6565');ellipse(c,-2,2,3.5,5,'#91b9ac',-.27);ellipse(c,0,14,4,2.7,'#a34e3c');
   c.strokeStyle='#816d51';c.lineWidth=.85;c.beginPath();c.moveTo(-7,-7);c.lineTo(7,-7);c.moveTo(-8,14);c.lineTo(8,14);c.stroke();
   texture(c,0,-11,4,6,'#fff0c940');
   // Six individually readable brass health pips beneath the hull.
   c.strokeStyle='#a78a55';c.lineWidth=.85;c.fillStyle='#302b26';c.fillRect(-30,22,60,7);c.strokeRect(-30,22,60,7);
   for(let i=0;i<BOSS_HP;i++){c.fillStyle=i<g.boss.hp?'#f3cb80':'#665950';c.fillRect(-28+i*9.6,24,7.9,3.2)}
   c.restore();
 }
 if(g.food)wrappedSprite(c,sprites.apple,g.food.x*CELL+CELL/2,g.food.y*CELL+CELL/2,.88+.025*Math.sin(now/230));
 // A continuous, softly bobbing caterpillar; collision remains on the original grid.
 const positions=g.snake.map((p,i)=>{
   const old=previous.snake[Math.min(i,previous.snake.length-1)]||p;
   return {x:interpolateWrapped(old.x,p.x,alpha,COLS)*CELL+CELL/2,
     y:interpolateWrapped(old.y,p.y,alpha,ROWS)*CELL+CELL/2+(i?Math.sin(now/150-i*.75):0)};
 });
 if(g.shieldActive)paintShield(c,positions,now);
 for(let i=positions.length-1;i>=0;i--){
   const {x,y}=positions[i];
   wrappedSprite(c,i===0?sprites.head:sprites.bodies[(i-1)%sprites.bodies.length],x,y,i===0?.82:i===positions.length-1?.89:1);
 }
 if(!g.shieldActive&&g.shieldFlash)spentSparks(c,positions,g.shieldFlash);
 const head=g.snake[0];
 if(head&&g.status==='running'){
   const old=previous.snake[0]||head;
   const hx=((interpolateWrapped(old.x,head.x,alpha,COLS)*CELL+CELL/2+W)%W),hy=((interpolateWrapped(old.y,head.y,alpha,ROWS)*CELL+CELL/2+H)%H);
   const lock=findPulseTarget(g),ready=g.pulseCooldown===0;
   // Small on-axis aiming chevrons, with a conspicuous ring only on an aligned threat.
   c.save();c.translate(hx+g.dir.x*20,hy+g.dir.y*20);c.rotate(Math.atan2(g.dir.y,g.dir.x));
   c.strokeStyle=lock&&ready?'#ffde89':ready?'#e9dfb9aa':'#a4aa9b66';c.lineWidth=2;c.lineCap='round';c.lineJoin='round';
   for(let i=0;i<2;i++){c.beginPath();c.moveTo(-3+i*8,-4);c.lineTo(2+i*8,0);c.lineTo(-3+i*8,4);c.stroke()}c.restore();
   if(lock&&ready){const tx=lock.cell.x*CELL+CELL/2,ty=lock.cell.y*CELL+CELL/2;
     c.save();c.strokeStyle='#ffe19b';c.lineWidth=1.5;c.globalAlpha=.85;c.beginPath();c.arc(tx,ty,11+Math.sin(now/110),0,TAU);c.stroke();
     c.setLineDash([3,7]);c.globalAlpha=.27;c.beginPath();c.moveTo(hx+g.dir.x*29,hy+g.dir.y*29);c.lineTo(tx-g.dir.x*12,ty-g.dir.y*12);c.stroke();c.restore();
   }
 }
 if(g.pulse){
   const a=g.pulse.from,b=g.pulse.to,cx=(a.x*CELL+CELL/2),cy=(a.y*CELL+CELL/2),dx=(b.x-a.x)*CELL,dy=(b.y-a.y)*CELL;
   // A short golden spark, not a continuous laser. It travels on the same row or column.
   const t=Math.max(0,Math.min(1,(3-g.pulse.life+alpha)/1.35)),x=cx+dx*t,y=cy+dy*t,angle=Math.atan2(g.pulse.direction.y,g.pulse.direction.x);
   c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=.92-(t*.25);c.fillStyle='#efb56b77';c.beginPath();c.moveTo(-20,0);c.lineTo(1,-4);c.lineTo(1,4);c.closePath();c.fill();
   ellipse(c,0,0,6.5,3.4,'#f3cf89');ellipse(c,2,0,3.5,2.1,'#fff6c8');c.restore();
   if(g.pulse.hit&&t>.70){c.save();c.globalAlpha=(1-t)*4;c.strokeStyle='#f6d98c';c.lineWidth=2;c.beginPath();c.arc(cx+dx,cy+dy,8+10*t,0,TAU);c.stroke();c.restore();}
 }

}
function PrivateArcadeNote(){
 const [note,setNote]=useState('');
 useEffect(()=>{
   let active=true;
   getArcadeNote().then(value=>{if(active)setNote(value)}).catch(()=>{});
   return ()=>{active=false};
 },[]);
 return note?<small className="orbit-dedication">{note}</small>:null;
}

function AccountBest({userId,score}){
 const key='solafliy-orbit-best-v3:'+userId;
 const [best,setBest]=useState(()=>{try{return Math.max(0,Number(localStorage.getItem(key))||0)}catch{return 0}});
 useEffect(()=>{
   if(score<=best)return;
   setBest(score);
   try{localStorage.setItem(key,String(score))}catch{}
 },[score,best,key]);
 return <span>Best <strong>{best}</strong></span>;
}

function ArrowPad({turn}){
 return <div className="orbit-pad" aria-label="Directional controls"><button type="button" className="orbit-up" aria-label="Move up" onClick={()=>turn('up')}><DirectionIcon direction="up"/></button><button type="button" aria-label="Move left" onClick={()=>turn('left')}><DirectionIcon direction="left"/></button><button type="button" aria-label="Move down" onClick={()=>turn('down')}><DirectionIcon direction="down"/></button><button type="button" aria-label="Move right" onClick={()=>turn('right')}><DirectionIcon direction="right"/></button></div>
}
export default function SecretArcade({onClose,initialLeaderboard=false}){
 const modal=useRef(null),board=useRef(null),canvas=useRef(null),audioPanel=useRef(null),touch=useRef(null),nextDir=useRef(null),queuedFire=useRef(false);
 const [mode,M]=useState(null),[musicURL,U]=useState(null),[game,G]=useState(()=>newGame()),[paused,P]=useState(false),[leaderboard,LB]=useState(initialLeaderboard),[pending,PN]=useState(readPending);
 const auth=useSyncExternalStore(subscribeAccount,getAccountSnapshot);
 const userId=auth.state==='signed-in'?auth.user?.id:null;
 const [dismissed,dismissWin]=useState(null);
 const cheering=game.status==='won'&&game.bossDefeated&&dismissed!==game;
 const music=Boolean(musicURL);
 const gameRef=useRef(game);
 const commitGame=next=>{gameRef.current=next;G(next)};
 const isPlaying=mode!==null&&game.status==='running'&&!paused&&!leaderboard;
 const targetReady=!!findPulseTarget(game);
 const showLeaderboard=()=>{queuedFire.current=false;if(gameRef.current.status==='running')P(true);LB(true)};
 const closeLeaderboard=()=>{LB(false);requestAnimationFrame(()=>board.current?.focus())};
 const clearPending=()=>{PN(null);try{sessionStorage.removeItem(PENDING_KEY)}catch{}};
 useEffect(()=>{const dialog=modal.current;dialog.showModal();const prev=document.body.style.overflow;document.body.style.overflow='hidden';document.body.classList.add('arcade-open');return()=>{document.body.style.overflow=prev;document.body.classList.remove('arcade-open');dialog.close()}},[]);
 useEffect(()=>{if((game.status==='over'||game.status==='won')&&scoreEligible(game)){const run={score:game.score,apples:game.notes,bossDefeated:game.bossDefeated};PN(old=>{const next=!old||run.score>old.score||run.bossDefeated&&!old.bossDefeated?run:old;try{sessionStorage.setItem(PENDING_KEY,JSON.stringify(next))}catch{}return next;})}},[game.practice,game.status,game.score,game.notes,game.bossDefeated]);
 useEffect(()=>{
   if(mode===null||leaderboard)return;
   if(!isPlaying){draw(canvas.current,gameRef.current);return;}
   // Fixed-step gameplay at the established difficulty, interpolated rendering at display refresh rate.
   let raf=0,last=performance.now(),acc=0,previous=gameRef.current;
   function frame(now){
     const elapsed=Math.min(100,Math.max(0,now-last));acc+=elapsed;last=now;
     const before=gameRef.current;
     let current=advanceAbilityTimers(before,elapsed),step=tickMs(current.notes);
     // Keep the canvas accurate each frame, but only refresh React at ticks or ability transitions.
     if(before.shieldActive!==current.shieldActive||(before.pulseCooldown>0&&current.pulseCooldown===0))commitGame(current);
     else gameRef.current=current;
     if(acc>=step){
       acc-=step;previous=current;
       const dir=steer(current.dir,nextDir.current);nextDir.current=null;
       if(queuedFire.current){
         queuedFire.current=false;
         current=launchPulse({...current,dir});
       }
       current=tickGame(current,dir,Math.random,0);commitGame(current);step=tickMs(current.notes);
     }
     const ended=current.status!=='running';
     draw(canvas.current,current,previous,ended?1:Math.min(1,acc/step),now);
     if(!ended)raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
 },[isPlaying,mode,game.status,leaderboard]);
 useEffect(()=>{const hide=()=>{if(document.hidden){queuedFire.current=false;P(true);U(null)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 function showAudioPanel(){requestAnimationFrame(()=>{audioPanel.current?.scrollIntoView({block:'nearest'});audioPanel.current?.focus({preventScroll:true})})}
 function choose(withMusic){M(withMusic?'music':'silent');U(withMusic?shuffledJojiURL():null);P(false);if(withMusic)showAudioPanel();else requestAnimationFrame(()=>board.current?.focus());}
 function audioSettings(){queuedFire.current=false;if(gameRef.current.status==='running')P(true);if(!music)U(shuffledJojiURL());showAudioPanel()}
 function returnToBoard(){board.current?.scrollIntoView({block:'nearest'});board.current?.focus({preventScroll:true})}
 function restart(){const practice=gameRef.current.practice;nextDir.current=null;queuedFire.current=false;commitGame(practice?newBossPractice():newGame());P(false);requestAnimationFrame(()=>board.current?.focus())}
 function start(){if(gameRef.current.status==='ready')commitGame({...gameRef.current,status:'running'});P(false);board.current?.focus()}
 function turn(name){
   const g=gameRef.current;if(g.status==='over'||g.status==='won')return;
   if(!nextDir.current){const next=steer(g.dir,DIRECTIONS[name]);if(next!==g.dir)nextDir.current=next;}
   if(g.status==='ready')start();
   board.current?.focus();
 }
 function firePulse(){
   if(gameRef.current.status!=='running'||paused||leaderboard||gameRef.current.pulseCooldown>0)return;
   // If the player just steered, honor the buffered turn first, then shoot along it.
   if(nextDir.current)queuedFire.current=true;
   else {const next=launchPulse(gameRef.current);if(next!==gameRef.current)commitGame(next)}
   board.current?.focus();
 }
 function activateShield(){if(!isPlaying)return;const next=armShield(gameRef.current);if(next!==gameRef.current)commitGame(next);board.current?.focus()}
 function key(e){
   if(mode===null||leaderboard||e.target?.matches?.('input,textarea,select')||e.target?.closest?.('.orbit-audio-controls,.orbit-music'))return;
   const name=controls[e.key]||controls[e.key.toLowerCase()];
   if(name){e.preventDefault();turn(name)}
   else if(e.key.toLowerCase()==='f'||(e.code==='Space'&&e.target===board.current)){e.preventDefault();if(game.status==='ready')start();else if(isPlaying&&!e.repeat)firePulse()}
   else if(e.key.toLowerCase()==='e'){e.preventDefault();if(!e.repeat)activateShield()}
   else if(e.key.toLowerCase()==='p'){e.preventDefault();if(game.status==='running'){queuedFire.current=false;P(p=>!p)}}
 }
 const over=game.status==='over'||game.status==='won';
 return createPortal(<dialog className="orbit-dialog" data-music={music} data-discovery={!leaderboard&&mode===null} style={{'--orbit-title-art':'url("'+import.meta.env.BASE_URL+'arcade-discovery-sky.webp")'}} ref={modal} aria-label="Eat Your Playlist - Sky Force Edition" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===modal.current)onClose()}} onKeyDown={key}><section className="orbit-shell">
 <header className="orbit-heading"><div className="orbit-title-block"><div className="orbit-kicker">Solafliy’s little arcade</div><h2>Eat Your Playlist<span>.</span></h2><div className="orbit-edition">Sky Force Edition</div></div>{!leaderboard&&mode===null&&<div className="orbit-tesla-tribute" aria-label="Tesla Arcade Tribute"><svg viewBox="0 0 24 26" width="18" height="20" aria-hidden="true"><path fill="currentColor" d="M12 7.1 8.9 9.9l1.9 12.8L12 26l1.2-3.3 1.9-12.8L12 7.1ZM2 4.3l1.7 3.2c5.3-2.4 11.3-2.4 16.6 0L22 4.3A26 26 0 0 0 12 2.2 26 26 0 0 0 2 4.3ZM1 2.2l.7 1.4a27 27 0 0 1 20.6 0l.7-1.4A28 28 0 0 0 12 0 28 28 0 0 0 1 2.2Z"/></svg><span>TESLA<small>Arcade Tribute</small></span></div>}<button type="button" className="orbit-close" aria-label="Close game" title="Close (Esc)" onClick={onClose}>×</button></header>
 {leaderboard?<ArcadeLeaderboard pending={game.practice?null:pending} onSaved={clearPending} onBack={closeLeaderboard}/>:mode===null?<><div className="orbit-gate"><h3>Congratulations, you found a hidden feature!</h3><p>A little caterpillar, a sky full of aircraft, and music for the journey. Collect apples, dodge incoming fire, and put on a record if you like.</p><div className="orbit-choice"><button type="button" autoFocus onClick={()=>choose(false)}>No, quiet please</button><button type="button" className="orbit-primary" onClick={()=>choose(true)}>Set up Joji radio</button><button type="button" onClick={showLeaderboard}>Leaderboard{pending?' · unsaved score':''}</button></div><small>Music is optional and never starts automatically. Set your volume before pressing Play. Tracks from all three albums shuffle each time you enable music. YouTube may play ads. Prefer your own player? <a href="https://open.spotify.com/artist/3MZsBdqDrRTJihTHQrO6Dq" target="_blank" rel="noopener noreferrer">Open Joji on Spotify</a> and choose silent play. Esc or click outside to leave.</small></div>
 <div className="orbit-secret">
   <button type="button" aria-label="To unleash ultimate power. Boss practice, scores off" aria-describedby="orbit-quote"
     onClick={()=>{commitGame(newBossPractice());choose(false)}}>
     <span aria-hidden="true">To unleash<br/>ultimate power<br/><i className="etch-left"/> <i className="etch-left"/> PP <i className="etch-right"/> <i className="etch-left"/> <i className="etch-down"/><br/>KK <i className="etch-diagonal"/> P(×3) K</span>
   </button>
   <div id="orbit-quote" role="tooltip"><strong>To unleash ultimate power</strong>
     “Back, back, hold, forward, back, forward, down, hold, quarter, circle forward, triple punch!”
     <small>Dipper · <i>Gravity Falls</i> · “Fight Fighters”<br/>Boss practice · Scores off</small>
     {userId&&<PrivateArcadeNote key={userId}/>}
   </div>
 </div></>:<>
 <div className="orbit-audio-controls" aria-label="Arcade audio"><button type="button" onClick={audioSettings}>{music?'Pause & audio':'Set up music'}</button><button type="button" onClick={()=>U(null)} disabled={!music}>Music off</button><small>{music?'Press Play in the player when ready.':'Music off'}</small></div>
 <div className={'orbit-layout'+(music?' orbit-with-music':'')}>
 {cheering?<RecordCrowd record={{victory:true,score:game.score,alias:'pilot'}} button={game.practice?'Practice results':'Flight results'} close={()=>dismissWin(game)}/>:<div className="orbit-play">
 <ArcadeCoach game={game} playing={isPlaying}/>
 <div className="orbit-stats"><span>Score <strong>{game.score}</strong></span>{game.practice?<span>Boss practice · Scores off</span>:userId&&<AccountBest key={userId} userId={userId} score={game.score}/>}<span>Apples <strong>{game.notes}</strong></span><span className="orbit-shields">Shield <strong data-state={game.shieldActive?'armed':game.shields?'ready':'empty'} aria-label={game.shieldActive?'Shield active for '+Math.ceil(game.shieldRemainingMs/1000)+' more seconds or one impact':game.shields?'Shield ready; press E to arm':(game.shieldExpired?'Shield expired. ':game.shieldFlash?'Shield spent. ':'')+game.shieldApples+' of '+APPLES_PER_SHIELD+' apples toward a shield'}>{game.shieldActive?'◆ '+Math.ceil(game.shieldRemainingMs/1000)+'s':game.shields?'◇ Ready · E':<i>{(game.shieldExpired?'Expired · ':game.shieldFlash?'Spent · ':'◇ ')+game.shieldApples+'/'+APPLES_PER_SHIELD}</i>}</strong></span></div>
 {game.boss&&<div className="orbit-boss-state" role="status" data-arriving={game.boss.age<18}><strong>{game.boss.hp===0?'Fortress defeated':game.boss.age<18?'Flying fortress approaching':'Flying fortress'}</strong><span className="orbit-boss-health" aria-label={game.boss.hp+' of '+BOSS_HP+' boss health'}><span className="orbit-boss-pips" aria-hidden="true">{Array.from({length:BOSS_HP},(_,i)=><i key={i} data-filled={i<game.boss.hp}/>)}</span><span>{game.boss.hp}/{BOSS_HP}</span></span></div>}
 <div className="orbit-board" ref={board} tabIndex={0} aria-label="Caterpillar game board. Arrow keys or WASD to steer. Space or F to fire straight ahead. E to arm a shield. P to pause." onPointerDown={e=>{if(e.pointerType!=='mouse'){touch.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerUp={e=>{if(!touch.current)return;const dx=e.clientX-touch.current.x,dy=e.clientY-touch.current.y;touch.current=null;if(Math.max(Math.abs(dx),Math.abs(dy))>14)turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')}} onPointerCancel={()=>{touch.current=null}}>
 <canvas ref={canvas} width={W} height={H} aria-hidden="true"/>
 {(game.status==='ready'||over||paused)&&<div className="orbit-overlay"><div><h3>{over?(game.status==='won'?'Flight complete':'Flight ended'):paused?'Paused':'Ready for takeoff?'}</h3><p>{over?game.reason:paused?'Take a breather.':'Eat five apples, then press E to arm a one-hit shield for ten seconds. Face enemy fire and press Space or F to shoot; each shot needs five seconds to recharge. Reach 800 to face the flying fortress.'}</p><button type="button" className="orbit-primary" onClick={over?restart:start}>{over?(game.practice?'Retry practice':'Play again'):paused?'Resume':'Start game'}</button>{over&&scoreEligible(game)&&<button type="button" className="orbit-save-run" onClick={showLeaderboard}>Save score / leaderboard</button>}</div></div>}
 </div>
 <div className="orbit-under"><p>Arrows / WASD or swipe · Space / F: fire (5s recharge) · E: shield (10s) · P: pause.</p><div><button type="button" className="orbit-arm" data-state={game.shieldActive?'armed':game.shields?'ready':'empty'} onClick={activateShield} disabled={!isPlaying||!game.shields||game.shieldActive} aria-label="Arm one-hit shield (E)">{game.shieldActive?'Shield · '+Math.ceil(game.shieldRemainingMs/1000)+'s':game.shields?'Arm shield · E':'Shield · E'}</button><button type="button" className="orbit-pulse" data-locked={targetReady&&game.pulseCooldown===0} onClick={firePulse} disabled={!isPlaying||game.pulseCooldown>0} aria-label="Fire in the direction the head faces">{game.pulseCooldown>0?'Recharging · '+(Math.ceil(game.pulseCooldown/100)/10).toFixed(1)+'s':targetReady?'Fire · target lined up':'Fire · Space / F'}</button><button type="button" onClick={()=>{queuedFire.current=false;P(p=>!p)}} disabled={game.status!=='running'}>{paused?'Resume':'Pause'}</button><button type="button" onClick={restart}>{game.practice?'Retry practice':'Restart'}</button>{game.practice?<button type="button" onClick={()=>{nextDir.current=null;queuedFire.current=false;commitGame(newGame());P(false);board.current?.focus()}}>Normal game</button>:<button type="button" onClick={showLeaderboard}>Leaderboard</button>}</div></div>
 <ArrowPad turn={turn}/>
 </div>}
 {music&&<aside className="orbit-music" ref={audioPanel} tabIndex={-1} aria-label="Music and volume settings"><div className="orbit-record-art" aria-hidden="true"><span>♪</span></div><h3>Joji radio</h3><p><em>Piss In The Wind</em>, <em>BALLADS 1</em>, and <em>SMITHEREENS</em> · 42 tracks shuffled, starting with one from each album.</p><iframe title="Joji official music playlist" src={musicURL} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><small>Playback starts only when you press Play. Use the player volume or your device’s volume buttons (especially on iPhone). YouTube may include ads.</small><button type="button" onClick={returnToBoard}>Back to game{paused?' (paused)':''}</button><a href="https://open.spotify.com/artist/3MZsBdqDrRTJihTHQrO6Dq" target="_blank" rel="noopener noreferrer">Listen on Spotify</a></aside>}
 </div></>}
 </section></dialog>,document.body);
}


