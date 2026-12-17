import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {COLS,ROWS,DIRECTIONS,newGame,tickGame,tickMs,steer,speedLevel,MAX_SHIELDS,PULSE_COOLDOWN} from './snakeOrbit.js';
import './secretArcade.css';

const tracks=['AeO81mfRook','acA8Rr3gEco','cqsmlQdGCnk','c3VR6IBgWtA','fV8bKLHKLYI','NgsWGfUlwJI','GJkuTz58Ccg','Bv-1BnoB75k'];
const musicURL='https://www.youtube-nocookie.com/embed/'+tracks[0]+'?autoplay=1&playsinline=1&loop=1&playlist='+tracks.slice(1).join(',');
const controls={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const CELL=28,W=COLS*CELL,H=ROWS*CELL;
function draw(canvas,g){
 const c=canvas?.getContext('2d');if(!c)return;
 c.clearRect(0,0,W,H);
 const bg=c.createRadialGradient(W*.55,H*.45,30,W*.55,H*.45,W*.7);bg.addColorStop(0,'#182536');bg.addColorStop(1,'#080c17');c.fillStyle=bg;c.fillRect(0,0,W,H);
 for(let i=0;i<72;i++){let x=(i*139+27)%W,y=(i*i*19+19)%H;c.fillStyle=i%8===0?'#e4d4a18c':'#9db3d333';c.fillRect(x,y,i%8===0?2:1,i%8===0?2:1);}
 // Original neon electric T insignia grows as the playlist expands.
 c.save();c.translate(W/2,H/2);const scale=1+Math.min(1.8,g.notes*.065);c.scale(scale,scale);c.globalAlpha=.14+Math.min(.10,g.notes*.006);c.shadowColor='#ff354c';c.shadowBlur=22;c.strokeStyle='#ff526b';c.fillStyle='#f04a64';c.lineWidth=3;c.lineJoin='round';
 c.beginPath();c.moveTo(-58,-40);c.quadraticCurveTo(0,-59,58,-40);c.lineTo(44,-23);c.quadraticCurveTo(0,-36,-44,-23);c.closePath();c.fill();c.stroke();
 c.beginPath();c.moveTo(-12,-22);c.lineTo(12,-22);c.lineTo(7,18);c.lineTo(0,53);c.lineTo(-7,18);c.closePath();c.fill();c.stroke();
 c.globalAlpha=.13;c.shadowBlur=0;c.strokeStyle='#ff526b';c.lineWidth=1;c.beginPath();c.arc(0,0,83,0,Math.PI*2);c.stroke();c.restore();
 c.strokeStyle='#a6c8f010';c.lineWidth=1;c.beginPath();for(let x=0;x<=COLS;x++){c.moveTo(x*CELL+.5,0);c.lineTo(x*CELL+.5,H)}for(let y=0;y<=ROWS;y++){c.moveTo(0,y*CELL+.5);c.lineTo(W,y*CELL+.5)}c.stroke();
 for(const m of g.meteors){
   let x=m.x*CELL+CELL/2;
   if(m.warning){c.fillStyle='#f0645520';c.fillRect(m.x*CELL,0,CELL,H);c.strokeStyle='#f98772';c.setLineDash([6,7]);c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();c.setLineDash([]);c.font='bold 18px monospace';c.fillStyle='#ffb3a2';c.textAlign='center';c.fillText('!',x,20);continue}
   let y=m.y*CELL+CELL/2;c.fillStyle='#e5694b66';c.beginPath();c.moveTo(x-7,y);c.lineTo(x,y-26);c.lineTo(x+7,y);c.fill();c.shadowBlur=12;c.shadowColor='#ff7159';c.fillStyle='#f6a15e';c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.fill();c.shadowBlur=0;c.fillStyle='#812f36';c.beginPath();c.arc(x-3,y+1,3,0,Math.PI*2);c.fill();
 }
 for(const b of g.bolts){const x=b.x*CELL+CELL/2,y=b.y*CELL+CELL/2;c.shadowBlur=16;c.shadowColor='#6ef7ff';c.strokeStyle='#a8faff';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x-b.dx*7,y-b.dy*7);c.lineTo(x+b.dx*7,y+b.dy*7);c.stroke();c.shadowBlur=0;c.lineCap='butt';}
 if(g.food){const x=g.food.x*CELL+CELL/2,y=g.food.y*CELL+CELL/2;c.shadowColor='#ff769e';c.shadowBlur=16;c.fillStyle='#edb0ca';c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();c.shadowBlur=0;c.fillStyle='#412637';c.font='bold 18px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('♪',x,y+1);}
 for(let i=g.snake.length-1;i>=0;i--){const p=g.snake[i],x=p.x*CELL+3,y=p.y*CELL+3;c.fillStyle=i===0?'#d8f5c8':i%2?'#8cbf9c':'#a0d3a8';c.shadowBlur=i===0?13:3;c.shadowColor='#8bdeb6';c.beginPath();c.roundRect(x,y,CELL-6,CELL-6,i===0?7:5);c.fill();c.shadowBlur=0;if(i===0){const cx=x+(CELL-6)/2,cy=y+(CELL-6)/2;if(g.flash>0){c.strokeStyle=g.shields?'#8ff9ff':'#ffbf81';c.lineWidth=2;c.beginPath();c.arc(cx,cy,15+Math.min(5,g.flash),0,Math.PI*2);c.stroke();}c.fillStyle='#142e28';for(const side of [-1,1]){const ex=cx+g.dir.x*4+g.dir.y*5*side,ey=cy+g.dir.y*4-g.dir.x*5*side;c.beginPath();c.arc(ex,ey,2.2,0,Math.PI*2);c.fill()}}}
}
function ArrowPad({turn}){
 return <div className="orbit-pad" aria-label="Directional controls"><button type="button" className="orbit-up" aria-label="Move up" onClick={()=>turn('up')}>↑</button><button type="button" aria-label="Move left" onClick={()=>turn('left')}>←</button><button type="button" aria-label="Move down" onClick={()=>turn('down')}>↓</button><button type="button" aria-label="Move right" onClick={()=>turn('right')}>→</button></div>
}
export default function SecretArcade({onClose}){
 const modal=useRef(null),board=useRef(null),canvas=useRef(null),touch=useRef(null),nextDir=useRef(null),fireRequest=useRef(false);
 const [mode,M]=useState(null),[music,U]=useState(false),[game,G]=useState(()=>newGame()),[paused,P]=useState(false),[best,B]=useState(()=>{try{return Math.max(0,Number(localStorage.getItem('solafliy-orbit-best'))||0)}catch{return 0}});
 const gameRef=useRef(game);gameRef.current=game;
 const isPlaying=mode!==null&&game.status==='running'&&!paused;
 useEffect(()=>{const dialog=modal.current;dialog.showModal();const prev=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=prev;dialog.close()}},[]);
 useEffect(()=>{draw(canvas.current,game);if(game.score>best){B(game.score);try{localStorage.setItem('solafliy-orbit-best',String(game.score))}catch{}}},[game,best,mode]);
 useEffect(()=>{if(!isPlaying)return;const timer=setInterval(()=>{const dir=nextDir.current;nextDir.current=null;const fire=fireRequest.current;fireRequest.current=false;G(g=>tickGame(g,dir||g.dir,Math.random,fire))},tickMs(game.notes));return()=>clearInterval(timer)},[isPlaying,Math.floor(game.notes/4)]);
 useEffect(()=>{const hide=()=>{if(document.hidden){P(true);U(false)}};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide)},[]);
 function choose(withMusic){M(withMusic?'music':'silent');U(withMusic);P(false);requestAnimationFrame(()=>board.current?.focus());}
 function restart(){nextDir.current=null;fireRequest.current=false;G(newGame());P(false);requestAnimationFrame(()=>board.current?.focus())}
 function start(){G(g=>g.status==='ready'?{...g,status:'running'}:g);P(false);board.current?.focus()}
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
 return createPortal(<dialog className="orbit-dialog" ref={modal} aria-label="Eat Your Playlist - Space Defenders Edition" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===modal.current)onClose()}} onKeyDown={key}><section className="orbit-shell">
 <header className="orbit-heading"><div><div className="orbit-kicker">SECRET ARCADE · SOLAFLIY</div><h2>eat your playlist<span>.</span></h2><div className="orbit-edition">SPACE DEFENDERS EDITION</div></div><button type="button" className="orbit-close" aria-label="Close game" title="Close (Esc)" onClick={onClose}>×</button></header>
 {mode===null?<div className="orbit-gate"><div className="orbit-glyph" aria-hidden="true">♪</div><h3>Found the little singer.</h3><p>Classic snake meets a neon space arcade. Collect your playlist, defend your ship, and drift to Joji. Would you like music while you play?</p><div className="orbit-choice"><button type="button" autoFocus onClick={()=>choose(false)}>No · play silently</button><button type="button" className="orbit-primary" onClick={()=>choose(true)}>Yes · play Joji</button></div><small>Music is optional each time. Esc or click outside to leave.</small></div>:<>
 <div className={'orbit-layout'+(music?' orbit-with-music':'')}>
 <div className="orbit-play">
 <div className="orbit-stats"><span>Score <strong>{game.score}</strong></span><span>Best <strong>{best}</strong></span><span>Speed <strong>{speedLevel(game.notes)}</strong></span><span className="orbit-shields">Shield <strong aria-label={game.shields+' of '+MAX_SHIELDS+' shields'}>{'◆'.repeat(game.shields)}<i>{'◇'.repeat(MAX_SHIELDS-game.shields)}</i></strong></span></div>
 <div className="orbit-board" ref={board} tabIndex={0} aria-label="Snake game board. Arrow keys or WASD to steer. F to fire. Space to pause." onPointerDown={e=>{if(e.pointerType!=='mouse'){touch.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerUp={e=>{if(!touch.current)return;const dx=e.clientX-touch.current.x,dy=e.clientY-touch.current.y;touch.current=null;if(Math.max(Math.abs(dx),Math.abs(dy))>14)turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')}} onPointerCancel={()=>{touch.current=null}}>
 <canvas ref={canvas} width={W} height={H} aria-hidden="true"/>
 {(game.status==='ready'||over||paused)&&<div className="orbit-overlay"><div><h3>{over?(game.status==='won'?'Orbit complete':'Lost in space'):paused?'Paused':'Ready to drift?'}</h3><p>{over?game.reason:paused?'Take a breather.':'Collect notes to grow and recharge your shield. Wrap around edges and fire pulses at incoming meteors.'}</p><button type="button" className="orbit-primary" onClick={over?restart:start}>{over?'Play again':paused?'Resume':'Start game'}</button></div></div>}
 </div>
 <div className="orbit-under"><p>Arrow keys / WASD or swipe. F fires a pulse. Red lanes warn of incoming meteors; only the head takes damage.</p><div><button type="button" className="orbit-pulse" onClick={firePulse} disabled={!isPlaying||game.pulseCooldown>0} aria-label="Fire defender pulse">{game.pulseCooldown>0?'Pulse '+Math.ceil(game.pulseCooldown*tickMs(game.notes)/1000)+'s':'⚡ Fire pulse · F'}</button><button type="button" onClick={()=>P(p=>!p)} disabled={game.status!=='running'}>{paused?'Resume':'Pause'}</button><button type="button" onClick={restart}>Restart</button><button type="button" onClick={()=>U(m=>!m)} aria-pressed={music}>{music?'Music off':'Music on'}</button></div></div>
 <ArrowPad turn={turn}/>
 </div>
 {music&&<aside className="orbit-music"><div className="orbit-kicker">ON THE RECORD</div><h3>Joji radio</h3><p>Piss In The Wind + the ballads.</p><iframe title="Joji official music playlist" src={musicURL} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><small>If autoplay is blocked, press Play in the player.</small><a href="https://open.spotify.com/album/7MLyEn1CPizpS8bjZ7zzrT" target="_blank" rel="noopener noreferrer">Album on Spotify ↗</a></aside>}
 </div></>}
 </section></dialog>,document.body);
}
