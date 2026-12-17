import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {COLS,ROWS,DIRECTIONS,newGame,tickGame,tickMs,steer,speedLevel,MAX_SHIELDS,interpolateWrapped} from './snakeOrbit.js';
import './secretArcade.css';

const tracks=['AeO81mfRook','acA8Rr3gEco','cqsmlQdGCnk','c3VR6IBgWtA','fV8bKLHKLYI','NgsWGfUlwJI','GJkuTz58Ccg','Bv-1BnoB75k'];
const musicURL='https://www.youtube-nocookie.com/embed/'+tracks[0]+'?autoplay=1&playsinline=1&loop=1&playlist='+tracks.slice(1).join(',');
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
   const bg=c.createRadialGradient(W*.55,H*.45,30,W*.55,H*.45,W*.7);bg.addColorStop(0,'#182936');bg.addColorStop(1,'#080c17');c.fillStyle=bg;c.fillRect(0,0,W,H);
   for(let i=0;i<72;i++){let x=(i*139+27)%W,y=(i*i*19+19)%H;c.fillStyle=i%8===0?'#e4d4a18c':'#9db3d333';c.fillRect(x,y,i%8===0?2:1,i%8===0?2:1);}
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
 for(const b of g.bolts){const old=previous.bolts.find(p=>p.x===b.x-b.dx&&p.y===b.y-b.dy&&p.dx===b.dx&&p.dy===b.dy);const x=(old?old.x+(b.x-old.x)*alpha:b.x)*CELL+CELL/2,y=(old?old.y+(b.y-old.y)*alpha:b.y)*CELL+CELL/2;c.strokeStyle='#a8faff';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x-b.dx*7,y-b.dy*7);c.lineTo(x+b.dx*7,y+b.dy*7);c.stroke();c.lineCap='butt';}
 if(g.food)wrappedSprite(c,sprites.apple,g.food.x*CELL+CELL/2,g.food.y*CELL+CELL/2,.88+.025*Math.sin(now/230));
 // A continuous, softly bobbing caterpillar; collision remains on the original grid.
 for(let i=g.snake.length-1;i>=0;i--){
   const p=g.snake[i],old=previous.snake[Math.min(i,previous.snake.length-1)]||p;
   const x=interpolateWrapped(old.x,p.x,alpha,COLS)*CELL+CELL/2;
   const y=interpolateWrapped(old.y,p.y,alpha,ROWS)*CELL+CELL/2;
   const bob=i?Math.sin(now/150-i*.75)*1.0:0;
   wrappedSprite(c,i===0?sprites.head:sprites.bodies[(i-1)%sprites.bodies.length],x,y+bob,i===0?.82:i===g.snake.length-1?.89:1);
   if(i===0&&g.flash>0){c.strokeStyle=g.shields?'#8ff9ff':'#ffbf81';c.lineWidth=2;c.beginPath();c.arc((x+W)%W,(y+H)%H,15+Math.min(5,g.flash),0,TAU);c.stroke();}
 }
}
function ArrowPad({turn}){
 return <div className="orbit-pad" aria-label="Directional controls"><button type="button" className="orbit-up" aria-label="Move up" onClick={()=>turn('up')}>↑</button><button type="button" aria-label="Move left" onClick={()=>turn('left')}>←</button><button type="button" aria-label="Move down" onClick={()=>turn('down')}>↓</button><button type="button" aria-label="Move right" onClick={()=>turn('right')}>→</button></div>
}
export default function SecretArcade({onClose}){
 const modal=useRef(null),board=useRef(null),canvas=useRef(null),touch=useRef(null),nextDir=useRef(null),fireRequest=useRef(false);
 const [mode,M]=useState(null),[music,U]=useState(false),[game,G]=useState(()=>newGame()),[paused,P]=useState(false),[best,B]=useState(()=>{try{return Math.max(0,Number(localStorage.getItem('solafliy-orbit-best'))||0)}catch{return 0}});
 const gameRef=useRef(game);
 const commitGame=next=>{gameRef.current=next;G(next)};
 const isPlaying=mode!==null&&game.status==='running'&&!paused;
 useEffect(()=>{const dialog=modal.current;dialog.showModal();const prev=document.body.style.overflow;document.body.style.overflow='hidden';document.body.classList.add('arcade-open');return()=>{document.body.style.overflow=prev;document.body.classList.remove('arcade-open');dialog.close()}},[]);
 useEffect(()=>{if(game.score>best){B(game.score);try{localStorage.setItem('solafliy-orbit-best',String(game.score))}catch{}}},[game.score,best]);
 useEffect(()=>{
   if(mode===null)return;
   if(!isPlaying){draw(canvas.current,gameRef.current);return;}
   // Fixed-step gameplay at the established difficulty, interpolated rendering at display refresh rate.
   let raf=0,last=performance.now(),acc=0,previous=gameRef.current;
   function frame(now){
     acc+=Math.min(100,Math.max(0,now-last));last=now;
     let current=gameRef.current,step=tickMs(current.notes);
     if(acc>=step){
       acc-=step;previous=current;
       const dir=nextDir.current;nextDir.current=null;const fire=fireRequest.current;fireRequest.current=false;
       current=tickGame(current,dir||current.dir,Math.random,fire);commitGame(current);step=tickMs(current.notes);
     }
     const ended=current.status!=='running';
     draw(canvas.current,current,previous,ended?1:Math.min(1,acc/step),now);
     if(!ended)raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);return()=>cancelAnimationFrame(raf);
 },[isPlaying,mode,game.status]);
 useEffect(()=>{const hide=()=>{if(document.hidden){P(true);U(false)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 function choose(withMusic){M(withMusic?'music':'silent');U(withMusic);P(false);requestAnimationFrame(()=>board.current?.focus());}
 function restart(){nextDir.current=null;fireRequest.current=false;commitGame(newGame());P(false);requestAnimationFrame(()=>board.current?.focus())}
 function start(){if(gameRef.current.status==='ready')commitGame({...gameRef.current,status:'running'});P(false);board.current?.focus()}
 function turn(name){
   const g=gameRef.current;if(g.status==='over'||g.status==='won')return;
   if(!nextDir.current)nextDir.current=steer(g.dir,DIRECTIONS[name]);
   if(g.status==='ready')start();
   board.current?.focus();
 }
 function firePulse(){if(gameRef.current.status!=='running'||paused||gameRef.current.pulseCooldown>0)return;fireRequest.current=true;board.current?.focus()}
 function key(e){
   if(mode===null)return;
   const name=controls[e.key]||controls[e.key.toLowerCase()];
   if(name){e.preventDefault();turn(name)}
   else if(e.key.toLowerCase()==='f'){e.preventDefault();if(!e.repeat)firePulse()}
   else if(e.code==='Space'&&e.target===board.current){e.preventDefault();if(game.status==='ready')start();else if(game.status==='running')P(p=>!p)}
 }
 const over=game.status==='over'||game.status==='won';
 return createPortal(<dialog className="orbit-dialog" data-music={music} ref={modal} aria-label="Eat Your Playlist - Space Defenders Edition" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===modal.current)onClose()}} onKeyDown={key}><section className="orbit-shell">
 <header className="orbit-heading"><div><div className="orbit-kicker">SECRET ARCADE · SOLAFLIY</div><h2>eat your playlist<span>.</span></h2><div className="orbit-edition">SPACE DEFENDERS EDITION</div></div><button type="button" className="orbit-close" aria-label="Close game" title="Close (Esc)" onClick={onClose}>×</button></header>
 {mode===null?<div className="orbit-gate"><div className="orbit-glyph" aria-hidden="true">♪</div><h3>Found the little singer.</h3><p>A little hungry caterpillar in a neon space arcade. Eat apples, grow your trail, and defend yourself while listening to Joji. Would you like music while you play?</p><div className="orbit-choice"><button type="button" autoFocus onClick={()=>choose(false)}>No · play silently</button><button type="button" className="orbit-primary" onClick={()=>choose(true)}>Yes · play Joji</button></div><small>Music is optional each time. YouTube may play ads. Prefer your own player? <a href="https://open.spotify.com/album/7MLyEn1CPizpS8bjZ7zzrT" target="_blank" rel="noopener noreferrer">Open the album on Spotify</a> and choose silent play. Esc or click outside to leave.</small></div>:<>
 <div className={'orbit-layout'+(music?' orbit-with-music':'')}>
 <div className="orbit-play">
 <div className="orbit-stats"><span>Score <strong>{game.score}</strong></span><span>Best <strong>{best}</strong></span><span>Speed <strong>{speedLevel(game.notes)}</strong></span><span className="orbit-shields">Shield <strong aria-label={game.shields+' of '+MAX_SHIELDS+' shields'}>{'◆'.repeat(game.shields)}<i>{'◇'.repeat(MAX_SHIELDS-game.shields)}</i></strong></span></div>
 <div className="orbit-board" ref={board} tabIndex={0} aria-label="Caterpillar game board. Arrow keys or WASD to steer. F to fire. Space to pause." onPointerDown={e=>{if(e.pointerType!=='mouse'){touch.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerUp={e=>{if(!touch.current)return;const dx=e.clientX-touch.current.x,dy=e.clientY-touch.current.y;touch.current=null;if(Math.max(Math.abs(dx),Math.abs(dy))>14)turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')}} onPointerCancel={()=>{touch.current=null}}>
 <canvas ref={canvas} width={W} height={H} aria-hidden="true"/>
 {(game.status==='ready'||over||paused)&&<div className="orbit-overlay"><div><h3>{over?(game.status==='won'?'Orbit complete':'Lost in space'):paused?'Paused':'Ready to drift?'}</h3><p>{over?game.reason:paused?'Take a breather.':'Eat apples to grow and recharge your shield. Wrap around edges and fire pulses at incoming meteors.'}</p><button type="button" className="orbit-primary" onClick={over?restart:start}>{over?'Play again':paused?'Resume':'Start game'}</button></div></div>}
 </div>
 <div className="orbit-under"><p>Arrow keys / WASD or swipe. F fires a pulse. Red lanes warn of incoming meteors; only the head takes damage.</p><div><button type="button" className="orbit-pulse" onClick={firePulse} disabled={!isPlaying||game.pulseCooldown>0} aria-label="Fire defender pulse">{game.pulseCooldown>0?'Pulse '+Math.ceil(game.pulseCooldown*tickMs(game.notes)/1000)+'s':'⚡ Fire pulse · F'}</button><button type="button" onClick={()=>P(p=>!p)} disabled={game.status!=='running'}>{paused?'Resume':'Pause'}</button><button type="button" onClick={restart}>Restart</button><button type="button" onClick={()=>U(m=>!m)} aria-pressed={music}>{music?'Music off':'Music on'}</button></div></div>
 <ArrowPad turn={turn}/>
 </div>
 {music&&<aside className="orbit-music"><div className="orbit-kicker">ON THE RECORD</div><h3>Joji radio</h3><p>Piss In The Wind + the ballads.</p><iframe title="Joji official music playlist" src={musicURL} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><small>YouTube may include ads. If playback is blocked, press Play.</small><a href="https://open.spotify.com/album/7MLyEn1CPizpS8bjZ7zzrT" target="_blank" rel="noopener noreferrer">Listen on Spotify ↗</a></aside>}
 </div></>}
 </section></dialog>,document.body);
}
